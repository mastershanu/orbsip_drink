import { useMemo, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  ChevronDown,
  Copy,
  Mail,
  Minus,
  Phone,
  Plus,
  Send,
  X,
} from 'lucide-react';
import { COMPANY_INFO, PACK_OPTIONS, PRODUCTS, type JuiceProduct } from '../data/products';
import { lookupPreBook, postPreBook } from '../lib/api';
import type { CartItem, PageRoute, PreBookResponse, PreBookingRecord } from '../types';

interface PreBookPageProps {
  cart: CartItem[];
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onAddItem: (productId: string, packId: string, quantity: number) => void;
  onClearCart: () => void;
  onNavigate: (page: PageRoute) => void;
}

const TIME_SLOTS = [
  'Morning (9:00 AM – 12:00 PM)',
  'Afternoon (12:00 PM – 4:00 PM)',
  'Evening (4:00 PM – 7:30 PM)',
];

// Match Screenshot 3 friendly flavor order
const FLAVOR_LIST: JuiceProduct[] = [
  PRODUCTS[7], // Tender Coconut Pop
  PRODUCTS[0], // Apple Juice
  PRODUCTS[1], // Guava Juice
  PRODUCTS[2], // Orange Juice
  PRODUCTS[4], // Coconut Juice
  PRODUCTS[5], // Mango Juice
  PRODUCTS[3], // Watermelon Juice
  PRODUCTS[6], // Strawberry Juice
];

function getTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function PreBookPage({
  cart,
  onUpdateQty,
  onRemoveItem,
  onAddItem,
  onClearCart,
}: PreBookPageProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [fulfillmentType, setFulfillmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [preferredDate, setPreferredDate] = useState(getTomorrowIso());
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<PreBookResponse | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const [lookupRef, setLookupRef] = useState('');
  const [lookupEmail, setLookupEmail] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<PreBookingRecord | null>(null);

  // Compute total cans per product (summing any packs that may exist in cart)
  const cansByProduct = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of cart) {
      const pack = PACK_OPTIONS.find((p) => p.id === item.packId);
      const cans = (pack ? pack.cans : 1) * item.quantity;
      map.set(item.productId, (map.get(item.productId) ?? 0) + cans);
    }
    return map;
  }, [cart]);

  const summaryRows = useMemo(() => {
    return FLAVOR_LIST.map((product) => ({
      product,
      cans: cansByProduct.get(product.id) ?? 0,
    })).filter((row) => row.cans > 0);
  }, [cansByProduct]);

  const totalCans = summaryRows.reduce((acc, row) => acc + row.cans, 0);

  const handleAdjustFlavor = (productId: string, delta: number) => {
    const singleKey = `${productId}__single`;
    const singleEntry = cart.find((item) => item.key === singleKey);

    if (delta > 0) {
      if (singleEntry) {
        onUpdateQty(singleKey, 1);
      } else {
        onAddItem(productId, 'single', 1);
      }
      return;
    }

    // Decrement single entry first, or collapse any pack entry down by 1 can
    if (singleEntry) {
      onUpdateQty(singleKey, -1);
      return;
    }

    const otherEntry = cart.find((item) => item.productId === productId);
    if (otherEntry) {
      const pack = PACK_OPTIONS.find((p) => p.id === otherEntry.packId);
      const currentCans = (pack ? pack.cans : 1) * otherEntry.quantity;
      onRemoveItem(otherEntry.key);
      if (currentCans - 1 > 0) {
        onAddItem(productId, 'single', currentCans - 1);
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (summaryRows.length === 0) {
      setFormError('Please pick at least one flavor using the + button.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await postPreBook({
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        fulfillmentType,
        deliveryAddress: fulfillmentType === 'delivery' ? deliveryAddress.trim() : '',
        preferredDate,
        preferredSlot,
        notes: notes.trim(),
        items: summaryRows.map((row) => ({
          productId: row.product.id,
          packId: 'single',
          quantity: row.cans,
        })),
      });
      setConfirmation(response);
      onClearCart();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to send booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySummary = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      setCopiedSummary(false);
    }
  };

  const handleLookup = async (e: FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setLookupResult(null);
    setLookupLoading(true);
    try {
      const record = await lookupPreBook(lookupRef, lookupEmail);
      setLookupResult(record);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Booking not found.');
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 lg:py-14 animate-soft-rise">
      {/* Header matching Screenshot 3 */}
      <div className="max-w-2xl mb-9">
        <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.025em] text-[#0F2920]">
          Pre-Book Your OrbSip Order
        </h1>
        <p className="text-sm sm:text-base text-[#436154] mt-3 leading-relaxed">
          Select your favorite chilled cans and submit your booking — order details are formatted for direct dispatch to{' '}
          <a
            href={`mailto:${COMPANY_INFO.email}`}
            className="text-[#064E83] font-semibold hover:underline"
          >
            {COMPANY_INFO.email}
          </a>
          .
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* LEFT: Steps 1 & 2 */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Visual Flavors & Quantity Steppers */}
          <section className="bg-white rounded-3xl border border-[#DCE7E0] p-6 sm:p-7 shadow-[0_6px_24px_rgba(15,41,32,0.03)]">
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 className="text-lg sm:text-xl font-bold text-[#0F2920]">
                1. Choose Flavors &amp; Quantities
              </h2>
              {totalCans > 0 && (
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-xs font-semibold text-[#526E62] hover:text-[#064E83] underline underline-offset-2 cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {FLAVOR_LIST.map((product) => {
                const qty = cansByProduct.get(product.id) ?? 0;
                const active = qty > 0;
                return (
                  <div
                    key={product.id}
                    className={`flex items-center gap-3 p-3 rounded-2xl border transition-all duration-200 ${
                      active
                        ? 'border-[#064E83]/40 bg-[#F3F8FC] shadow-sm'
                        : 'border-[#E3ECE6] bg-[#FAFDFB] hover:border-[#C7D9CE]'
                    }`}
                  >
                    <div
                      className="w-12 sm:w-14 aspect-[3/4] rounded-xl overflow-hidden border border-[#0F2920]/6 shrink-0"
                      style={{ backgroundColor: product.theme.softBg }}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="block w-full h-full object-cover object-center"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#0F2920] leading-tight line-clamp-1">
                        {product.name}
                      </p>
                      <p className="text-xs font-mono text-[#526E62] mt-0.5 tabular-nums">
                        {product.volumeMl} ml
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleAdjustFlavor(product.id, -1)}
                        disabled={qty === 0}
                        aria-label={`Remove one ${product.name}`}
                        className="w-8 h-8 rounded-full border border-[#D3E0D8] bg-white flex items-center justify-center text-[#0F2920] hover:bg-[#ECF5EF] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span
                        key={qty}
                        className="w-9 h-8 rounded-lg border border-[#D3E0D8] bg-white flex items-center justify-center text-sm font-bold text-[#0F2920] tabular-nums animate-qty-pop"
                      >
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAdjustFlavor(product.id, 1)}
                        aria-label={`Add one ${product.name}`}
                        className="w-8 h-8 rounded-full border border-[#064E83]/25 bg-white flex items-center justify-center text-[#064E83] hover:bg-[#064E83] hover:text-white transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Step 2: Customer & Delivery Details */}
          <section className="bg-white rounded-3xl border border-[#DCE7E0] p-6 sm:p-7 shadow-[0_6px_24px_rgba(15,41,32,0.03)] space-y-4">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F2920]">
              2. Customer &amp; Delivery Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pb-name" className="block text-xs font-semibold text-[#0F2920] mb-1.5">
                  Full Name *
                </label>
                <input
                  id="pb-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Karthik Subramanian"
                  className="w-full px-4 py-2.5 text-sm bg-white border border-[#D3E0D8] rounded-xl text-[#0F2920] placeholder:text-[#7E968A] focus:outline-none focus:ring-2 focus:ring-[#064E83]"
                />
              </div>

              <div>
                <label htmlFor="pb-phone" className="block text-xs font-semibold text-[#0F2920] mb-1.5">
                  Phone Number *
                </label>
                <div className="relative">
                  <Phone
                    className="w-4 h-4 text-[#526E62] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="pb-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+91 98400 12345"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#D3E0D8] rounded-xl text-[#0F2920] placeholder:text-[#7E968A] focus:outline-none focus:ring-2 focus:ring-[#064E83]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="pb-email" className="block text-xs font-semibold text-[#0F2920] mb-1.5">
                Your Email *
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#526E62] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="pb-email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#D3E0D8] rounded-xl text-[#0F2920] placeholder:text-[#7E968A] focus:outline-none focus:ring-2 focus:ring-[#064E83]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setFulfillmentType('delivery')}
                className={`py-2.5 px-4 text-sm font-semibold rounded-xl border transition-all cursor-pointer ${
                  fulfillmentType === 'delivery'
                    ? 'border-[#064E83] bg-[#F3F8FC] text-[#064E83]'
                    : 'border-[#D3E0D8] text-[#2D4B3F] hover:bg-[#FAFDFB]'
                }`}
              >
                Home Delivery
              </button>
              <button
                type="button"
                onClick={() => setFulfillmentType('pickup')}
                className={`py-2.5 px-4 text-sm font-semibold rounded-xl border transition-all cursor-pointer ${
                  fulfillmentType === 'pickup'
                    ? 'border-[#064E83] bg-[#F3F8FC] text-[#064E83]'
                    : 'border-[#D3E0D8] text-[#2D4B3F] hover:bg-[#FAFDFB]'
                }`}
              >
                Hub Pickup
              </button>
            </div>

            {fulfillmentType === 'delivery' ? (
              <div>
                <label htmlFor="pb-address" className="block text-xs font-semibold text-[#0F2920] mb-1.5">
                  Delivery Address *
                </label>
                <textarea
                  id="pb-address"
                  required
                  rows={3}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Flat / Street, Mogappair West, Chennai 600037"
                  className="w-full px-4 py-2.5 text-sm bg-white border border-[#D3E0D8] rounded-xl text-[#0F2920] placeholder:text-[#7E968A] focus:outline-none focus:ring-2 focus:ring-[#064E83]"
                />
              </div>
            ) : (
              <div className="rounded-xl bg-[#F2F7F4] border border-[#DCE7E0] px-4 py-3 text-sm text-[#436154]">
                Pickup Hub: <span className="font-semibold text-[#0F2920]">{COMPANY_INFO.fullAddress}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pb-date" className="block text-xs font-semibold text-[#0F2920] mb-1.5">
                  Preferred Date *
                </label>
                <input
                  id="pb-date"
                  type="date"
                  required
                  min={new Date().toISOString().slice(0, 10)}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm bg-white border border-[#D3E0D8] rounded-xl text-[#0F2920] focus:outline-none focus:ring-2 focus:ring-[#064E83]"
                />
              </div>
              <div>
                <label htmlFor="pb-slot" className="block text-xs font-semibold text-[#0F2920] mb-1.5">
                  Time Slot *
                </label>
                <select
                  id="pb-slot"
                  value={preferredSlot}
                  onChange={(e) => setPreferredSlot(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm bg-white border border-[#D3E0D8] rounded-xl text-[#0F2920] focus:outline-none focus:ring-2 focus:ring-[#064E83]"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="pb-notes" className="block text-xs font-semibold text-[#0F2920] mb-1.5">
                Delivery Notes <span className="font-normal text-[#526E62]">(Optional)</span>
              </label>
              <input
                id="pb-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Preferred delivery slot or office landmark"
                className="w-full px-4 py-2.5 text-sm bg-white border border-[#D3E0D8] rounded-xl text-[#0F2920] placeholder:text-[#7E968A] focus:outline-none focus:ring-2 focus:ring-[#064E83]"
              />
            </div>
          </section>
        </div>

        {/* RIGHT: Sticky Order Summary matching Screenshots 3 & 4 */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          <div className="bg-white rounded-3xl border border-[#DCE7E0] p-6 sm:p-7 shadow-[0_10px_32px_rgba(15,41,32,0.06)] space-y-5">
            <h2 className="text-xl font-bold text-[#0F2920]">Order Summary</h2>

            {summaryRows.length === 0 ? (
              <p className="py-6 text-sm text-[#526E62] border-y border-[#E3ECE6] text-center">
                No flavors selected yet. Tap <span className="font-semibold text-[#064E83]">+</span> to add cans.
              </p>
            ) : (
              <div className="divide-y divide-[#E3ECE6] border-y border-[#E3ECE6]">
                {summaryRows.map((row) => (
                  <div
                    key={row.product.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-sm animate-soft-rise"
                  >
                    <span className="font-medium text-[#0F2920]">{row.product.name}</span>
                    <span className="font-mono font-semibold text-[#064E83] tabular-nums">
                      x {row.cans}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-baseline justify-between">
              <span className="text-base font-semibold text-[#0F2920]">Total Cans</span>
              <span
                key={totalCans}
                className="text-2xl font-bold text-[#064E83] tabular-nums animate-qty-pop"
              >
                {totalCans} {totalCans === 1 ? 'Can' : 'Cans'}
              </span>
            </div>

            <div className="rounded-2xl bg-[#F3F8FC] border border-[#DCE7E0] p-4 flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#064E83] shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed text-[#436154]">
                <p className="font-semibold text-[#0F2920] text-sm">Direct Company Dispatch</p>
                <p className="mt-0.5">
                  Order details are formatted and sent to{' '}
                  <span className="font-semibold text-[#064E83]">{COMPANY_INFO.email}</span>.
                </p>
              </div>
            </div>

            {formError && (
              <p className="text-sm text-[#B42318] bg-[#FEF3F2] rounded-xl px-4 py-2.5">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || totalCans === 0}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 text-sm font-semibold text-white bg-[#064E83] hover:bg-[#053D67] active:scale-[0.98] rounded-full transition-all shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Sending Order...' : 'Send Pre-Booking Order'}
            </button>
          </div>

          {/* Collapsible booking lookup */}
          <details className="group bg-white rounded-2xl border border-[#DCE7E0] px-5 py-4">
            <summary className="list-none flex items-center justify-between text-sm font-semibold text-[#2D4B3F] cursor-pointer">
              <span>Find an existing booking</span>
              <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
            </summary>
            <div className="mt-4 space-y-2.5">
              <input
                type="text"
                value={lookupRef}
                onChange={(e) => setLookupRef(e.target.value)}
                placeholder="Reference ID (e.g. ORB-A1B2C3)"
                className="w-full px-3.5 py-2 text-sm bg-[#FAFDFB] border border-[#D3E0D8] rounded-xl text-[#0F2920] focus:outline-none focus:ring-2 focus:ring-[#064E83]"
              />
              <input
                type="email"
                value={lookupEmail}
                onChange={(e) => setLookupEmail(e.target.value)}
                placeholder="Email address"
                className="w-full px-3.5 py-2 text-sm bg-[#FAFDFB] border border-[#D3E0D8] rounded-xl text-[#0F2920] focus:outline-none focus:ring-2 focus:ring-[#064E83]"
              />
              <button
                type="button"
                onClick={handleLookup}
                disabled={lookupLoading}
                className="w-full py-2 text-sm font-semibold text-[#0F2920] bg-[#ECF5EF] hover:bg-[#DCECE1] rounded-full transition-colors cursor-pointer disabled:opacity-60"
              >
                {lookupLoading ? 'Searching...' : 'Search Booking'}
              </button>
              {lookupError && <p className="text-xs text-[#B42318]">{lookupError}</p>}
              {lookupResult && (
                <div className="bg-[#F3F8FC] rounded-xl p-3 text-xs space-y-0.5">
                  <p className="font-semibold text-[#0F2920]">
                    {lookupResult.referenceId} · {lookupResult.totalCans} cans
                  </p>
                  <p className="text-[#526E62]">
                    {lookupResult.preferredDate} · {lookupResult.preferredSlot}
                  </p>
                </div>
              )}
            </div>
          </details>
        </aside>
      </form>

      {/* Animated Confirmation Popup Modal */}
      {confirmation && createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0F2920]/50 backdrop-blur-sm animate-popup-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-confirm-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmation(null);
          }}
        >
          <div className="relative bg-white rounded-3xl shadow-2xl border border-[#DCE7E0] max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 animate-popup-in">
            <button
              type="button"
              onClick={() => setConfirmation(null)}
              aria-label="Close confirmation popup"
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#F2F7F4] hover:bg-[#E3ECE6] flex items-center justify-center text-[#0F2920] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-start gap-3.5 pr-8">
              <div className="w-11 h-11 rounded-2xl bg-[#ECF5EF] text-[#397A0A] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h2 id="booking-confirm-title" className="text-xl sm:text-2xl font-bold text-[#0F2920]">
                  Booking {confirmation.booking.referenceId} Saved!
                </h2>
                <p className="text-xs sm:text-sm text-[#436154] mt-1 leading-relaxed">
                  {confirmation.booking.emailMessage}
                </p>
              </div>
            </div>

            <div className="border-y border-[#E3ECE6] py-4 divide-y divide-[#E3ECE6]">
              {confirmation.booking.items.map((item, idx) => (
                <div
                  key={`${item.productId}-${idx}`}
                  className="py-2 flex items-center justify-between text-sm"
                >
                  <span className="font-medium text-[#0F2920]">{item.productName}</span>
                  <span className="font-mono font-semibold text-[#064E83] tabular-nums">
                    × {item.cansPerPack * item.quantity}
                  </span>
                </div>
              ))}
              <div className="pt-3 flex items-center justify-between text-base font-bold text-[#0F2920]">
                <span>Total Cans</span>
                <span className="text-[#064E83] tabular-nums">
                  {confirmation.booking.totalCans} Cans
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <a
                href={confirmation.mailtoUrl}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#064E83] hover:bg-[#053D67] rounded-full transition-colors"
              >
                <Mail className="w-4 h-4" />
                Send Email to {confirmation.companyEmail}
              </a>
              <button
                type="button"
                onClick={() => handleCopySummary(confirmation.summaryText)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#0F2920] bg-[#ECF5EF] hover:bg-[#DCECE1] rounded-full transition-colors cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                {copiedSummary ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
