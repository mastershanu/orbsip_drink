import { useEffect, useMemo, useState } from 'react';
import { Search, Star } from 'lucide-react';
import { PRODUCTS, type JuiceProduct, type ProductCategory } from '../data/products';
import { FlavorDetailModal } from '../components/FlavorDetailModal';
import type { FeedbackEntry, PageRoute } from '../types';

interface OverviewPageProps {
  feedback: FeedbackEntry[];
  onAddToCart: (productId: string, packId: string, quantity: number) => void;
  onNavigate: (page: PageRoute) => void;
  initialProduct?: JuiceProduct | null;
  onClearInitialProduct?: () => void;
}

const CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Orchard',
  'Tropical',
  'Citrus & Berry',
  'Coconut Series',
];

// Featured order puts Tender Coconut Pop first to echo Screenshot 2
const ORDERED_PRODUCTS: JuiceProduct[] = [
  PRODUCTS[7], // Tender Coconut Pop
  PRODUCTS[0], // Apple Juice
  PRODUCTS[1], // Guava Juice
  PRODUCTS[2], // Orange Juice
  PRODUCTS[3], // Watermelon Juice
  PRODUCTS[4], // Coconut Juice
  PRODUCTS[5], // Mango Juice
  PRODUCTS[6], // Strawberry Juice
];

export function OverviewPage({
  feedback,
  onAddToCart,
  onNavigate,
  initialProduct,
  onClearInitialProduct,
}: OverviewPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProduct, setActiveProduct] = useState<JuiceProduct | null>(initialProduct ?? null);

  useEffect(() => {
    if (initialProduct) {
      setActiveProduct(initialProduct);
      onClearInitialProduct?.();
    }
  }, [initialProduct, onClearInitialProduct]);

  const ratingsByProduct = useMemo(() => {
    const map = new Map<string, { sum: number; count: number }>();
    for (const entry of feedback) {
      const curr = map.get(entry.productId) ?? { sum: 0, count: 0 };
      map.set(entry.productId, { sum: curr.sum + entry.rating, count: curr.count + 1 });
    }
    return map;
  }, [feedback]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ORDERED_PRODUCTS.filter((product) => {
      const matchesCat = selectedCategory === 'All' || product.category === selectedCategory;
      const matchesQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.tagline.toLowerCase().includes(q) ||
        product.pulpNote.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 animate-soft-rise">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#0F2920]">
            Product Overview
          </h1>
          <p className="text-sm sm:text-base text-[#436154] mt-1.5">
            Explore all 8 OrbSip flavors. Tap any image for tasting details and nutrition.
          </p>
        </div>

        <div className="relative w-full md:w-64 shrink-0">
          <Search
            className="w-4 h-4 text-[#526E62] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search flavors..."
            aria-label="Search flavors"
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-[#DCE7E0] rounded-full text-[#0F2920] placeholder:text-[#526E62]/70 focus:outline-none focus:ring-2 focus:ring-[#064E83]"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-10" role="tablist" aria-label="Filter by category">
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 text-sm font-semibold rounded-full transition-all whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#064E83] text-white shadow-sm'
                  : 'bg-white text-[#2D4B3F] border border-[#DCE7E0] hover:border-[#064E83]/40'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* 3-Column Reference Card Grid matching Screenshot 2 */}
      {filteredProducts.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-3xl border border-[#DCE7E0] space-y-3">
          <p className="text-lg font-semibold text-[#0F2920]">No flavors found</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#064E83] rounded-full cursor-pointer"
          >
            Show All Flavors
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredProducts.map((product) => {
            const stat = ratingsByProduct.get(product.id);
            const avg = stat ? (stat.sum / stat.count).toFixed(1) : null;

            return (
              <article
                key={product.id}
                onClick={() => setActiveProduct(product)}
                className="group bg-white rounded-3xl border border-[#DCE7E0] p-4 shadow-[0_6px_24px_rgba(15,41,32,0.04)] hover:shadow-[0_18px_38px_rgba(15,41,32,0.10)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col cursor-pointer"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveProduct(product);
                  }}
                  aria-label={`View details for ${product.name}`}
                  className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E83]"
                  style={{ backgroundColor: product.theme.softBg }}
                >
                  <img
                    src={product.image}
                    alt={`OrbSip ${product.name}`}
                    referrerPolicy="no-referrer"
                    className="block w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </button>

                <div className="pt-5 px-1 pb-1 flex-1 flex flex-col">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="text-xl font-bold text-[#0F2920]">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveProduct(product);
                        }}
                        className="text-left hover:text-[#064E83] transition-colors cursor-pointer"
                      >
                        {product.name}
                      </button>
                    </h2>
                    <span className="text-xs font-semibold font-mono text-[#064E83] whitespace-nowrap shrink-0 tabular-nums">
                      {product.volumeMl} ml
                    </span>
                  </div>

                  <p className="text-sm font-semibold text-[#3D8B12] mt-0.5">
                    {product.pulpNote}
                  </p>

                  <p className="text-sm text-[#436154] leading-relaxed mt-2.5 flex-1">
                    {product.description}
                  </p>

                  <p className="text-xs text-[#526E62] mt-4 flex items-center gap-2">
                    <span>Chilled Can · Edible Orbs</span>
                    {avg && (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0F2920] tabular-nums ml-auto">
                        <Star className="w-3.5 h-3.5 fill-[#D99B0A] text-[#D99B0A]" />
                        {avg}
                      </span>
                    )}
                  </p>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddToCart(product.id, 'single', 1);
                    }}
                    className="mt-4 w-full py-3 text-sm font-semibold text-white bg-[#064E83] hover:bg-[#053D67] active:scale-[0.98] rounded-full transition-all shadow-sm cursor-pointer"
                  >
                    Pre-Book {product.name}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Bottom CTA Strip */}
      <div className="mt-14 bg-white rounded-3xl border border-[#DCE7E0] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-[#0F2920]">Ready to place your pre-booking?</h2>
          <p className="text-sm text-[#436154] mt-0.5">
            Adjust quantities for any flavor and send your order straight to core.orbsip@gmail.com.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('prebook')}
          className="px-6 py-3 text-sm font-semibold text-white bg-[#397A0A] hover:bg-[#2F6608] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Go to Pre-Booking
        </button>
      </div>

      {/* Animated Flavor Detail Popup */}
      {activeProduct && (
        <FlavorDetailModal
          product={activeProduct}
          onClose={() => setActiveProduct(null)}
          onAdd={(product, qty) => onAddToCart(product.id, 'single', qty)}
        />
      )}
    </div>
  );
}
