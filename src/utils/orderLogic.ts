import type {
  DeliveryMethod,
  PaymentMethod,
  PaymentProvider,
  PaymentStatus,
  PricingConfig,
} from '../types/inchCut';
import { WHATSAPP_NUMBER } from '../data/defaultCatalog';

export interface OrderPricingResult {
  coffeeQty: number;
  chocoQty: number;
  totalBoxes: number;
  packageName: string;
  packageBadge: string | null;
  unitPrice: number | null;
  totalPrice: number | null;
  requiresAdminQuote: boolean;
  flavourSummary: string;
}

export interface FlavourPreset {
  id: string;
  boxCount: 1 | 2 | 3;
  label: string;
  coffeeQty: number;
  chocoQty: number;
}

export const FLAVOUR_PRESETS: FlavourPreset[] = [
  { id: '1-coffee', boxCount: 1, label: '1 Coffee', coffeeQty: 1, chocoQty: 0 },
  { id: '1-choco', boxCount: 1, label: '1 Choco', coffeeQty: 0, chocoQty: 1 },
  { id: '2-coffee', boxCount: 2, label: '2 Coffee', coffeeQty: 2, chocoQty: 0 },
  { id: '2-choco', boxCount: 2, label: '2 Choco', coffeeQty: 0, chocoQty: 2 },
  { id: '1-coffee-1-choco', boxCount: 2, label: '1 Coffee + 1 Choco', coffeeQty: 1, chocoQty: 1 },
  { id: '3-coffee', boxCount: 3, label: '3 Coffee', coffeeQty: 3, chocoQty: 0 },
  { id: '3-choco', boxCount: 3, label: '3 Choco', coffeeQty: 0, chocoQty: 3 },
  { id: '2-coffee-1-choco', boxCount: 3, label: '2 Coffee + 1 Choco', coffeeQty: 2, chocoQty: 1 },
  { id: '1-coffee-2-choco', boxCount: 3, label: '1 Coffee + 2 Choco', coffeeQty: 1, chocoQty: 2 },
];

export function formatFlavourSummary(coffeeQty: number, chocoQty: number): string {
  const c = Math.max(0, Math.floor(coffeeQty));
  const h = Math.max(0, Math.floor(chocoQty));
  if (c === 0 && h === 0) return 'Belum dipilih';
  const parts: string[] = [];
  if (c > 0) parts.push(`${c} Coffee`);
  if (h > 0) parts.push(`${h} Choco`);
  return parts.join(' + ');
}

export function calculateOrderPricing(
  rawCoffeeQty: number,
  rawChocoQty: number,
  pricing: PricingConfig = { box1Price: 39, box2Price: 70, box3Price: 90 }
): OrderPricingResult {
  const coffeeQty = Math.max(0, Math.floor(Number.isFinite(rawCoffeeQty) ? rawCoffeeQty : 0));
  const chocoQty = Math.max(0, Math.floor(Number.isFinite(rawChocoQty) ? rawChocoQty : 0));
  const totalBoxes = coffeeQty + chocoQty;
  const flavourSummary = formatFlavourSummary(coffeeQty, chocoQty);

  if (totalBoxes === 0) {
    return {
      coffeeQty,
      chocoQty,
      totalBoxes: 0,
      packageName: 'Sila pilih sekurang-kurangnya 1 kotak',
      packageBadge: null,
      unitPrice: null,
      totalPrice: null,
      requiresAdminQuote: false,
      flavourSummary,
    };
  }

  if (totalBoxes === 1) {
    return {
      coffeeQty,
      chocoQty,
      totalBoxes,
      packageName: 'Pakej Percubaan (1 Kotak)',
      packageBadge: null,
      unitPrice: pricing.box1Price,
      totalPrice: pricing.box1Price,
      requiresAdminQuote: false,
      flavourSummary,
    };
  }

  if (totalBoxes === 2) {
    return {
      coffeeQty,
      chocoQty,
      totalBoxes,
      packageName: 'Pakej Jimat (2 Kotak)',
      packageBadge: null,
      unitPrice: Number((pricing.box2Price / 2).toFixed(2)),
      totalPrice: pricing.box2Price,
      requiresAdminQuote: false,
      flavourSummary,
    };
  }

  if (totalBoxes === 3) {
    return {
      coffeeQty,
      chocoQty,
      totalBoxes,
      packageName: 'Pakej Kombo (3 Kotak)',
      packageBadge: 'PALING JIMAT',
      unitPrice: Number((pricing.box3Price / 3).toFixed(2)),
      totalPrice: pricing.box3Price,
      requiresAdminQuote: false,
      flavourSummary,
    };
  }

  return {
    coffeeQty,
    chocoQty,
    totalBoxes,
    packageName: `Pesanan ${totalBoxes} Kotak (Pengesahan Admin)`,
    packageBadge: null,
    unitPrice: null,
    totalPrice: null,
    requiresAdminQuote: true,
    flavourSummary,
  };
}

