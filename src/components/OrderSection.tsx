import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Landmark,
  MessageCircle,
  Minus,
  Plus,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { MALAYSIAN_STATES, WHATSAPP_DISPLAY } from '../data/defaultCatalog';
import {
  createOnlinePaymentSession,
  fetchPaymentGatewayConfig,
  submitCustomerOrder,
  verifyOnlinePayment,
} from '../services/inchCutService';
import type {
  CatalogSettings,
  DeliveryMethod,
  GatewayServerStatus,
  PaymentMethod,
} from '../types/inchCut';
import {
  buildWhatsAppOrderUrl,
  calculateOrderPricing,
  FLAVOUR_PRESETS,
  validateOrderForm,
  type OrderValidationErrors,
} from '../utils/orderLogic';

interface OrderSectionProps {
  catalog: CatalogSettings;
  coffeeQty: number;
  chocoQty: number;
  onChangeCoffeeQty: (qty: number) => void;
  onChangeChocoQty: (qty: number) => void;
}

export function OrderSection({
  catalog,
  coffeeQty,
  chocoQty,
  onChangeCoffeeQty,
  onChangeChocoQty,
}: OrderSectionProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [state, setState] = useState('Selangor');
  const [postcode, setPostcode] = useState('');
  const initialPaymentMethod: PaymentMethod = catalog.onlineGatewayEnabled
    ? 'Online Payment (FPX / Kad)'
    : catalog.codAvailable
    ? 'COD'
    : 'Bank Transfer / DuitNow QR';
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>(
    initialPaymentMethod === 'COD' ? 'COD' : 'Pos / Kurier'
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(initialPaymentMethod);
  const [gatewayProvider, setGatewayProvider] = useState<'toyyibpay' | 'stripe'>('toyyibpay');
  const [paymentReference, setPaymentReference] = useState('');
  const [gatewayConfig, setGatewayConfig] = useState<GatewayServerStatus>({
    toyyibpayConfigured: false,
    stripeConfigured: false,
    toyyibpaySandbox: false,
  });

  const [paymentReturnBanner, setPaymentReturnBanner] = useState<{
    type: 'success' | 'pending' | 'cancelled' | 'error';
    text: string;
  } | null>(null);

  const [errors, setErrors] = useState<OrderValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedOrder, setSubmittedOrder] = useState<{
    orderCode: string;
    whatsappUrl: string;
    gatewayNotice?: string;
  } | null>(null);

  useEffect(() => {
    fetchPaymentGatewayConfig().then((cfg) => {
      setGatewayConfig(cfg);
      if (!cfg.toyyibpayConfigured && cfg.stripeConfigured) {
        setGatewayProvider('stripe');
      }
    });
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const paymentState = params.get('payment');
    const orderCode = params.get('orderCode') ?? '';
    const provider = params.get('provider');
    const ref = params.get('session_id') || params.get('billcode') || '';

    if (paymentState === 'cancelled') {
      document.getElementById('tempah')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setPaymentReturnBanner({
        type: 'cancelled',
        text: `Pembayaran dalam talian${orderCode ? ` (${orderCode})` : ''} telah dibatalkan. Anda boleh memilih kaedah pembayaran lain atau hubungi admin di WhatsApp.`,
      });
      return;
    }

    if (
      paymentState === 'return' &&
      (provider === 'stripe' || provider === 'toyyibpay') &&
      ref
    ) {
      document.getElementById('tempah')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      verifyOnlinePayment(provider, ref)
        .then((result) => {
          if (result.verified && result.paid) {
            setPaymentReturnBanner({
              type: 'success',
              text: `Pembayaran berjaya disahkan (${orderCode || result.reference}). Rujukan transaksi: ${result.reference}. Sila simpan nombor rujukan ini atau hantar pengesahan ke WhatsApp Admin.`,
            });
          } else {
            setPaymentReturnBanner({
              type: 'pending',
              text: `Transaksi (${orderCode || ref}) masih berstatus belum selesai (${result.status}). Sila semak dengan pihak bank atau hubungi admin di WhatsApp ${WHATSAPP_DISPLAY}.`,
            });
          }
        })
        .catch(() => {
          setPaymentReturnBanner({
            type: 'error',
            text: `Tidak dapat mengesahkan status pembayaran secara automatik. Sila hubungi admin di WhatsApp ${WHATSAPP_DISPLAY} bersama kod pesanan ${orderCode}.`,
          });
        });
    }
  }, []);

  const pricing = useMemo(
    () =>
      calculateOrderPricing(coffeeQty, chocoQty, {
        box1Price: catalog.box1Price,
        box2Price: catalog.box2Price,
        box3Price: catalog.box3Price,
      }),
    [coffeeQty, chocoQty, catalog.box1Price, catalog.box2Price, catalog.box3Price]
  );

  // Sync COD delivery method cleanly when COD payment is selected
  const handleSelectPaymentMethod = (method: PaymentMethod) => {
    setPaymentMethod(method);
    if (method === 'COD') {
      setDeliveryMethod('COD');
    } else if (deliveryMethod === 'COD') {
      setDeliveryMethod('Pos / Kurier');
    }
    setSubmittedOrder(null);
  };

  const handleSelectDeliveryMethod = (method: DeliveryMethod) => {
    setDeliveryMethod(method);
    if (method === 'COD') {
      setPaymentMethod('COD');
    } else if (paymentMethod === 'COD') {
      setPaymentMethod(
        catalog.onlineGatewayEnabled
          ? 'Online Payment (FPX / Kad)'
          : 'Bank Transfer / DuitNow QR'
      );
    }
    setSubmittedOrder(null);
  };

  const currentFormInput = {
    customerName,
    phone,
    address,
    state,
    postcode,
    coffeeQty: pricing.coffeeQty,
    chocoQty: pricing.chocoQty,
    deliveryMethod,
    paymentMethod,
    paymentReference,
  };

  const handleApplyPreset = (cQty: number, hQty: number) => {
    onChangeCoffeeQty(cQty);
    onChangeChocoQty(hQty);
    setSubmittedOrder(null);
    setErrors((prev) => ({ ...prev, quantity: undefined }));
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const validation = validateOrderForm(currentFormInput);
    setErrors(validation.errors);
    if (!validation.valid) {
      return;
    }

    setSubmitting(true);
    try {
      const saved = await submitCustomerOrder(currentFormInput, pricing, gatewayProvider);
      const whatsappUrl = buildWhatsAppOrderUrl(currentFormInput, pricing, saved.orderCode);

      if (paymentMethod === 'Online Payment (FPX / Kad)' && !pricing.requiresAdminQuote) {
        const sessionRes = await createOnlinePaymentSession({
          provider: gatewayProvider,
          orderCode: saved.orderCode,
          customerName: customerName.trim(),
          phone: phone.trim(),
          coffeeQty: pricing.coffeeQty,
          chocoQty: pricing.chocoQty,
        });

        if (sessionRes.ok && sessionRes.redirectUrl) {
          try {
            const parsedUrl = new URL(sessionRes.redirectUrl);
            const allowedHosts = ['toyyibpay.com', 'dev.toyyibpay.com', 'checkout.stripe.com'];
            if (parsedUrl.protocol === 'https:' && allowedHosts.includes(parsedUrl.hostname)) {
              window.location.href = parsedUrl.toString();
              return;
            }
          } catch {
            // Fall through to safe order summary notice if URL is malformed
          }
        }

        setSubmittedOrder({
          orderCode: saved.orderCode,
          whatsappUrl,
          gatewayNotice:
            sessionRes.message ||
            'Gerbang pembayaran dalam talian belum diaktifkan sepenuhnya pada pelayan. Pesanan anda telah direkodkan — sila teruskan melalui WhatsApp Admin atau pilih Pindahan Bank / COD.',
        });
        return;
      }

      setSubmittedOrder({
        orderCode: saved.orderCode,
        whatsappUrl,
      });
    } catch (err) {
      console.error('Order submission error:', err);
      setSubmitError(
        'Pesanan tidak dapat direkodkan ke sistem buat masa ini. Anda masih boleh menghantar pesanan terus melalui WhatsApp.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDirectWhatsApp = () => {
    const validation = validateOrderForm(currentFormInput);
    setErrors(validation.errors);
    if (!validation.valid) {
      return;
    }
    const url = buildWhatsAppOrderUrl(
      currentFormInput,
      pricing,
      submittedOrder?.orderCode
    );
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const selectedGatewayLive =
    gatewayProvider === 'toyyibpay'
      ? gatewayConfig.toyyibpayConfigured
      : gatewayConfig.stripeConfigured;

  return (
    <section id="tempah" className="bg-[#FFF9F0] text-[#2B1711] py-20 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#966344] mb-3">
            Sistem Tempahan &amp; Pembayaran Rasmi
          </p>
          <h2
            className="font-display text-3xl sm:text-4xl font-bold text-[#2B1711]"
            style={{ textWrap: 'balance' }}
          >
            LENGKAPKAN BORANG PESANAN INCH-CUT
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#593626] leading-relaxed">
            Isi maklumat penghantaran, pilih kombinasi perisa Coffee dan Choco anda, pilih kaedah pembayaran (FPX/Kad, Pindahan Bank atau COD) dan sahkan pesanan.
          </p>
        </div>

        {paymentReturnBanner && (
          <div
            role="status"
            className={`mb-8 rounded-2xl p-5 border flex items-start gap-3 ${
              paymentReturnBanner.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-[#E9D6BC] border-[#966344]/40 text-[#2B1711]'
            }`}
          >
            {paymentReturnBanner.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 text-[#966344] shrink-0 mt-0.5" />
            )}
            <p className="text-sm leading-relaxed">{paymentReturnBanner.text}</p>
          </div>
        )}

        <form
          onSubmit={handleSaveOrder}
          noValidate
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* LEFT COLUMN: CUSTOMER INFO + PRODUCT SELECTOR + PAYMENT GATEWAY + DELIVERY */}
          <div className="lg:col-span-7 space-y-8">
            {/* 1. Pilihan Produk & Kuantiti */}
            <div className="bg-[#E9D6BC]/40 border border-[#966344]/25 rounded-2xl p-6 sm:p-8">
              <h3 className="font-display text-xl font-bold text-[#2B1711] mb-2">
                1. Pilih Perisa &amp; Kuantiti Kotak
              </h3>
              <p className="text-xs sm:text-sm text-[#593626] mb-5">
                1 Kotak RM{catalog.box1Price} · 2 Kotak RM{catalog.box2Price} · 3 Kotak RM{catalog.box3Price} (Paling Jimat)
              </p>

              <div className="mb-6">
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#966344] mb-2.5">
                  Pilihan Pantas Campuran Perisa:
                </span>
                <div className="flex flex-wrap gap-2">
                  {FLAVOUR_PRESETS.map((preset) => {
                    const active =
                      pricing.coffeeQty === preset.coffeeQty &&
                      pricing.chocoQty === preset.chocoQty;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleApplyPreset(preset.coffeeQty, preset.chocoQty)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#2B1711] text-[#FFF9F0]'
                            : 'bg-[#FFF9F0] text-[#2B1711] border border-[#966344]/25 hover:border-[#593626]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#FFF9F0] border border-[#966344]/20 rounded-xl p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm text-[#2B1711]">INCH-CUT Coffee</div>
                    <div className="text-xs text-[#593626]">25g x 10 sachet</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Kurangkan kuantiti INCH-CUT Coffee"
                      onClick={() => {
                        onChangeCoffeeQty(Math.max(0, pricing.coffeeQty - 1));
                        setSubmittedOrder(null);
                      }}
                      className="w-9 h-9 rounded-lg border border-[#966344]/30 flex items-center justify-center text-[#2B1711] hover:bg-[#E9D6BC] transition-colors cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span
                      data-testid="coffee-qty-value"
                      className="w-8 text-center font-mono-num font-bold text-base text-[#2B1711]"
                    >
                      {pricing.coffeeQty}
                    </span>
                    <button
                      type="button"
                      aria-label="Tambah kuantiti INCH-CUT Coffee"
                      onClick={() => {
                        onChangeCoffeeQty(Math.min(50, pricing.coffeeQty + 1));
                        setSubmittedOrder(null);
                      }}
                      className="w-9 h-9 rounded-lg bg-[#2B1711] text-[#FFF9F0] flex items-center justify-center hover:bg-[#593626] transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="bg-[#FFF9F0] border border-[#966344]/20 rounded-xl p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm text-[#2B1711]">INCH-CUT Choco</div>
                    <div className="text-xs text-[#593626]">25g x 10 sachet</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Kurangkan kuantiti INCH-CUT Choco"
                      onClick={() => {
                        onChangeChocoQty(Math.max(0, pricing.chocoQty - 1));
                        setSubmittedOrder(null);
                      }}
                      className="w-9 h-9 rounded-lg border border-[#966344]/30 flex items-center justify-center text-[#2B1711] hover:bg-[#E9D6BC] transition-colors cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span
                      data-testid="choco-qty-value"
                      className="w-8 text-center font-mono-num font-bold text-base text-[#2B1711]"
                    >
                      {pricing.chocoQty}
                    </span>
                    <button
                      type="button"
                      aria-label="Tambah kuantiti INCH-CUT Choco"
                      onClick={() => {
                        onChangeChocoQty(Math.min(50, pricing.chocoQty + 1));
                        setSubmittedOrder(null);
                      }}
                      className="w-9 h-9 rounded-lg bg-[#2B1711] text-[#FFF9F0] flex items-center justify-center hover:bg-[#593626] transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {errors.quantity && (
                <p role="alert" className="mt-3 text-xs font-medium text-red-700">
                  {errors.quantity}
                </p>
              )}

              {pricing.requiresAdminQuote && (
                <div
                  role="status"
                  className="mt-4 bg-[#2B1711] text-[#FFF9F0] rounded-xl p-4 text-xs sm:text-sm leading-relaxed"
                >
                  <strong className="text-[#C99460]">Pesanan 4 Kotak Ke Atas:</strong> Harga untuk pembelian {pricing.totalBoxes} kotak tidak dijana secara automatik. Sila hantar borang ini atau hubungi Admin di WhatsApp ({WHATSAPP_DISPLAY}) untuk pengesahan harga rasmi.
                </div>
              )}
            </div>

            {/* 2. Maklumat Pelanggan */}
            <div className="bg-[#E9D6BC]/40 border border-[#966344]/25 rounded-2xl p-6 sm:p-8 space-y-5">
              <h3 className="font-display text-xl font-bold text-[#2B1711]">
                2. Maklumat Pelanggan &amp; Alamat Penghantaran
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="customerName" className="block text-sm font-medium text-[#2B1711] mb-1.5">
                    Nama Penuh
                  </label>
                  <input
                    id="customerName"
                    name="customerName"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Contoh: Nurul Aina Binti Ali"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF9F0] border border-[#966344]/30 text-sm text-[#2B1711] focus:outline-2 focus:outline-[#593626]"
                  />
                  {errors.customerName && (
                    <p className="mt-1 text-xs text-red-700">{errors.customerName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-[#2B1711] mb-1.5">
                    Nombor Telefon (WhatsApp)
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Contoh: 0123456789"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF9F0] border border-[#966344]/30 text-sm text-[#2B1711] font-mono-num focus:outline-2 focus:outline-[#593626]"
                  />
                  {errors.phone && <p className="mt-1 text-xs text-red-700">{errors.phone}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="address" className="block text-sm font-medium text-[#2B1711] mb-1.5">
                  Alamat Penghantaran Lengkap
                </label>
                <textarea
                  id="address"
                  name="address"
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="No. Rumah, Jalan, Taman / Kampung"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF9F0] border border-[#966344]/30 text-sm text-[#2B1711] focus:outline-2 focus:outline-[#593626]"
                />
                {errors.address && <p className="mt-1 text-xs text-red-700">{errors.address}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="state" className="block text-sm font-medium text-[#2B1711] mb-1.5">
                    Negeri
                  </label>
                  <select
                    id="state"
                    name="state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF9F0] border border-[#966344]/30 text-sm text-[#2B1711] focus:outline-2 focus:outline-[#593626]"
                  >
                    {MALAYSIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  {errors.state && <p className="mt-1 text-xs text-red-700">{errors.state}</p>}
                </div>

                <div>
                  <label htmlFor="postcode" className="block text-sm font-medium text-[#2B1711] mb-1.5">
                    Poskod
                  </label>
                  <input
                    id="postcode"
                    name="postcode"
                    type="text"
                    inputMode="numeric"
                    maxLength={5}
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value)}
                    placeholder="Contoh: 40000"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFF9F0] border border-[#966344]/30 text-sm text-[#2B1711] font-mono-num focus:outline-2 focus:outline-[#593626]"
                  />
                  {errors.postcode && (
                    <p className="mt-1 text-xs text-red-700">{errors.postcode}</p>
                  )}
                </div>
              </div>
            </div>

            {/* 3. Payment Gateway & Kaedah Pembayaran */}
            <div className="bg-[#E9D6BC]/40 border border-[#966344]/25 rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex items-start gap-3">
                <CreditCard className="w-5 h-5 text-[#966344] shrink-0 mt-1" />
                <div>
                  <h3 className="font-display text-xl font-bold text-[#2B1711]">
                    3. Gerbang Pembayaran (Payment Gateway)
                  </h3>
                  <p className="text-xs sm:text-sm text-[#593626] mt-0.5">
                    Pilih pembayaran dalam talian FPX / Kad, Pindahan Bank / DuitNow QR atau COD.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {catalog.onlineGatewayEnabled && (
                  <button
                    type="button"
                    onClick={() => handleSelectPaymentMethod('Online Payment (FPX / Kad)')}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'Online Payment (FPX / Kad)'
                        ? 'bg-[#2B1711] text-[#FFF9F0] border-[#2B1711]'
                        : 'bg-[#FFF9F0] text-[#2B1711] border-[#966344]/25 hover:border-[#593626]'
                    }`}
                  >
                    <div className="font-semibold text-sm">FPX / Kad (Gateway)</div>
                    <div
                      className={`text-xs mt-1 ${
                        paymentMethod === 'Online Payment (FPX / Kad)'
                          ? 'text-[#E9D6BC]'
                          : 'text-[#593626]'
                      }`}
                    >
                      ToyyibPay FPX atau Stripe (Kad Kredit/Debit &amp; FPX).
                    </div>
                  </button>
                )}

                {catalog.bankTransferEnabled && (
                  <button
                    type="button"
                    onClick={() => handleSelectPaymentMethod('Bank Transfer / DuitNow QR')}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'Bank Transfer / DuitNow QR'
                        ? 'bg-[#2B1711] text-[#FFF9F0] border-[#2B1711]'
                        : 'bg-[#FFF9F0] text-[#2B1711] border-[#966344]/25 hover:border-[#593626]'
                    }`}
                  >
                    <div className="font-semibold text-sm">Bank / DuitNow QR</div>
                    <div
                      className={`text-xs mt-1 ${
                        paymentMethod === 'Bank Transfer / DuitNow QR'
                          ? 'text-[#E9D6BC]'
                          : 'text-[#593626]'
                      }`}
                    >
                      Pindahan terus ke akaun rasmi &amp; pengesahan resit.
                    </div>
                  </button>
                )}

                {catalog.codAvailable && (
                  <button
                    type="button"
                    onClick={() => handleSelectPaymentMethod('COD')}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'COD'
                        ? 'bg-[#2B1711] text-[#FFF9F0] border-[#2B1711]'
                        : 'bg-[#FFF9F0] text-[#2B1711] border-[#966344]/25 hover:border-[#593626]'
                    }`}
                  >
                    <div className="font-semibold text-sm">COD (Masa Terima)</div>
                    <div
                      className={`text-xs mt-1 ${
                        paymentMethod === 'COD' ? 'text-[#E9D6BC]' : 'text-[#593626]'
                      }`}
                    >
                      Bayar tunai kepada kurier depan pintu rumah.
                    </div>
                  </button>
                )}
              </div>

              {/* Online Payment Gateway Provider Selector */}
              {paymentMethod === 'Online Payment (FPX / Kad)' && (
                <div className="bg-[#FFF9F0] border border-[#966344]/20 rounded-xl p-4 space-y-3">
                  <div className="text-xs font-semibold text-[#2B1711]">
                    Pilih Saluran Gerbang Pembayaran:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setGatewayProvider('toyyibpay')}
                      className={`px-4 py-3 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                        gatewayProvider === 'toyyibpay'
                          ? 'bg-[#2B1711] text-[#FFF9F0] border-[#2B1711]'
                          : 'bg-[#E9D6BC]/30 text-[#2B1711] border-[#966344]/25'
                      }`}
                    >
                      <div className="font-semibold">ToyyibPay (FPX Malaysia)</div>
                      <div className="opacity-80 mt-0.5">
                        {gatewayConfig.toyyibpayConfigured
                          ? 'Aktif · Perbankan Internet FPX'
                          : 'Menunggu kunci API ToyyibPay'}
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setGatewayProvider('stripe')}
                      className={`px-4 py-3 rounded-lg border text-left text-xs transition-colors cursor-pointer ${
                        gatewayProvider === 'stripe'
                          ? 'bg-[#2B1711] text-[#FFF9F0] border-[#2B1711]'
                          : 'bg-[#E9D6BC]/30 text-[#2B1711] border-[#966344]/25'
                      }`}
                    >
                      <div className="font-semibold">Stripe (Kad &amp; FPX)</div>
                      <div className="opacity-80 mt-0.5">
                        {gatewayConfig.stripeConfigured
                          ? 'Aktif · Visa / Mastercard / FPX'
                          : 'Menunggu kunci API Stripe'}
                      </div>
                    </button>
                  </div>

                  {!selectedGatewayLive && (
                    <p className="text-xs text-[#593626] leading-relaxed">
                      Status pelayan: Kunci rahsia bagi{' '}
                      <strong>{gatewayProvider === 'toyyibpay' ? 'ToyyibPay' : 'Stripe'}</strong>{' '}
                      belum dikonfigurasi dalam Secrets. Pesanan masih boleh direkodkan dan disahkan melalui WhatsApp Admin atau Pindahan Bank.
                    </p>
                  )}
                </div>
              )}

              {/* Bank Transfer / DuitNow QR Details */}
              {paymentMethod === 'Bank Transfer / DuitNow QR' && (
                <div className="bg-[#FFF9F0] border border-[#966344]/20 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#2B1711]">
                    <Landmark className="w-4 h-4 text-[#966344]" />
                    <span>Maklumat Akaun Rasmi untuk Pindahan Bank / DuitNow</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[#593626]">
                    <div>
                      <span className="font-semibold text-[#2B1711] block">Bank</span>
                      <span>{catalog.bankName}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#2B1711] block">Nama Akaun</span>
                      <span>{catalog.bankAccountName}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#2B1711] block">No. Akaun</span>
                      <span className="font-mono-num font-semibold text-[#2B1711]">
                        {catalog.bankAccountNumber || 'Rujuk Admin di WhatsApp'}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-[#593626]">{catalog.duitNowNote}</p>
                  <div>
                    <label
                      htmlFor="paymentReference"
                      className="block text-xs font-semibold text-[#2B1711] mb-1"
                    >
                      No. Rujukan Transaksi / Resit (jika sudah membuat pindahan)
                    </label>
                    <input
                      id="paymentReference"
                      type="text"
                      value={paymentReference}
                      onChange={(e) => setPaymentReference(e.target.value)}
                      placeholder="Contoh: DN-20261215-8812 (pilihan)"
                      className="w-full px-3 py-2 rounded-lg bg-[#E9D6BC]/30 border border-[#966344]/25 text-xs font-mono-num"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 4. COD & Maklumat Penghantaran */}
            <div className="bg-[#E9D6BC]/40 border border-[#966344]/25 rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex items-start gap-3">
                <Truck className="w-5 h-5 text-[#966344] shrink-0 mt-1" />
                <div>
                  <h3 className="font-display text-xl font-bold text-[#2B1711]">
                    4. COD &amp; Kaedah Penghantaran
                  </h3>
                  <p className="text-xs sm:text-sm text-[#593626] mt-0.5 font-semibold">
                    COD SAMPAI DEPAN PINTU RUMAH (tertakluk kepada liputan kawasan)
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {catalog.codAvailable && (
                  <button
                    type="button"
                    onClick={() => handleSelectDeliveryMethod('COD')}
                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                      deliveryMethod === 'COD'
                        ? 'bg-[#2B1711] text-[#FFF9F0] border-[#2B1711]'
                        : 'bg-[#FFF9F0] text-[#2B1711] border-[#966344]/25 hover:border-[#593626]'
                    }`}
                  >
                    <div className="font-semibold text-sm">COD (Bayar Masa Terima)</div>
                    <div
                      className={`text-xs mt-1 ${
                        deliveryMethod === 'COD' ? 'text-[#E9D6BC]' : 'text-[#593626]'
                      }`}
                    >
                      Bayar tunai kepada kurier apabila parcel tiba. Pengesahan kawasan oleh admin.
                    </div>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleSelectDeliveryMethod('Pos / Kurier')}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                    deliveryMethod === 'Pos / Kurier'
                      ? 'bg-[#2B1711] text-[#FFF9F0] border-[#2B1711]'
                      : 'bg-[#FFF9F0] text-[#2B1711] border-[#966344]/25 hover:border-[#593626]'
                  }`}
                >
                  <div className="font-semibold text-sm">Pos / Kurier</div>
                  <div
                    className={`text-xs mt-1 ${
                      deliveryMethod === 'Pos / Kurier' ? 'text-[#E9D6BC]' : 'text-[#593626]'
                    }`}
                  >
                    Penghantaran kurier terus ke alamat anda selepas pengesahan pembayaran.
                  </div>
                </button>
              </div>

              <div className="bg-[#FFF9F0] border border-[#966344]/20 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#593626]">
                <div>
                  <span className="font-semibold text-[#2B1711] block">Caj Penghantaran</span>
                  <span>{catalog.deliveryFeeNote}</span>
                </div>
                <div>
                  <span className="font-semibold text-[#2B1711] block">Kawasan Penghantaran</span>
                  <span>{catalog.deliveryAreas}</span>
                </div>
                <div>
                  <span className="font-semibold text-[#2B1711] block">Kaedah Pembayaran</span>
                  <span>FPX / Kad (Payment Gateway), Pindahan Bank / DuitNow QR atau COD.</span>
                </div>
                <div>
                  <span className="font-semibold text-[#2B1711] block">Anggaran Penghantaran</span>
                  <span>{catalog.estimatedDelivery}</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: STICKY RINGKASAN PESANAN & WHATSAPP */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-[#2B1711] text-[#FFF9F0] rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#C99460]/20">
                <h3 className="font-display text-2xl font-bold text-[#FFF9F0]">
                  Ringkasan Pesanan
                </h3>
                <ShoppingCart className="w-5 h-5 text-[#C99460]" />
              </div>

              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#E9D6BC]">Nama Pelanggan</dt>
                  <dd className="font-medium text-right text-[#FFF9F0] truncate max-w-[200px]">
                    {customerName.trim() || 'Belum diisi'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#E9D6BC]">Pilihan Perisa</dt>
                  <dd className="font-medium text-right text-[#C99460]">
                    {pricing.flavourSummary}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#E9D6BC]">Kuantiti Coffee</dt>
                  <dd className="font-mono-num text-[#FFF9F0]">{pricing.coffeeQty} kotak</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#E9D6BC]">Kuantiti Choco</dt>
                  <dd className="font-mono-num text-[#FFF9F0]">{pricing.chocoQty} kotak</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#E9D6BC]">Jumlah Kotak</dt>
                  <dd className="font-mono-num font-semibold text-[#FFF9F0]">
                    {pricing.totalBoxes} kotak
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#E9D6BC]">Pakej</dt>
                  <dd className="text-right text-[#FFF9F0]">{pricing.packageName}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#E9D6BC]">Kaedah Penghantaran</dt>
                  <dd className="text-right text-[#FFF9F0]">{deliveryMethod}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#E9D6BC]">Kaedah Pembayaran</dt>
                  <dd className="text-right text-[#C99460]">{paymentMethod}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#E9D6BC]">Caj Penghantaran</dt>
                  <dd className="text-right text-[#E9D6BC] text-xs">
                    Disahkan oleh admin mengikut poskod
                  </dd>
                </div>
              </dl>

              <div className="pt-4 border-t border-[#C99460]/25 flex items-baseline justify-between gap-4">
                <span className="text-sm font-semibold text-[#E9D6BC]">Jumlah Keseluruhan</span>
                <span
                  data-testid="order-total-price"
                  className="font-display text-3xl font-bold font-mono-num text-[#C99460]"
                >
                  {pricing.requiresAdminQuote
                    ? 'Rujuk Admin'
                    : pricing.totalPrice !== null
                    ? `RM${pricing.totalPrice}`
                    : 'RM0'}
                </span>
              </div>

              {submitError && (
                <p role="alert" className="text-xs text-amber-200 bg-[#593626] p-3 rounded-lg">
                  {submitError}
                </p>
              )}

              {submittedOrder && (
                <div
                  role="status"
                  className="bg-[#593626] border border-[#C99460] rounded-xl p-4 space-y-2"
                >
                  <div className="flex items-center gap-2 text-[#C99460] font-semibold text-sm">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Pesanan Direkodkan ({submittedOrder.orderCode})</span>
                  </div>
                  <p className="text-xs text-[#E9D6BC] leading-relaxed">
                    {submittedOrder.gatewayNotice
                      ? submittedOrder.gatewayNotice
                      : 'Butiran tempahan anda telah disimpan dalam sistem. Sila klik butang di bawah untuk menghantar pengesahan ke WhatsApp Admin.'}
                  </p>
                </div>
              )}

              <div className="space-y-3 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-5 rounded-lg bg-[#FFF9F0] text-[#2B1711] font-bold text-sm hover:bg-[#E9D6BC] disabled:opacity-60 transition-all cursor-pointer"
                >
                  {submitting
                    ? 'MEMPROSES PESANAN...'
                    : paymentMethod === 'Online Payment (FPX / Kad)' && !pricing.requiresAdminQuote
                    ? `TERUSKAN KE PEMBAYARAN (${
                        gatewayProvider === 'toyyibpay' ? 'TOYYIBPAY FPX' : 'STRIPE'
                      })`
                    : 'SAHKAN & REKOD PESANAN'}
                </button>

                <button
                  type="button"
                  onClick={handleDirectWhatsApp}
                  className="w-full py-3.5 px-5 rounded-lg bg-[#C99460] text-[#2B1711] font-bold text-sm hover:bg-[#d8a776] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>HANTAR PESANAN KE WHATSAPP</span>
                </button>

                {submittedOrder && (
                  <a
                    href={submittedOrder.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center py-2.5 px-4 rounded-lg border border-[#C99460]/40 text-xs font-medium text-[#C99460] hover:bg-[#593626] transition-colors"
                  >
                    Buka Pautan WhatsApp ({submittedOrder.orderCode})
                  </a>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
