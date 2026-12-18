import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { DEFAULT_CATALOG } from '../data/defaultCatalog';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  CatalogSettings,
  GatewayServerStatus,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  TestimonialItem,
} from '../types/inchCut';
import {
  generateOrderCode,
  resolveInitialPaymentMetadata,
  type OrderFormInput,
  type OrderPricingResult,
} from '../utils/orderLogic';

const clampStr = (val: string | undefined, max: number): string =>
  (val ?? '').trim().slice(0, max);

export async function fetchCatalogSettings(): Promise<CatalogSettings> {
  try {
    const snap = await getDoc(doc(db, 'catalog', 'default'));
    if (!snap.exists()) {
      return DEFAULT_CATALOG;
    }
    const data = snap.data() as Partial<CatalogSettings>;
    const normalizedManufacturerInfo =
      typeof data.manufacturerInfo === 'string'
        ? data.manufacturerInfo.replace(/Majulah/gi, 'Nuraz Naila')
        : DEFAULT_CATALOG.manufacturerInfo;
    return {
      ...DEFAULT_CATALOG,
      ...data,
      manufacturerInfo: normalizedManufacturerInfo,
    };
  } catch (error) {
    console.warn('Gagal memuatkan tetapan katalog dari Firestore, guna tetapan lalai:', error);
    return DEFAULT_CATALOG;
  }
}