export function resolveInitialPaymentMetadata(
  paymentMethod: PaymentMethod,
  selectedProvider: 'toyyibpay' | 'stripe'
): { paymentProvider: PaymentProvider; paymentStatus: PaymentStatus } {
  if (paymentMethod === 'Online Payment (FPX / Kad)') {
    return {
      paymentProvider: selectedProvider,
      paymentStatus: 'Pending Payment',
    };
  }
  if (paymentMethod === 'Bank Transfer / DuitNow QR') {
    return {
      paymentProvider: 'manual_bank',
      paymentStatus: 'Awaiting Slip Verification',
    };
  }
  return {
    paymentProvider: 'cod',
    paymentStatus: 'COD Pending Delivery',
  };
}

export interface OrderFormInput {
  customerName: string;
  phone: string;
  address: string;
  state: string;
  postcode: string;
  coffeeQty: number;
  chocoQty: number;
  deliveryMethod: DeliveryMethod;
  paymentMethod?: PaymentMethod;
  paymentReference?: string;
}

export interface OrderValidationErrors {
  customerName?: string;
  phone?: string;
  address?: string;
  state?: string;
  postcode?: string;
  quantity?: string;
}

export function validateOrderForm(input: OrderFormInput): {
  valid: boolean;
  errors: OrderValidationErrors;
} {
  const errors: OrderValidationErrors = {};
  const name = input.customerName.trim();
  const phoneDigits = input.phone.replace(/[\s\-+]/g, '');
  const address = input.address.trim();
  const state = input.state.trim();
  const postcode = input.postcode.trim();
  const totalBoxes = Math.max(0, Math.floor(input.coffeeQty)) + Math.max(0, Math.floor(input.chocoQty));

  if (name.length < 2) {
    errors.customerName = 'Sila masukkan nama penuh anda (minimum 2 aksara).';
  }
  if (!/^[0-9]{9,15}$/.test(phoneDigits)) {
    errors.phone = 'Sila masukkan nombor telefon Malaysia yang sah (contoh: 0123456789).';
  }
  if (address.length < 5) {
    errors.address = 'Sila masukkan alamat penghantaran yang lengkap.';
  }
  if (state.length < 2) {
    errors.state = 'Sila pilih negeri penghantaran.';
  }
  if (!/^[0-9]{5}$/.test(postcode)) {
    errors.postcode = 'Poskod mestilah 5 digit nombor (contoh: 40150).';
  }
  if (totalBoxes < 1) {
    errors.quantity = 'Sila pilih sekurang-kurangnya 1 kotak Coffee atau Choco.';
  } else if (totalBoxes > 50) {
    errors.quantity = 'Had maksimum borang dalam talian ialah 50 kotak. Sila hubungi admin.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildWhatsAppOrderMessage(
  input: OrderFormInput,
  pricing: OrderPricingResult,
  orderCode?: string
): string {
  const priceDisplay = pricing.requiresAdminQuote
    ? 'Perlu pengesahan harga daripada Admin (4 kotak ke atas)'
    : `RM${pricing.totalPrice ?? 0}`;

  const lines = [
    'ASSALAMUALAIKUM, SAYA NAK ORDER INCH-CUT.',
    ...(orderCode ? [`No. Rujukan: ${orderCode}`] : []),
    '',
    `Nama: ${input.customerName.trim()}`,
    `No Telefon: ${input.phone.trim()}`,
    `Alamat: ${input.address.trim()}`,
    `Negeri: ${input.state.trim()}`,
    `Poskod: ${input.postcode.trim()}`,
    '',
    `Pilihan Perisa: ${pricing.flavourSummary}`,
    `Kuantiti Coffee: ${pricing.coffeeQty}`,
    `Kuantiti Choco: ${pricing.chocoQty}`,
    `Jumlah Kotak: ${pricing.totalBoxes}`,
    '',
    `Pakej: ${pricing.packageName}`,
    `Jumlah Harga: ${priceDisplay}`,
    '',
    `Kaedah Penghantaran: ${input.deliveryMethod}`,
    ...(input.paymentMethod ? [`Kaedah Pembayaran: ${input.paymentMethod}`] : []),
    ...(input.paymentReference?.trim()
      ? [`Rujukan Bayaran: ${input.paymentReference.trim()}`]
      : []),
  ];

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(
  input: OrderFormInput,
  pricing: OrderPricingResult,
  orderCode?: string
): string {
  const message = buildWhatsAppOrderMessage(input, pricing, orderCode);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function generateOrderCode(): string {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `IC-${y}${m}${d}-${rand}`;
}
