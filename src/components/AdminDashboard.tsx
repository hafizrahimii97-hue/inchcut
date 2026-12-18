import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  LogIn,
  LogOut,
  MessageSquareQuote,
  Package,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ADMIN_EMAIL, auth, db, googleProvider } from '../firebase';
import {
  createTestimonialAdmin,
  deleteOrderAdmin,
  deleteTestimonialAdmin,
  fetchAllTestimonialsAdmin,
  fetchPaymentGatewayConfig,
  saveCatalogSettings,
  subscribeOrdersAdmin,
  updateOrderStatusAdmin,
  updateTestimonialAdmin,
} from '../services/inchCutService';
import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  type CatalogSettings,
  type GatewayServerStatus,
  type OrderRecord,
  type OrderStatus,
  type PaymentStatus,
  type TestimonialItem,
} from '../types/inchCut';

interface AdminDashboardProps {
  catalog: CatalogSettings;
  onCatalogUpdated: (next: CatalogSettings) => void;
  onTestimonialsUpdated: () => void;
  onBackToStorefront: () => void;
}

type AdminTab = 'overview' | 'orders' | 'catalog' | 'testimonials';

const EMPTY_TESTIMONIAL: Omit<TestimonialItem, 'id' | 'createdAt'> = {
  customerName: '',
  location: '',
  flavour: 'INCH-CUT Coffee',
  rating: 5,
  quote: '',
  channel: 'WhatsApp',
  isPlaceholder: false,
  published: true,
};

