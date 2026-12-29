import { useState } from 'react';
import { Check, Copy, ExternalLink, Instagram, Mail, MapPin, Phone, Star } from 'lucide-react';
import { COMPANY_INFO } from '../data/products';
import { OrbSipLogoCircle, OrbSipWordmark } from '../components/BrandMark';
import { InteractiveMascot } from '../components/InteractiveMascot';
import type { FeedbackEntry, PageRoute } from '../types';

interface CompanyPageProps {
  feedback: FeedbackEntry[];
  onNavigate: (page: PageRoute) => void;
}

function formatReviewDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function CompanyPage({ feedback, onNavigate }: CompanyPageProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = async (field: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((curr) => (curr === field ? null : curr));
      }, 1600);
    } catch {
      setCopiedField(null);
    }
  };

  const avgRating =
    feedback.length > 0
      ? (feedback.reduce((sum, item) => sum + item.rating, 0) / feedback.length).toFixed(1)
      : null;

  return (
    <div className="animate-soft-rise">
      {/* Brand Header */}
      <section className="border-b border-[#0F2920]/7 bg-gradient-to-b from-white to-[#F4F9F6]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-3.5">
              <OrbSipLogoCircle size="lg" />
              <OrbSipWordmark heightClass="h-11 sm:h-12" />
            </div>

            <h1 className="text-2xl sm:text-4xl font-bold tracking-[-0.02em] text-[#0F2920] leading-tight [text-wrap:balance]">
              {COMPANY_INFO.legalName}
            </h1>

            <p className="text-base text-[#526E62] leading-relaxed max-w-xl">
              Fresh fruit pulp juices with edible popping orbs, crafted in Mogappair West, Chennai.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('prebook')}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#064E83] hover:bg-[#053D67] active:scale-[0.98] rounded-full transition-all shadow-sm cursor-pointer"
              >
                Pre-Book Now
              </button>
              <a
                href={COMPANY_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0F2920] bg-white hover:bg-[#F2F7F4] border border-[#0F2920]/12 rounded-full transition-colors"
              >
                <Instagram className="w-4 h-4 text-[#0B6FB8]" />
                @{COMPANY_INFO.instagramHandle}
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <InteractiveMascot
              compact
              captionOverride="Visit us in Mogappair West, Chennai."
            />
          </div>
        </div>
      </section>

      {/* Clean Contact Strip */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-14 lg:py-16">
        <div className="divide-y md:divide-y-0 md:divide-x divide-[#0F2920]/8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-y border-[#0F2920]/8">
          <div className="py-6 md:py-8 md:pr-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <MapPin className="w-5 h-5 text-[#4E9A1E]" />
              <p className="text-xs text-[#526E62]">Address</p>
              <p className="text-sm font-semibold text-[#0F2920] leading-snug">
                {COMPANY_INFO.fullAddress}
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <a
                href={COMPANY_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#0B6FB8] hover:underline"
              >
                Map
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={() => handleCopy('address', COMPANY_INFO.fullAddress)}
                className="inline-flex items-center gap-1 text-[#526E62] hover:text-[#0F2920] cursor-pointer"
              >
                {copiedField === 'address' ? <Check className="w-3.5 h-3.5 text-[#4E9A1E]" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedField === 'address' ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <div className="py-6 md:py-8 md:px-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <Mail className="w-5 h-5 text-[#0B6FB8]" />
              <p className="text-xs text-[#526E62]">Email</p>
              <a
                href={`mailto:${COMPANY_INFO.email}`}
                className="text-sm font-semibold text-[#0F2920] hover:text-[#0B6FB8] block break-all"
              >
                {COMPANY_INFO.email}
              </a>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('email', COMPANY_INFO.email)}
              className="self-start inline-flex items-center gap-1 text-xs font-medium text-[#526E62] hover:text-[#0F2920] cursor-pointer"
            >
              {copiedField === 'email' ? <Check className="w-3.5 h-3.5 text-[#4E9A1E]" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedField === 'email' ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div className="py-6 md:py-8 md:px-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <Phone className="w-5 h-5 text-[#4E9A1E]" />
              <p className="text-xs text-[#526E62]">Phone</p>
              <a
                href={`tel:${COMPANY_INFO.phoneHref}`}
                className="text-sm font-semibold text-[#0F2920] hover:text-[#0B6FB8] block tabular-nums"
              >
                {COMPANY_INFO.phoneDisplay}
              </a>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('phone', COMPANY_INFO.phoneDisplay)}
              className="self-start inline-flex items-center gap-1 text-xs font-medium text-[#526E62] hover:text-[#0F2920] cursor-pointer"
            >
              {copiedField === 'phone' ? <Check className="w-3.5 h-3.5 text-[#4E9A1E]" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedField === 'phone' ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div className="py-6 md:py-8 md:pl-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <Instagram className="w-5 h-5 text-[#0B6FB8]" />
              <p className="text-xs text-[#526E62]">Instagram</p>
              <a
                href={COMPANY_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-[#0F2920] hover:text-[#0B6FB8] block"
              >
                @{COMPANY_INFO.instagramHandle}
              </a>
            </div>
            <a
              href={COMPANY_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="self-start inline-flex items-center gap-1 text-xs font-medium text-[#0B6FB8] hover:underline"
            >
              Follow
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </section>

      {/* Live Customer Feedback on the last page */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-20">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-[#0F2920]">Customer Feedback</h2>
            {feedback.length > 0 && (
              <p className="text-sm text-[#526E62] mt-0.5 tabular-nums">
                {feedback.length} {feedback.length === 1 ? 'review' : 'reviews'} · {avgRating} avg
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('feedback')}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#397A0A] hover:bg-[#2F6608] active:scale-[0.98] rounded-full transition-all shadow-sm cursor-pointer"
          >
            Write a Review
          </button>
        </div>

        {feedback.length === 0 ? (
          <div className="py-12 border-y border-[#0F2920]/8 text-center">
            <p className="text-sm text-[#526E62]">
              No reviews yet. Reviews posted on the Feedback page appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8 border-t border-[#0F2920]/8 pt-8">
            {feedback.map((entry) => (
              <article key={entry.id} className="space-y-2 pb-6 border-b border-[#0F2920]/7">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5" aria-label={`${entry.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          star <= entry.rating
                            ? 'fill-[#D99B0A] text-[#D99B0A]'
                            : 'text-[#0F2920]/15'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-[#526E62] tabular-nums">
                    {formatReviewDate(entry.createdAt)}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-[#0F2920]">{entry.title}</h3>
                <p className="text-sm text-[#395549] leading-relaxed">{entry.comment}</p>
                <p className="text-xs text-[#526E62] pt-1">
                  <span className="font-medium text-[#0F2920]">{entry.customerName}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{entry.productName}</span>
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
