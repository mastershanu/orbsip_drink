import { COMPANY_INFO, PACK_OPTIONS, PRODUCTS } from '../data/products';
import type { FeedbackEntry, PreBookResponse, PreBookingItemRecord, PreBookingRecord } from '../types';

export interface SubmitPreBookPayload {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  fulfillmentType: 'delivery' | 'pickup';
  deliveryAddress: string;
  preferredDate: string;
  preferredSlot: string;
  paymentMethod?: 'cod' | 'upi' | 'bank';
  notes: string;
  items: { productId: string; packId: string; quantity: number }[];
}

export interface SubmitFeedbackPayload {
  customerName: string;
  productId: string;
  rating: number;
  title: string;
  comment: string;
}

const LOCAL_FEEDBACK_KEY = 'orbsip_feedback_v1';
const LOCAL_BOOKINGS_KEY = 'orbsip_prebookings_v1';

function isJsonResponse(response: Response): boolean {
  const ct = response.headers.get('content-type') || '';
  return ct.includes('application/json');
}

function shouldUseStaticFallback(response: Response): boolean {
  return response.status === 404 || response.status === 405 || !isJsonResponse(response);
}

function readLocalList<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeLocalList<T>(key: string, items: T[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

function buildOrderSummaryText(booking: PreBookingRecord): string {
  const lines = [
    `New OrbSip Pre-Booking Request`,
    `Reference ID: ${booking.referenceId}`,
    `Date Submitted: ${booking.createdAt}`,
    ``,
    `Customer Details`,
    `Name: ${booking.customerName}`,
    `Email: ${booking.customerEmail}`,
    `Phone: ${booking.customerPhone}`,
    `Fulfillment: ${booking.fulfillmentType === 'delivery' ? 'Home Delivery' : 'Hub Pickup (Mogappair West)'}`,
    booking.fulfillmentType === 'delivery'
      ? `Delivery Address: ${booking.deliveryAddress}`
      : `Pickup Hub: ${COMPANY_INFO.fullAddress}`,
    `Preferred Date: ${booking.preferredDate}`,
    `Preferred Time Slot: ${booking.preferredSlot}`,
  ];
  if (booking.notes) {
    lines.push(`Notes: ${booking.notes}`);
  }
  lines.push(
    ``,
    `Requested Flavors (${booking.totalCans} ${booking.totalCans === 1 ? 'can' : 'cans'} total)`,
    ...booking.items.map(
      (item) =>
        `- ${item.productName} | ${item.packLabel} x ${item.quantity} (${item.cansPerPack * item.quantity} cans)`
    ),
    ``,
    `Total Cans: ${booking.totalCans}`
  );
  return lines.join('\n');
}

export async function fetchFeedback(): Promise<FeedbackEntry[]> {
  try {
    const response = await fetch('/api/feedback');
    if (shouldUseStaticFallback(response)) {
      return readLocalList<FeedbackEntry>(LOCAL_FEEDBACK_KEY);
    }
    if (!response.ok) {
      throw new Error('Could not load customer feedback right now.');
    }
    const data = (await response.json()) as { feedback: FeedbackEntry[] };
    return Array.isArray(data.feedback) ? data.feedback : [];
  } catch (err) {
    if (err instanceof TypeError) {
      return readLocalList<FeedbackEntry>(LOCAL_FEEDBACK_KEY);
    }
    throw err;
  }
}

export async function postFeedback(payload: SubmitFeedbackPayload): Promise<FeedbackEntry> {
  try {
    const response = await fetch('/api/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!shouldUseStaticFallback(response)) {
      const data = (await response.json()) as { feedback?: FeedbackEntry; error?: string };
      if (!response.ok || !data.feedback) {
        throw new Error(data.error || 'Could not publish feedback.');
      }
      return data.feedback;
    }
  } catch (err) {
    if (!(err instanceof TypeError)) throw err;
  }

  const productName =
    payload.productId === 'all-variety'
      ? 'Variety Pack / Overall'
      : PRODUCTS.find((p) => p.id === payload.productId)?.name || '';
  if (!productName) {
    throw new Error('Selected flavor was not found.');
  }
  const entry: FeedbackEntry = {
    id: `fb-${Date.now().toString(36)}`,
    customerName: payload.customerName.trim(),
    productId: payload.productId,
    productName,
    rating: payload.rating,
    title: payload.title.trim(),
    comment: payload.comment.trim(),
    createdAt: new Date().toISOString(),
  };
  const existing = readLocalList<FeedbackEntry>(LOCAL_FEEDBACK_KEY);
  writeLocalList(LOCAL_FEEDBACK_KEY, [entry, ...existing].slice(0, 250));
  return entry;
}

export async function postPreBook(payload: SubmitPreBookPayload): Promise<PreBookResponse> {
  try {
    const response = await fetch('/api/prebook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!shouldUseStaticFallback(response)) {
      const data = (await response.json()) as Partial<PreBookResponse> & { error?: string };
      if (!response.ok || !data.booking || !data.mailtoUrl || !data.summaryText || !data.companyEmail) {
        throw new Error(data.error || 'Could not complete your pre-booking.');
      }
      return data as PreBookResponse;
    }
  } catch (err) {
    if (!(err instanceof TypeError)) throw err;
  }

  if (payload.fulfillmentType === 'delivery' && payload.deliveryAddress.trim().length < 8) {
    throw new Error('Please provide your full delivery address in Chennai.');
  }

  const computedItems: PreBookingItemRecord[] = [];
  let totalCans = 0;

  for (const rawItem of payload.items) {
    const product = PRODUCTS.find((p) => p.id === rawItem.productId);
    const pack = PACK_OPTIONS.find((p) => p.id === rawItem.packId);
    if (!product || !pack) {
      throw new Error('One or more selected products or packs are invalid.');
    }
    totalCans += pack.cans * rawItem.quantity;
    computedItems.push({
      productId: rawItem.productId,
      productName: product.name,
      packId: rawItem.packId,
      packLabel: pack.label,
      cansPerPack: pack.cans,
      quantity: rawItem.quantity,
    });
  }

  const bytes = new Uint8Array(3);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
  const referenceId = `ORB-${hex}`;

  const booking: PreBookingRecord = {
    referenceId,
    customerName: payload.customerName.trim(),
    customerEmail: payload.customerEmail.trim(),
    customerPhone: payload.customerPhone.trim(),
    fulfillmentType: payload.fulfillmentType,
    deliveryAddress: payload.fulfillmentType === 'delivery' ? payload.deliveryAddress.trim() : '',
    preferredDate: payload.preferredDate,
    preferredSlot: payload.preferredSlot,
    notes: payload.notes.trim(),
    items: computedItems,
    totalCans,
    emailStatus: 'pending_config',
    emailMessage: `Saved with reference ${referenceId}. Click "Email Order to ${COMPANY_INFO.email}" below to dispatch directly from your mail app.`,
    createdAt: new Date().toISOString(),
  };

  const existing = readLocalList<PreBookingRecord>(LOCAL_BOOKINGS_KEY);
  writeLocalList(LOCAL_BOOKINGS_KEY, [booking, ...existing].slice(0, 100));

  const summaryText = buildOrderSummaryText(booking);
  const mailtoSubject = encodeURIComponent(
    `OrbSip Pre-Booking ${booking.referenceId} - ${booking.customerName}`
  );
  const mailtoBody = encodeURIComponent(summaryText);
  const mailtoUrl = `mailto:${COMPANY_INFO.email}?subject=${mailtoSubject}&body=${mailtoBody}`;

  return {
    booking,
    companyEmail: COMPANY_INFO.email,
    summaryText,
    mailtoUrl,
  };
}

export async function lookupPreBook(referenceId: string, email: string): Promise<PreBookingRecord> {
  const ref = referenceId.trim().toUpperCase();
  const cleanEmail = email.trim().toLowerCase();
  try {
    const params = new URLSearchParams({ email: email.trim() });
    const response = await fetch(`/api/prebook/${encodeURIComponent(ref)}?${params.toString()}`);
    if (!shouldUseStaticFallback(response)) {
      const data = (await response.json()) as { booking?: PreBookingRecord; error?: string };
      if (!response.ok || !data.booking) {
        throw new Error(data.error || 'Booking not found.');
      }
      return data.booking;
    }
  } catch (err) {
    if (!(err instanceof TypeError)) throw err;
  }

  const found = readLocalList<PreBookingRecord>(LOCAL_BOOKINGS_KEY).find(
    (b) => b.referenceId === ref && b.customerEmail.toLowerCase() === cleanEmail
  );
  if (!found) {
    throw new Error('No booking found for that reference ID and email.');
  }
  return found;
}
