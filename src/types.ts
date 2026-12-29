export type PageRoute = 'home' | 'overview' | 'prebook' | 'feedback' | 'company';

export interface CartItem {
  key: string; // `${productId}__${packId}`
  productId: string;
  packId: string;
  quantity: number;
}

export interface FeedbackEntry {
  id: string;
  customerName: string;
  productId: string;
  productName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
}

export interface PreBookingItemRecord {
  productId: string;
  productName: string;
  packId: string;
  packLabel: string;
  cansPerPack: number;
  quantity: number;
  unitPackPrice?: number;
  lineTotal?: number;
}

export interface PreBookingRecord {
  referenceId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  fulfillmentType: 'delivery' | 'pickup';
  deliveryAddress: string;
  preferredDate: string;
  preferredSlot: string;
  paymentMethod?: 'cod' | 'upi' | 'bank';
  notes: string;
  items: PreBookingItemRecord[];
  totalCans: number;
  subtotal?: number;
  deliveryFee?: number;
  grandTotal?: number;
  emailStatus: 'sent' | 'pending_config' | 'failed';
  emailMessage: string;
  createdAt: string;
}

export interface PreBookResponse {
  booking: PreBookingRecord;
  companyEmail: string;
  summaryText: string;
  mailtoUrl: string;
}
