export type FlavourKey = 'coffee' | 'choco';

export type DeliveryMethod = 'COD' | 'Pos / Kurier';

export type PaymentMethod =
  | 'Online Payment (FPX / Kad)'
  | 'Bank Transfer / DuitNow QR'
  | 'COD';

export type PaymentProvider = 'toyyibpay' | 'stripe' | 'manual_bank' | 'cod';

export type PaymentStatus =
  | 'Pending Payment'
  | 'Awaiting Slip Verification'
  | 'COD Pending Delivery'
  | 'Paid'
  | 'Failed'
  | 'Refunded';

export const PAYMENT_STATUSES: PaymentStatus[] = [
  'Pending Payment',
  'Awaiting Slip Verification',
  'COD Pending Delivery',
  'Paid',
  'Failed',
  'Refunded',
];

export type OrderStatus =
  | 'New Order'
  | 'Pending Confirmation'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Completed'
  | 'Cancelled';

export const ORDER_STATUSES: OrderStatus[] = [
  'New Order',
  'Pending Confirmation',
  'Confirmed',
  'Processing',
  'Shipped',
  'Completed',
  'Cancelled',
];

export interface PricingConfig {
  box1Price: number;
  box2Price: number;
  box3Price: number;
}

export interface CatalogSettings extends PricingConfig {
  coffeeTitle: string;
  coffeeSubtitle: string;
  coffeeImageUrl: string;
  chocoTitle: string;
  chocoSubtitle: string;
  chocoImageUrl: string;
  manufacturerInfo: string;
  safetyInfo: string;
  registrationInfo: string;
  certificationInfo: string;
  deliveryFeeNote: string;
  deliveryAreas: string;
  estimatedDelivery: string;
  codAvailable: boolean;
  onlineGatewayEnabled: boolean;
  bankTransferEnabled: boolean;
  bankName: string;
  bankAccountName: string;
  bankAccountNumber: string;
  duitNowNote: string;
}

export interface GatewayServerStatus {
  toyyibpayConfigured: boolean;
  stripeConfigured: boolean;
  toyyibpaySandbox: boolean;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  customerName: string;
  phone: string;
  address: string;
  state: string;
  postcode: string;
  coffeeQty: number;
  chocoQty: number;
  totalBoxes: number;
  flavourSummary: string;
  packageLabel: string;
  totalPrice: number;
  requiresAdminQuote: boolean;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  paymentProvider: PaymentProvider;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  notes?: string;
  status: OrderStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TestimonialItem {
  id: string;
  customerName: string;
  location: string;
  flavour: 'INCH-CUT Coffee' | 'INCH-CUT Choco' | 'Kombo Coffee & Choco';
  rating: number;
  quote: string;
  channel: 'WhatsApp' | 'Pelanggan Disahkan' | 'Ruangan Placeholder';
  isPlaceholder: boolean;
  published: boolean;
  highlightTag?: string;
  whatsappTime?: string;
  whatsappReply?: string;
  createdAt?: unknown;
}
