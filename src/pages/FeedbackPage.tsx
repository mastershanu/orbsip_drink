import { useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, Star } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { postFeedback } from '../lib/api';
import type { FeedbackEntry, PageRoute } from '../types';

interface FeedbackPageProps {
  feedback: FeedbackEntry[];
  loading: boolean;
  onFeedbackCreated: (entry: FeedbackEntry) => void;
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

export function FeedbackPage({
  feedback,
  loading,
  onFeedbackCreated,
}: FeedbackPageProps) {
  const [customerName, setCustomerName] = useState('');
  const [productId, setProductId] = useState(PRODUCTS[7].id);
  const [rating, setRating] = useState(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [filterProduct, setFilterProduct] = useState('all');

  const avgRating = useMemo(() => {
    if (feedback.length === 0) return null;
    const sum = feedback.reduce((acc, f) => acc + f.rating, 0);
    return (sum / feedback.length).toFixed(1);
  }, [feedback]);

  const filteredFeedback = useMemo(() => {
    if (filterProduct === 'all') return feedback;
    return feedback.filter((entry) => entry.productId === filterProduct);
  }, [feedback, filterProduct]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmittedSuccess(false);
    setSubmitting(true);
    try {
      const created = await postFeedback({
        customerName: customerName.trim(),
        productId,
        rating,
        title: title.trim(),
        comment: comment.trim(),
      });
      onFeedbackCreated(created);
      setCustomerName('');
      setTitle('');
      setComment('');
      setRating(5);
      setSubmittedSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to post review.');
    } finally {
      setSubmitting(false);
    }
  };

  const displayRating = hoveredRating ?? rating;

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 lg:py-16 animate-soft-rise">
      <div className="pb-6 border-b border-[#0F2920]/8 mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#0F2920]">
          Customer Feedback
        </h1>
        <p className="text-sm sm:text-base text-[#526E62] mt-1.5">
          Share your thoughts on any OrbSip flavor.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Form */}
        <section className="lg:col-span-5">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl border border-[#0F2920]/8 p-6 sm:p-8 space-y-4"
          >
            <h2 className="text-lg font-bold text-[#0F2920]">Write a review</h2>

            {submittedSuccess && (
              <div className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-[#ECF5EF] text-sm text-[#0F2920] animate-popup-in">
                <CheckCircle2 className="w-4 h-4 text-[#397A0A] shrink-0" />
                <span>Thank you! Your review is now live.</span>
              </div>
            )}

            <div>
              <label htmlFor="fb-name" className="block text-xs font-medium text-[#2A4C3E] mb-1.5">
                Name *
              </label>
              <input
                id="fb-name"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your name"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFCFA] border border-[#0F2920]/12 rounded-xl text-[#0F2920] focus:outline-none focus:ring-2 focus:ring-[#0B6FB8]"
              />
            </div>

            <div>
              <label htmlFor="fb-product" className="block text-xs font-medium text-[#2A4C3E] mb-1.5">
                Flavor *
              </label>
              <select
                id="fb-product"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFCFA] border border-[#0F2920]/12 rounded-xl text-[#0F2920] focus:outline-none focus:ring-2 focus:ring-[#0B6FB8]"
              >
                {PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
                <option value="all-variety">Variety Pack / Overall</option>
              </select>
            </div>

            <div>
              <p className="text-xs font-medium text-[#2A4C3E] mb-1">Rating *</p>
              <div
                className="flex items-center gap-1"
                role="radiogroup"
                aria-label="Star rating"
                onMouseLeave={() => setHoveredRating(null)}
              >
                {[1, 2, 3, 4, 5].map((value) => {
                  const filled = value <= displayRating;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={rating === value}
                      aria-label={`${value} star${value > 1 ? 's' : ''}`}
                      onMouseEnter={() => setHoveredRating(value)}
                      onClick={() => setRating(value)}
                      className="p-0.5 cursor-pointer transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6FB8] rounded"
                    >
                      <Star
                        className={`w-6 h-6 transition-colors ${
                          filled
                            ? 'fill-[#D99B0A] text-[#D99B0A]'
                            : 'text-[#0F2920]/20 hover:text-[#D99B0A]/60'
                        }`}
                      />
                    </button>
                  );
                })}
                <span className="ml-2 text-xs text-[#526E62] tabular-nums">
                  {displayRating} / 5
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="fb-title" className="block text-xs font-medium text-[#2A4C3E] mb-1.5">
                Title *
              </label>
              <input
                id="fb-title"
                type="text"
                required
                minLength={3}
                maxLength={90}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Short headline"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFCFA] border border-[#0F2920]/12 rounded-xl text-[#0F2920] focus:outline-none focus:ring-2 focus:ring-[#0B6FB8]"
              />
            </div>

            <div>
              <label htmlFor="fb-comment" className="block text-xs font-medium text-[#2A4C3E] mb-1.5">
                Review *
              </label>
              <textarea
                id="fb-comment"
                required
                minLength={10}
                maxLength={700}
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="How did it taste?"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFCFA] border border-[#0F2920]/12 rounded-xl text-[#0F2920] focus:outline-none focus:ring-2 focus:ring-[#0B6FB8]"
              />
            </div>

            {error && (
              <p className="text-sm text-[#B42318] bg-[#FEF3F2] rounded-xl px-4 py-2.5">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 text-sm font-semibold text-white bg-[#064E83] hover:bg-[#053D67] active:scale-[0.98] rounded-full transition-all shadow-sm cursor-pointer disabled:opacity-55"
            >
              {submitting ? 'Posting...' : 'Post Review'}
            </button>
          </form>
        </section>

        {/* Airy hairline review stream */}
        <section className="lg:col-span-7 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-baseline gap-2.5">
              <h2 className="text-lg font-bold text-[#0F2920]">Reviews</h2>
              <span className="text-sm text-[#526E62] tabular-nums">
                {feedback.length}
                {avgRating ? ` · ${avgRating} avg` : ''}
              </span>
            </div>

            {feedback.length > 0 && (
              <select
                aria-label="Filter by flavor"
                value={filterProduct}
                onChange={(e) => setFilterProduct(e.target.value)}
                className="px-3.5 py-2 text-xs bg-white border border-[#0F2920]/12 rounded-full text-[#0F2920] focus:outline-none focus:ring-2 focus:ring-[#0B6FB8]"
              >
                <option value="all">All flavors</option>
                {PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
                <option value="all-variety">Variety Pack / Overall</option>
              </select>
            )}
          </div>

          {loading ? (
            <p className="py-10 text-sm text-[#526E62]">Loading reviews...</p>
          ) : filteredFeedback.length === 0 ? (
            <div className="py-14 border-y border-[#0F2920]/8 text-center">
              <p className="text-base font-medium text-[#0F2920]">No reviews yet</p>
              <p className="text-sm text-[#526E62] mt-1">
                Be the first to share your favorite flavor.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#0F2920]/8 border-y border-[#0F2920]/8">
              {filteredFeedback.map((entry) => (
                <article key={entry.id} className="py-6 space-y-2">
                  <div className="flex items-center justify-between gap-4">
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
    </div>
  );
}