export async function saveCatalogSettings(settings: CatalogSettings): Promise<void> {
  const path = 'catalog/default';
  try {
    await setDoc(doc(db, 'catalog', 'default'), {
      box1Price: Math.min(1000, Math.max(1, Number(settings.box1Price) || 39)),
      box2Price: Math.min(2000, Math.max(1, Number(settings.box2Price) || 70)),
      box3Price: Math.min(3000, Math.max(1, Number(settings.box3Price) || 90)),
      coffeeTitle: clampStr(settings.coffeeTitle || DEFAULT_CATALOG.coffeeTitle, 80),
      coffeeSubtitle: clampStr(settings.coffeeSubtitle || DEFAULT_CATALOG.coffeeSubtitle, 240),
      coffeeImageUrl: clampStr(settings.coffeeImageUrl || DEFAULT_CATALOG.coffeeImageUrl, 500),
      chocoTitle: clampStr(settings.chocoTitle || DEFAULT_CATALOG.chocoTitle, 80),
      chocoSubtitle: clampStr(settings.chocoSubtitle || DEFAULT_CATALOG.chocoSubtitle, 240),
      chocoImageUrl: clampStr(settings.chocoImageUrl || DEFAULT_CATALOG.chocoImageUrl, 500),
      manufacturerInfo: clampStr(settings.manufacturerInfo, 400),
      safetyInfo: clampStr(settings.safetyInfo, 400),
      registrationInfo: clampStr(settings.registrationInfo, 400),
      certificationInfo: clampStr(settings.certificationInfo, 400),
      deliveryFeeNote: clampStr(settings.deliveryFeeNote, 240),
      deliveryAreas: clampStr(settings.deliveryAreas, 240),
      estimatedDelivery: clampStr(settings.estimatedDelivery, 160),
      codAvailable: Boolean(settings.codAvailable),
      onlineGatewayEnabled: Boolean(settings.onlineGatewayEnabled),
      bankTransferEnabled: Boolean(settings.bankTransferEnabled),
      bankName: clampStr(settings.bankName, 80),
      bankAccountName: clampStr(settings.bankAccountName, 120),
      bankAccountNumber: clampStr(settings.bankAccountNumber, 40),
      duitNowNote: clampStr(settings.duitNowNote, 240),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchPublishedTestimonials(): Promise<TestimonialItem[]> {
  const path = 'testimonials';
  try {
    const q = query(
      collection(db, path),
      where('published', '==', true),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<TestimonialItem, 'id'>),
    }));
  } catch (error) {
    console.warn('Gagal memuatkan testimoni dari Firestore:', error);
    return [];
  }
}

export async function fetchAllTestimonialsAdmin(): Promise<TestimonialItem[]> {
  const path = 'testimonials';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<TestimonialItem, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createTestimonialAdmin(
  item: Omit<TestimonialItem, 'id' | 'createdAt'>
): Promise<string> {
  const id = `testi_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `testimonials/${id}`;
  try {
    await setDoc(doc(db, 'testimonials', id), {
      customerName: clampStr(item.customerName, 80),
      location: clampStr(item.location, 80),
      flavour: item.flavour,
      rating: Math.min(5, Math.max(1, Math.round(item.rating))),
      quote: clampStr(item.quote, 400),
      channel: item.channel,
      isPlaceholder: Boolean(item.isPlaceholder),
      published: Boolean(item.published),
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTestimonialAdmin(
  id: string,
  item: Omit<TestimonialItem, 'id' | 'createdAt'>
): Promise<void> {
  const path = `testimonials/${id}`;
  try {
    await updateDoc(doc(db, 'testimonials', id), {
      customerName: clampStr(item.customerName, 80),
      location: clampStr(item.location, 80),
      flavour: item.flavour,
      rating: Math.min(5, Math.max(1, Math.round(item.rating))),
      quote: clampStr(item.quote, 400),
      channel: item.channel,
      isPlaceholder: Boolean(item.isPlaceholder),
      published: Boolean(item.published),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTestimonialAdmin(id: string): Promise<void> {
  const path = `testimonials/${id}`;
  try {
    await deleteDoc(doc(db, 'testimonials', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitCustomerOrder(
  input: OrderFormInput,
  pricing: OrderPricingResult,
  selectedGatewayProvider: 'toyyibpay' | 'stripe' = 'toyyibpay'
): Promise<{ id: string; orderCode: string }> {
  const id = `order_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const orderCode = generateOrderCode();
  const path = `orders/${id}`;
  const paymentMethod: PaymentMethod =
    input.paymentMethod ??
    (input.deliveryMethod === 'COD' ? 'COD' : 'Bank Transfer / DuitNow QR');
  const { paymentProvider, paymentStatus } = resolveInitialPaymentMetadata(
    paymentMethod,
    selectedGatewayProvider
  );

  try {
    await setDoc(doc(db, 'orders', id), {
      orderCode,
      customerName: clampStr(input.customerName, 120),
      phone: clampStr(input.phone, 24),
      address: clampStr(input.address, 300),
      state: clampStr(input.state, 60),
      postcode: clampStr(input.postcode.replace(/\D/g, ''), 12),
      coffeeQty: pricing.coffeeQty,
      chocoQty: pricing.chocoQty,
      totalBoxes: pricing.totalBoxes,
      flavourSummary: clampStr(pricing.flavourSummary, 120),
      packageLabel: clampStr(pricing.packageName, 80),
      totalPrice: pricing.totalPrice ?? 0,
      requiresAdminQuote: pricing.requiresAdminQuote,
      deliveryMethod: input.deliveryMethod,
      paymentMethod,
      paymentProvider,
      paymentStatus,
      paymentReference: clampStr(input.paymentReference, 120),
      notes: '',
      status: 'New Order' as OrderStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, orderCode };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeOrdersAdmin(
  onData: (orders: OrderRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'orders';
  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const rows: OrderRecord[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<OrderRecord, 'id'>),
      }));
      onData(rows);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateOrderStatusAdmin(
  orderId: string,
  status: OrderStatus,
  paymentStatus: PaymentStatus,
  paymentReference: string,
  notes: string
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      paymentStatus,
      paymentReference: clampStr(paymentReference, 120),
      notes: clampStr(notes, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrderAdmin(orderId: string): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await deleteDoc(doc(db, 'orders', orderId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchPaymentGatewayConfig(): Promise<GatewayServerStatus> {
  try {
    const res = await fetch('/api/payments/config');
    if (!res.ok) {
      return { toyyibpayConfigured: false, stripeConfigured: false, toyyibpaySandbox: false };
    }
    return (await res.json()) as GatewayServerStatus;
  } catch {
    return { toyyibpayConfigured: false, stripeConfigured: false, toyyibpaySandbox: false };
  }
}

export async function createOnlinePaymentSession(payload: {
  provider: 'toyyibpay' | 'stripe';
  orderCode: string;
  customerName: string;
  phone: string;
  coffeeQty: number;
  chocoQty: number;
}): Promise<{
  ok: boolean;
  notConfigured?: boolean;
  redirectUrl?: string;
  reference?: string;
  message?: string;
}> {
  const res = await fetch('/api/payments/create-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return (await res.json()) as {
    ok: boolean;
    notConfigured?: boolean;
    redirectUrl?: string;
    reference?: string;
    message?: string;
  };
}

export async function verifyOnlinePayment(
  provider: 'toyyibpay' | 'stripe',
  reference: string
): Promise<{
  verified: boolean;
  paid: boolean;
  status: string;
  reference: string;
  amountMyr?: number;
  message?: string;
}> {
  const res = await fetch(
    `/api/payments/verify?provider=${encodeURIComponent(provider)}&reference=${encodeURIComponent(
      reference
    )}`
  );
  return (await res.json()) as {
    verified: boolean;
    paid: boolean;
    status: string;
    reference: string;
    amountMyr?: number;
    message?: string;
  };
}
