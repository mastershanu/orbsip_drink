import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Minus, Plus, X } from 'lucide-react';
import { LAB_REPORT_META, type JuiceProduct } from '../data/products';

interface FlavorDetailModalProps {
  product: JuiceProduct;
  onClose: () => void;
  onAdd: (product: JuiceProduct, quantity: number) => void;
}

export function FlavorDetailModal({ product, onClose, onAdd }: FlavorDetailModalProps) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Lock body scroll and close cleanly on Escape key
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleAdd = () => {
    setAdded(true);
    onClose();
    onAdd(product, qty);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-[#0F2920]/50 backdrop-blur-sm animate-popup-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="flavor-popup-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative bg-white rounded-3xl shadow-2xl border border-[#E3ECE6] max-w-4xl w-full max-h-[90vh] overflow-y-auto grid grid-cols-1 md:grid-cols-12 animate-popup-in">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close popup"
          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/95 hover:bg-white border border-[#0F2920]/10 shadow-sm flex items-center justify-center text-[#0F2920] transition-transform hover:scale-105 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Image */}
        <div
          className="md:col-span-5 flex items-center justify-center p-5 sm:p-6"
          style={{ backgroundColor: product.theme.softBg }}
        >
          <div className="w-full max-w-[290px] aspect-[3/4] rounded-2xl overflow-hidden shadow-sm">
            <img
              src={product.image}
              alt={`OrbSip ${product.name}`}
              referrerPolicy="no-referrer"
              className="block w-full h-full object-cover object-center"
            />
          </div>
        </div>

        {/* Right Details */}
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col gap-4 justify-center">
          <div>
            <p className="text-xs font-medium text-[#526E62]">
              {product.category} · <span className="font-mono text-[#064E83]">{product.volumeMl} ml</span>
            </p>
            <h2
              id="flavor-popup-title"
              className="text-2xl sm:text-3xl font-bold text-[#0F2920] mt-1"
            >
              {product.name}
            </h2>
            <p className="text-sm font-semibold text-[#3D8B12] mt-0.5">
              {product.pulpNote}
            </p>
            <p className="text-sm text-[#436154] leading-relaxed mt-3">
              {product.description}
            </p>
          </div>

          <div className="space-y-1.5 text-sm text-[#436154]">
            <p>
              <span className="font-semibold text-[#0F2920]">Orbs:</span>{' '}
              {product.orbProfile}
            </p>
            <p>
              <span className="font-semibold text-[#0F2920]">Taste:</span>{' '}
              {product.tastingNotes.join(' · ')}
            </p>
          </div>

          <div className="border-y border-[#E3ECE6] py-3">
            <p className="text-xs font-semibold text-[#0F2920] mb-2">
              Nutritional Levels
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-1">
              {product.nutritionFacts.map((item) => (
                <div
                  key={item.parameter}
                  className="flex items-baseline justify-between gap-2 py-1 border-b border-[#EEF3F0] last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0"
                >
                  <span className="text-xs text-[#436154] truncate">
                    {item.parameter}
                  </span>
                  <span className="text-xs font-semibold text-[#0F2920] font-mono tabular-nums whitespace-nowrap">
                    {item.result}{' '}
                    <span className="text-[10px] font-normal text-[#526E62]">
                      {item.unit}
                    </span>
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-2 space-y-0.5">
              <p className="text-[10px] text-[#526E62]">
                {LAB_REPORT_META.note}
              </p>
              <p className="text-[10px] font-mono text-[#526E62]">
                Report: {LAB_REPORT_META.reportNo}
              </p>
            </div>
          </div>

          {/* Quantity & Pre-Book CTA */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center border border-[#D3E0D8] rounded-full bg-white">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-10 h-10 flex items-center justify-center text-[#0F2920] hover:bg-[#F1F6F3] rounded-l-full cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span
                key={qty}
                className="w-9 text-center text-sm font-bold text-[#0F2920] tabular-nums animate-qty-pop"
              >
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(25, q + 1))}
                aria-label="Increase quantity"
                className="w-10 h-10 flex items-center justify-center text-[#0F2920] hover:bg-[#F1F6F3] rounded-r-full cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className={`flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white rounded-full transition-all active:scale-[0.98] cursor-pointer ${
                added ? 'bg-[#397A0A]' : 'bg-[#064E83] hover:bg-[#053D67]'
              }`}
            >
              {added ? (
                <>
                  <Check className="w-4 h-4" />
                  Added to Pre-Booking
                </>
              ) : (
                `Pre-Book ${qty} ${qty === 1 ? 'Can' : 'Cans'}`
              )}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