export function AdminDashboard({
  catalog,
  onCatalogUpdated,
  onTestimonialsUpdated,
  onBackToStorefront,
}: AdminDashboardProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [orderStatusDraft, setOrderStatusDraft] = useState<OrderStatus>('New Order');
  const [paymentStatusDraft, setPaymentStatusDraft] =
    useState<PaymentStatus>('Pending Payment');
  const [paymentRefDraft, setPaymentRefDraft] = useState('');
  const [orderNotesDraft, setOrderNotesDraft] = useState('');
  const [savingOrder, setSavingOrder] = useState(false);

  const [catalogDraft, setCatalogDraft] = useState<CatalogSettings>(catalog);
  const [gatewayConfig, setGatewayConfig] = useState<GatewayServerStatus>({
    toyyibpayConfigured: false,
    stripeConfigured: false,
    toyyibpaySandbox: false,
  });
  const [savingCatalog, setSavingCatalog] = useState(false);
  const [catalogMessage, setCatalogMessage] = useState<string | null>(null);

  const [adminTestimonials, setAdminTestimonials] = useState<TestimonialItem[]>([]);
  const [testimonialForm, setTestimonialForm] =
    useState<Omit<TestimonialItem, 'id' | 'createdAt'>>(EMPTY_TESTIMONIAL);
  const [editingTestimonialId, setEditingTestimonialId] = useState<string | null>(null);
  const [savingTestimonial, setSavingTestimonial] = useState(false);

  useEffect(() => {
    setCatalogDraft(catalog);
  }, [catalog]);

  useEffect(() => {
    fetchPaymentGatewayConfig().then(setGatewayConfig);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      if (nextUser.emailVerified && nextUser.email === ADMIN_EMAIL) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(Boolean(nextUser.emailVerified && adminSnap.exists()));
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    const unsub = subscribeOrdersAdmin(
      (rows) => {
        setOrders(rows);
        setOrdersError(null);
      },
      (err) => {
        setOrdersError(err.message);
      }
    );
    return unsub;
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    fetchAllTestimonialsAdmin()
      .then(setAdminTestimonials)
      .catch((err) => console.warn('Gagal muat senarai testimoni admin:', err));
  }, [authReady, isAdmin]);

  const handleLogin = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Log masuk Google gagal. Sila cuba lagi.'
      );
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const metrics = useMemo(() => {
    const validSalesOrders = orders.filter((o) => o.status !== 'Cancelled');
    const confirmedRevenue = validSalesOrders.reduce(
      (sum, o) => sum + (o.requiresAdminQuote ? 0 : Number(o.totalPrice || 0)),
      0
    );
    const paidRevenue = validSalesOrders
      .filter((o) => o.paymentStatus === 'Paid')
      .reduce((sum, o) => sum + (o.requiresAdminQuote ? 0 : Number(o.totalPrice || 0)), 0);
    const totalBoxes = validSalesOrders.reduce((sum, o) => sum + Number(o.totalBoxes || 0), 0);
    const newOrdersCount = orders.filter((o) => o.status === 'New Order').length;
    return {
      totalOrders: orders.length,
      confirmedRevenue,
      paidRevenue,
      totalBoxes,
      newOrdersCount,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderCode.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.state.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, searchQuery]);

  const openOrderEditor = (order: OrderRecord) => {
    setSelectedOrder(order);
    setOrderStatusDraft(order.status);
    setPaymentStatusDraft(order.paymentStatus ?? 'Pending Payment');
    setPaymentRefDraft(order.paymentReference ?? '');
    setOrderNotesDraft(order.notes ?? '');
  };

  const handleSaveOrderUpdate = async () => {
    if (!selectedOrder) return;
    setSavingOrder(true);
    try {
      await updateOrderStatusAdmin(
        selectedOrder.id,
        orderStatusDraft,
        paymentStatusDraft,
        paymentRefDraft,
        orderNotesDraft
      );
      setSelectedOrder(null);
    } finally {
      setSavingOrder(false);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    await deleteOrderAdmin(orderId);
    if (selectedOrder?.id === orderId) {
      setSelectedOrder(null);
    }
  };

  const handleSaveCatalog = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCatalog(true);
    setCatalogMessage(null);
    try {
      await saveCatalogSettings(catalogDraft);
      onCatalogUpdated(catalogDraft);
      setCatalogMessage('Tetapan harga, produk dan gerbang pembayaran berjaya disimpan.');
    } catch (err) {
      setCatalogMessage(
        err instanceof Error ? err.message : 'Gagal menyimpan tetapan katalog.'
      );
    } finally {
      setSavingCatalog(false);
    }
  };

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testimonialForm.customerName.trim() || !testimonialForm.quote.trim()) return;
    setSavingTestimonial(true);
    try {
      if (editingTestimonialId) {
        await updateTestimonialAdmin(editingTestimonialId, testimonialForm);
      } else {
        await createTestimonialAdmin(testimonialForm);
      }
      const latest = await fetchAllTestimonialsAdmin();
      setAdminTestimonials(latest);
      setTestimonialForm(EMPTY_TESTIMONIAL);
      setEditingTestimonialId(null);
      onTestimonialsUpdated();
    } finally {
      setSavingTestimonial(false);
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    await deleteTestimonialAdmin(id);
    const latest = await fetchAllTestimonialsAdmin();
    setAdminTestimonials(latest);
    onTestimonialsUpdated();
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#2B1711] text-[#FFF9F0] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm text-[#E9D6BC]">
          <RefreshCw className="w-4 h-4 animate-spin text-[#C99460]" />
          <span>Menyemak sesi pengesahan admin...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#2B1711] text-[#FFF9F0] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#593626]/55 border border-[#C99460]/30 rounded-2xl p-8 space-y-6">
          <button
            type="button"
            onClick={onBackToStorefront}
            className="inline-flex items-center gap-2 text-xs text-[#E9D6BC] hover:text-[#C99460] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Laman Pelanggan</span>
          </button>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C99460] mb-2">
              Portal Pengurusan Rasmi
            </p>
            <h1 className="font-display text-3xl font-bold text-[#FFF9F0]">
              Admin Dashboard <span className="whitespace-nowrap">INCH-CUT</span>
            </h1>
            <p className="text-sm text-[#E9D6BC] mt-2 leading-relaxed">
              Log masuk menggunakan akaun Google pentadbir yang disahkan untuk mengurus pesanan pelanggan, status pembayaran, harga pakej, produk dan testimoni.
            </p>
          </div>

          {authError && (
            <p role="alert" className="text-xs bg-red-950/60 border border-red-400/40 text-red-200 p-3 rounded-lg">
              {authError}
            </p>
          )}

          <button
            type="button"
            onClick={handleLogin}
            className="w-full py-3.5 px-5 rounded-lg bg-[#C99460] text-[#2B1711] font-bold text-sm hover:bg-[#d8a776] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Log Masuk Admin dengan Google</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#2B1711] text-[#FFF9F0] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#593626]/55 border border-[#C99460]/30 rounded-2xl p-8 space-y-5">
          <ShieldCheck className="w-8 h-8 text-[#C99460]" />
          <h1 className="font-display text-2xl font-bold">Akses Terhad Kepada Admin</h1>
          <p className="text-sm text-[#E9D6BC] leading-relaxed">
            Akaun <span className="font-semibold text-[#FFF9F0]">{user.email}</span> tidak didaftarkan sebagai pentadbir INCH-CUT. Data pelanggan dilindungi oleh peraturan keselamatan Firestore.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2.5 rounded-lg bg-[#C99460] text-[#2B1711] font-semibold text-sm hover:bg-[#d8a776] cursor-pointer"
            >
              Log Keluar
            </button>
            <button
              type="button"
              onClick={onBackToStorefront}
              className="px-4 py-2.5 rounded-lg border border-[#FFF9F0]/30 text-sm text-[#FFF9F0] hover:bg-[#FFF9F0]/10 cursor-pointer"
            >
              Kembali ke Kedai
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E9D6BC] text-[#2B1711]">
      <header className="bg-[#2B1711] text-[#FFF9F0] border-b border-[#C99460]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBackToStorefront}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E9D6BC] hover:text-[#C99460] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Laman Utama</span>
            </button>
            <span className="font-display text-lg sm:text-xl font-bold text-[#FFF9F0] whitespace-nowrap">
              INCH-CUT Admin
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden md:inline text-xs text-[#E9D6BC]">{user.email}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#C99460]/35 text-xs font-semibold text-[#FFF9F0] hover:bg-[#593626] cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div
          role="tablist"
          aria-label="Bahagian pengurusan admin"
          className="flex flex-wrap items-center gap-2 p-1.5 bg-[#FFF9F0] border border-[#966344]/20 rounded-xl w-fit"
        >
          {(
            [
              { id: 'overview', label: 'Dashboard Jualan', icon: ShoppingBag },
              { id: 'orders', label: 'Senarai Pesanan', icon: Package },
              { id: 'catalog', label: 'Harga, Produk & Payment', icon: Settings },
              { id: 'testimonials', label: 'Testimoni', icon: MessageSquareQuote },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={activeTab === t.id}
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === t.id
                    ? 'bg-[#2B1711] text-[#FFF9F0]'
                    : 'text-[#593626] hover:text-[#2B1711]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: DASHBOARD JUALAN */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-[#FFF9F0] border border-[#966344]/20 rounded-xl p-6">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#966344]">
                  Nilai Jualan (Dibayar: RM{metrics.paidRevenue})
                </div>
                <div className="font-display text-3xl font-bold font-mono-num text-[#2B1711] mt-2">
                  RM{metrics.confirmedRevenue}
                </div>
              </div>
              <div className="bg-[#FFF9F0] border border-[#966344]/20 rounded-xl p-6">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#966344]">
                  Jumlah Pesanan
                </div>
                <div className="font-display text-3xl font-bold font-mono-num text-[#2B1711] mt-2">
                  {metrics.totalOrders}
                </div>
              </div>
              <div className="bg-[#FFF9F0] border border-[#966344]/20 rounded-xl p-6">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#966344]">
                  Jumlah Kotak Ditempah
                </div>
                <div className="font-display text-3xl font-bold font-mono-num text-[#2B1711] mt-2">
                  {metrics.totalBoxes}
                </div>
              </div>
              <div className="bg-[#2B1711] text-[#FFF9F0] rounded-xl p-6">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#C99460]">
                  New Order (Perlu Semakan)
                </div>
                <div className="font-display text-3xl font-bold font-mono-num text-[#FFF9F0] mt-2">
                  {metrics.newOrdersCount}
                </div>
              </div>
            </div>

            <div className="bg-[#FFF9F0] border border-[#966344]/20 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold">Pesanan Terkini</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="text-xs font-semibold text-[#966344] hover:text-[#2B1711] cursor-pointer"
                >
                  Lihat Semua Pesanan →
                </button>
              </div>

              {orders.length === 0 ? (
                <p className="text-sm text-[#593626] py-6">
                  Belum ada pesanan direkodkan dalam Firestore. Pesanan baharu dari laman pelanggan akan muncul di sini secara langsung.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#966344]/20 text-xs text-[#966344]">
                      <tr>
                        <th className="py-3 pr-4">Kod</th>
                        <th className="py-3 pr-4">Pelanggan</th>
                        <th className="py-3 pr-4">Perisa &amp; Kuantiti</th>
                        <th className="py-3 pr-4">Bayaran</th>
                        <th className="py-3 pr-4">Jumlah</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#966344]/10">
                      {orders.slice(0, 6).map((o) => (
                        <tr key={o.id}>
                          <td className="py-3 pr-4 font-mono-num text-xs font-semibold">
                            {o.orderCode}
                          </td>
                          <td className="py-3 pr-4">
                            <div className="font-medium">{o.customerName}</div>
                            <div className="text-xs text-[#593626]">{o.state}</div>
                          </td>
                          <td className="py-3 pr-4 text-xs">{o.flavourSummary}</td>
                          <td className="py-3 pr-4 text-xs">
                            <div>{o.paymentMethod || o.deliveryMethod}</div>
                            <div className="text-[#966344] font-semibold">
                              {o.paymentStatus || 'Pending Payment'}
                            </div>
                          </td>
                          <td className="py-3 pr-4 font-mono-num font-semibold">
                            {o.requiresAdminQuote ? 'Rujuk Admin' : `RM${o.totalPrice}`}
                          </td>
                          <td className="py-3 pr-4 text-xs font-semibold">{o.status}</td>
                          <td className="py-3">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveTab('orders');
                                openOrderEditor(o);
                              }}
                              className="text-xs font-semibold text-[#593626] underline hover:text-[#2B1711] cursor-pointer"
                            >
                              Urus
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: SENARAI PESANAN */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            {ordersError && (
              <div className="bg-red-100 border border-red-300 text-red-900 rounded-xl p-4 text-xs">
                Ralat memuatkan pesanan: {ordersError}
              </div>
            )}

            <div className="bg-[#FFF9F0] border border-[#966344]/20 rounded-2xl p-5 flex flex-col sm:flex-row gap-4 justify-between">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kod pesanan, nama pelanggan, telefon atau negeri..."
                className="flex-1 px-4 py-2.5 rounded-lg bg-[#E9D6BC]/35 border border-[#966344]/25 text-sm"
              />
              <select
                aria-label="Tapis status pesanan"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'ALL' | OrderStatus)}
                className="px-4 py-2.5 rounded-lg bg-[#E9D6BC]/35 border border-[#966344]/25 text-sm"
              >
                <option value="ALL">Semua Status ({orders.length})</option>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 bg-[#FFF9F0] border border-[#966344]/20 rounded-2xl p-5 overflow-x-auto">
                {filteredOrders.length === 0 ? (
                  <p className="text-sm text-[#593626] py-6">
                    Tiada pesanan sepadan ditemui.
                  </p>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#966344]/20 text-xs text-[#966344]">
                      <tr>
                        <th className="py-3 pr-3">Kod</th>
                        <th className="py-3 pr-3">Pelanggan</th>
                        <th className="py-3 pr-3">Bayaran</th>
                        <th className="py-3 pr-3">Harga</th>
                        <th className="py-3 pr-3">Status</th>
                        <th className="py-3">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#966344]/10">
                      {filteredOrders.map((o) => (
                        <tr
                          key={o.id}
                          className={selectedOrder?.id === o.id ? 'bg-[#E9D6BC]/40' : ''}
                        >
                          <td className="py-3 pr-3 font-mono-num text-xs font-semibold">
                            {o.orderCode}
                          </td>
                          <td className="py-3 pr-3">
                            <div className="font-medium">{o.customerName}</div>
                            <div className="text-xs text-[#593626] font-mono-num">{o.phone}</div>
                          </td>
                          <td className="py-3 pr-3 text-xs">
                            <div>{o.paymentMethod || o.deliveryMethod}</div>
                            <div className="text-[#966344] font-semibold">
                              {o.paymentStatus || 'Pending Payment'}
                            </div>
                          </td>
                          <td className="py-3 pr-3 font-mono-num font-semibold">
                            {o.requiresAdminQuote ? 'Rujuk Admin' : `RM${o.totalPrice}`}
                          </td>
                          <td className="py-3 pr-3 text-xs font-semibold">{o.status}</td>
                          <td className="py-3 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openOrderEditor(o)}
                              className="px-2.5 py-1 rounded bg-[#2B1711] text-[#FFF9F0] text-xs font-medium cursor-pointer"
                            >
                              Semak
                            </button>
                            <button
                              type="button"
                              aria-label={`Padam pesanan ${o.orderCode}`}
                              onClick={() => handleDeleteOrder(o.id)}
                              className="p-1.5 rounded text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="lg:col-span-5 bg-[#FFF9F0] border border-[#966344]/20 rounded-2xl p-6">
                {!selectedOrder ? (
                  <p className="text-sm text-[#593626]">
                    Pilih mana-mana pesanan daripada senarai untuk melihat maklumat lengkap pelanggan, status pembayaran dan mengemas kini status pesanan.
                  </p>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-[#966344]/15 pb-3">
                      <div>
                        <div className="text-xs font-mono-num text-[#966344]">
                          {selectedOrder.orderCode}
                        </div>
                        <h3 className="font-display text-xl font-bold">
                          {selectedOrder.customerName}
                        </h3>
                      </div>
                      <span className="text-xs font-semibold">{selectedOrder.deliveryMethod}</span>
                    </div>

                    <div className="text-xs space-y-1.5 text-[#593626]">
                      <div>
                        <strong className="text-[#2B1711]">Telefon:</strong>{' '}
                        <span className="font-mono-num">{selectedOrder.phone}</span>
                      </div>
                      <div>
                        <strong className="text-[#2B1711]">Alamat:</strong> {selectedOrder.address},{' '}
                        {selectedOrder.postcode} {selectedOrder.state}
                      </div>
                      <div>
                        <strong className="text-[#2B1711]">Pilihan Perisa:</strong>{' '}
                        {selectedOrder.flavourSummary} (Coffee: {selectedOrder.coffeeQty}, Choco:{' '}
                        {selectedOrder.chocoQty})
                      </div>
                      <div>
                        <strong className="text-[#2B1711]">Kaedah Pembayaran:</strong>{' '}
                        {selectedOrder.paymentMethod || selectedOrder.deliveryMethod} (
                        {selectedOrder.paymentProvider || 'manual'})
                      </div>
                      <div>
                        <strong className="text-[#2B1711]">Pakej &amp; Jumlah:</strong>{' '}
                        {selectedOrder.packageLabel} ·{' '}
                        {selectedOrder.requiresAdminQuote
                          ? 'Perlu Pengesahan Harga'
                          : `RM${selectedOrder.totalPrice}`}
                      </div>
                    </div>

                    <div className="pt-2 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="adminOrderStatus"
                            className="block text-xs font-semibold text-[#2B1711] mb-1"
                          >
                            Status Pesanan
                          </label>
                          <select
                            id="adminOrderStatus"
                            value={orderStatusDraft}
                            onChange={(e) => setOrderStatusDraft(e.target.value as OrderStatus)}
                            className="w-full px-3 py-2 rounded-lg bg-[#E9D6BC]/35 border border-[#966344]/25 text-xs"
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="adminPaymentStatus"
                            className="block text-xs font-semibold text-[#2B1711] mb-1"
                          >
                            Status Pembayaran
                          </label>
                          <select
                            id="adminPaymentStatus"
                            value={paymentStatusDraft}
                            onChange={(e) =>
                              setPaymentStatusDraft(e.target.value as PaymentStatus)
                            }
                            className="w-full px-3 py-2 rounded-lg bg-[#E9D6BC]/35 border border-[#966344]/25 text-xs"
                          >
                            {PAYMENT_STATUSES.map((ps) => (
                              <option key={ps} value={ps}>
                                {ps}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="adminPaymentRef"
                          className="block text-xs font-semibold text-[#2B1711] mb-1"
                        >
                          No. Rujukan Pembayaran / Resit
                        </label>
                        <input
                          id="adminPaymentRef"
                          type="text"
                          value={paymentRefDraft}
                          onChange={(e) => setPaymentRefDraft(e.target.value)}
                          placeholder="BillCode ToyyibPay / ID Stripe / Rujukan Resit"
                          className="w-full px-3 py-2 rounded-lg bg-[#E9D6BC]/35 border border-[#966344]/25 text-xs font-mono-num"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="adminOrderNotes"
                          className="block text-xs font-semibold text-[#2B1711] mb-1"
                        >
                          Nota Admin (Tracking / Caj Penghantaran)
                        </label>
                        <textarea
                          id="adminOrderNotes"
                          rows={2}
                          value={orderNotesDraft}
                          onChange={(e) => setOrderNotesDraft(e.target.value)}
                          placeholder="Contoh: Pos RM8 disahkan. No. Tracking: ..."
                          className="w-full px-3 py-2 rounded-lg bg-[#E9D6BC]/35 border border-[#966344]/25 text-xs"
                        />
                      </div>

                      <button
                        type="button"
                        disabled={savingOrder}
                        onClick={handleSaveOrderUpdate}
                        className="w-full py-2.5 px-4 rounded-lg bg-[#2B1711] text-[#FFF9F0] text-sm font-semibold hover:bg-[#593626] cursor-pointer"
                      >
                        {savingOrder ? 'Menyimpan...' : 'Simpan Kemaskini Status & Bayaran'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: URUS HARGA, GAMBAR, MAKLUMAT PRODUK & PAYMENT GATEWAY */}
        {activeTab === 'catalog' && (
          <form
            onSubmit={handleSaveCatalog}
            className="bg-[#FFF9F0] border border-[#966344]/20 rounded-2xl p-6 sm:p-8 space-y-8"
          >
            <h2 className="font-display text-2xl font-bold">
              Urus Harga Pakej, Produk &amp; Gerbang Pembayaran
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Harga 1 Kotak (RM)</label>
                <input
                  type="number"
                  min={1}
                  value={catalogDraft.box1Price}
                  onChange={(e) =>
                    setCatalogDraft((p) => ({ ...p, box1Price: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#966344]/30 font-mono-num text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Harga 2 Kotak (RM)</label>
                <input
                  type="number"
                  min={1}
                  value={catalogDraft.box2Price}
                  onChange={(e) =>
                    setCatalogDraft((p) => ({ ...p, box2Price: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#966344]/30 font-mono-num text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Harga 3 Kotak (RM)</label>
                <input
                  type="number"
                  min={1}
                  value={catalogDraft.box3Price}
                  onChange={(e) =>
                    setCatalogDraft((p) => ({ ...p, box3Price: Number(e.target.value) }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#966344]/30 font-mono-num text-sm"
                />
              </div>
            </div>

            {/* Payment Gateway & Bank Transfer Settings */}
            <div className="bg-[#E9D6BC]/35 border border-[#966344]/25 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#966344]" />
                <h3 className="font-display text-lg font-bold">Tetapan Gerbang Pembayaran</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#FFF9F0] p-4 rounded-lg border border-[#966344]/15">
                <div>
                  <span className="font-semibold block">ToyyibPay (FPX Malaysia):</span>
                  <span>
                    {gatewayConfig.toyyibpayConfigured
                      ? `Dikonfigurasi (${gatewayConfig.toyyibpaySandbox ? 'Sandbox' : 'Live'})`
                      : 'Belum dikonfigurasi (tetapkan TOYYIBPAY_SECRET_KEY & TOYYIBPAY_CATEGORY_CODE dalam Secrets)'}
                  </span>
                </div>
                <div>
                  <span className="font-semibold block">Stripe (Kad &amp; FPX):</span>
                  <span>
                    {gatewayConfig.stripeConfigured
                      ? 'Dikonfigurasi (Live / Test Key aktif)'
                      : 'Belum dikonfigurasi (tetapkan STRIPE_SECRET_KEY dalam Secrets)'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-6 text-sm font-medium">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={catalogDraft.onlineGatewayEnabled}
                    onChange={(e) =>
                      setCatalogDraft((p) => ({ ...p, onlineGatewayEnabled: e.target.checked }))
                    }
                  />
                  <span>Papar Pilihan FPX / Kad (Payment Gateway)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={catalogDraft.bankTransferEnabled}
                    onChange={(e) =>
                      setCatalogDraft((p) => ({ ...p, bankTransferEnabled: e.target.checked }))
                    }
                  />
                  <span>Papar Pindahan Bank / DuitNow QR</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={catalogDraft.codAvailable}
                    onChange={(e) =>
                      setCatalogDraft((p) => ({ ...p, codAvailable: e.target.checked }))
                    }
                  />
                  <span>Aktifkan Pilihan COD</span>
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Nama Bank Rasmi</label>
                  <input
                    type="text"
                    value={catalogDraft.bankName}
                    onChange={(e) => setCatalogDraft((p) => ({ ...p, bankName: e.target.value }))}
                    placeholder="cth: Maybank / CIMB"
                    className="w-full px-3 py-2 rounded-lg bg-[#FFF9F0] border border-[#966344]/30 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Nama Pemegang Akaun</label>
                  <input
                    type="text"
                    value={catalogDraft.bankAccountName}
                    onChange={(e) =>
                      setCatalogDraft((p) => ({ ...p, bankAccountName: e.target.value }))
                    }
                    placeholder="cth: Nuraz Naila Enterprise"
                    className="w-full px-3 py-2 rounded-lg bg-[#FFF9F0] border border-[#966344]/30 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Nombor Akaun Bank</label>
                  <input
                    type="text"
                    value={catalogDraft.bankAccountNumber}
                    onChange={(e) =>
                      setCatalogDraft((p) => ({ ...p, bankAccountNumber: e.target.value }))
                    }
                    placeholder="Masukkan no. akaun rasmi"
                    className="w-full px-3 py-2 rounded-lg bg-[#FFF9F0] border border-[#966344]/30 text-sm font-mono-num"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Nota DuitNow / Pindahan Bank</label>
                <input
                  type="text"
                  value={catalogDraft.duitNowNote}
                  onChange={(e) => setCatalogDraft((p) => ({ ...p, duitNowNote: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-[#FFF9F0] border border-[#966344]/30 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h3 className="font-semibold text-sm text-[#966344]">INCH-CUT Coffee</h3>
                <input
                  type="text"
                  value={catalogDraft.coffeeTitle}
                  onChange={(e) =>
                    setCatalogDraft((p) => ({ ...p, coffeeTitle: e.target.value }))
                  }
                  placeholder="Tajuk Coffee"
                  className="w-full px-3 py-2 rounded-lg border border-[#966344]/30 text-sm"
                />
                <textarea
                  rows={2}
                  value={catalogDraft.coffeeSubtitle}
                  onChange={(e) =>
                    setCatalogDraft((p) => ({ ...p, coffeeSubtitle: e.target.value }))
                  }
                  placeholder="Penerangan Coffee"
                  className="w-full px-3 py-2 rounded-lg border border-[#966344]/30 text-sm"
                />
                <input
                  type="text"
                  value={catalogDraft.coffeeImageUrl}
                  onChange={(e) =>
                    setCatalogDraft((p) => ({ ...p, coffeeImageUrl: e.target.value }))
                  }
                  placeholder="URL Gambar Coffee"
                  className="w-full px-3 py-2 rounded-lg border border-[#966344]/30 text-xs font-mono-num"
                />
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-sm text-[#966344]">INCH-CUT Choco</h3>
                <input
                  type="text"
                  value={catalogDraft.chocoTitle}
                  onChange={(e) =>
                    setCatalogDraft((p) => ({ ...p, chocoTitle: e.target.value }))
                  }
                  placeholder="Tajuk Choco"
                  className="w-full px-3 py-2 rounded-lg border border-[#966344]/30 text-sm"
                />
                <textarea
                  rows={2}
                  value={catalogDraft.chocoSubtitle}
                  onChange={(e) =>
                    setCatalogDraft((p) => ({ ...p, chocoSubtitle: e.target.value }))
                  }
                  placeholder="Penerangan Choco"
                  className="w-full px-3 py-2 rounded-lg border border-[#966344]/30 text-sm"
                />
                <input
                  type="text"
                  value={catalogDraft.chocoImageUrl}
                  onChange={(e) =>
                    setCatalogDraft((p) => ({ ...p, chocoImageUrl: e.target.value }))
                  }
                  placeholder="URL Gambar Choco"
                  className="w-full px-3 py-2 rounded-lg border border-[#966344]/30 text-xs font-mono-num"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Maklumat Pengilang</label>
                <textarea
                  rows={2}
                  value={catalogDraft.manufacturerInfo}
                  onChange={(e) =>
                    setCatalogDraft((p) => ({ ...p, manufacturerInfo: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#966344]/30 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Maklumat Keselamatan</label>
                <textarea
                  rows={2}
                  value={catalogDraft.safetyInfo}
                  onChange={(e) =>
                    setCatalogDraft((p) => ({ ...p, safetyInfo: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#966344]/30 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Status Pendaftaran / Pengesahan
                </label>
                <textarea
                  rows={2}
                  value={catalogDraft.registrationInfo}
                  onChange={(e) =>
                    setCatalogDraft((p) => ({ ...p, registrationInfo: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#966344]/30 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Maklumat Pensijilan</label>
                <textarea
                  rows={2}
                  value={catalogDraft.certificationInfo}
                  onChange={(e) =>
                    setCatalogDraft((p) => ({ ...p, certificationInfo: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#966344]/30 text-sm"
                />
              </div>
            </div>

            {catalogMessage && (
              <div className="flex items-center gap-2 text-sm text-[#2B1711] bg-[#E9D6BC] p-3 rounded-lg">
                <CheckCircle2 className="w-4 h-4 text-[#593626]" />
                <span>{catalogMessage}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={savingCatalog}
              className="px-6 py-3 rounded-lg bg-[#C99460] text-[#2B1711] font-bold text-sm hover:bg-[#d8a776] cursor-pointer"
            >
              {savingCatalog ? 'Menyimpan...' : 'Simpan Tetapan Katalog & Pembayaran'}
            </button>
          </form>
        )}

        {/* TAB 4: URUS TESTIMONI */}
        {activeTab === 'testimonials' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveTestimonial}
              className="lg:col-span-5 bg-[#FFF9F0] border border-[#966344]/20 rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-bold">
                {editingTestimonialId ? 'Edit Testimoni' : 'Tambah Testimoni Pelanggan'}
              </h2>
              <input
                type="text"
                required
                value={testimonialForm.customerName}
                onChange={(e) =>
                  setTestimonialForm((p) => ({ ...p, customerName: e.target.value }))
                }
                placeholder="Nama pelanggan (dengan kebenaran)"
                className="w-full px-3 py-2 rounded-lg border border-[#966344]/30 text-sm"
              />
              <input
                type="text"
                required
                value={testimonialForm.location}
                onChange={(e) => setTestimonialForm((p) => ({ ...p, location: e.target.value }))}
                placeholder="Lokasi (cth: Kajang, Selangor)"
                className="w-full px-3 py-2 rounded-lg border border-[#966344]/30 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={testimonialForm.flavour}
                  onChange={(e) =>
                    setTestimonialForm((p) => ({
                      ...p,
                      flavour: e.target.value as TestimonialItem['flavour'],
                    }))
                  }
                  className="px-3 py-2 rounded-lg border border-[#966344]/30 text-sm"
                >
                  <option value="INCH-CUT Coffee">INCH-CUT Coffee</option>
                  <option value="INCH-CUT Choco">INCH-CUT Choco</option>
                  <option value="Kombo Coffee & Choco">Kombo Coffee &amp; Choco</option>
                </select>
                <select
                  value={testimonialForm.channel}
                  onChange={(e) =>
                    setTestimonialForm((p) => ({
                      ...p,
                      channel: e.target.value as TestimonialItem['channel'],
                    }))
                  }
                  className="px-3 py-2 rounded-lg border border-[#966344]/30 text-sm"
                >
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Pelanggan Disahkan">Pelanggan Disahkan</option>
                  <option value="Ruangan Placeholder">Ruangan Placeholder</option>
                </select>
              </div>
              <textarea
                rows={3}
                required
                value={testimonialForm.quote}
                onChange={(e) => setTestimonialForm((p) => ({ ...p, quote: e.target.value }))}
                placeholder="Ulasan sebenar pelanggan..."
                className="w-full px-3 py-2 rounded-lg border border-[#966344]/30 text-sm"
              />
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={testimonialForm.published}
                  onChange={(e) =>
                    setTestimonialForm((p) => ({ ...p, published: e.target.checked }))
                  }
                />
                <span>Terbitkan di Laman Utama</span>
              </label>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={savingTestimonial}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#2B1711] text-[#FFF9F0] text-sm font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{editingTestimonialId ? 'Kemaskini' : 'Tambah Testimoni'}</span>
                </button>
                {editingTestimonialId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTestimonialId(null);
                      setTestimonialForm(EMPTY_TESTIMONIAL);
                    }}
                    className="px-4 py-2.5 rounded-lg border border-[#966344]/30 text-sm cursor-pointer"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {adminTestimonials.length === 0 ? (
                <div className="bg-[#FFF9F0] border border-[#966344]/20 rounded-2xl p-6 text-sm text-[#593626]">
                  Belum ada testimoni disimpan di Firestore. Tambah testimoni pelanggan sebenar menggunakan borang di sebelah.
                </div>
              ) : (
                adminTestimonials.map((t) => (
                  <div
                    key={t.id}
                    className="bg-[#FFF9F0] border border-[#966344]/20 rounded-xl p-5 flex items-start justify-between gap-4"
                  >
                    <div>
                      <div className="text-xs text-[#966344] font-semibold">
                        {t.channel} · {t.flavour} · {t.published ? 'Diterbitkan' : 'Draf'}
                      </div>
                      <h3 className="font-semibold text-sm mt-1">{t.customerName}</h3>
                      <p className="text-xs text-[#593626] mt-1">"{t.quote}"</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTestimonialId(t.id);
                          setTestimonialForm({
                            customerName: t.customerName,
                            location: t.location,
                            flavour: t.flavour,
                            rating: t.rating,
                            quote: t.quote,
                            channel: t.channel,
                            isPlaceholder: t.isPlaceholder,
                            published: t.published,
                          });
                        }}
                        className="text-xs font-semibold underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        aria-label={`Padam testimoni ${t.customerName}`}
                        onClick={() => handleDeleteTestimonial(t.id)}
                        className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
