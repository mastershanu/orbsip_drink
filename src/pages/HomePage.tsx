import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PRODUCTS, type JuiceProduct } from '../data/products';
import { InteractiveOrbsCanvas } from '../components/InteractiveOrbsCanvas';
import { InteractiveMascot } from '../components/InteractiveMascot';
import { FlavorDetailModal } from '../components/FlavorDetailModal';
import type { PageRoute } from '../types';

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
  onQuickAdd: (productId: string, quantity?: number) => void;
  onOpenProduct: (product: JuiceProduct) => void;
}

export function HomePage({ onNavigate, onQuickAdd }: HomePageProps) {
  const [featuredFlavorId, setFeaturedFlavorId] = useState<string>(PRODUCTS[7].id); // Tender Coconut Pop
  const [waveBurstCount, setWaveBurstCount] = useState(0);
  const [popupProduct, setPopupProduct] = useState<JuiceProduct | null>(null);

  const featuredFlavor =
    PRODUCTS.find((p) => p.id === featuredFlavorId) ?? PRODUCTS[7];

  // Matches Screenshot 1 signature trio: Tender Coconut Pop, Guava Juice, Mango Juice
  const signatureThree = [PRODUCTS[7], PRODUCTS[1], PRODUCTS[5]];

  const handleSelectFlavor = (productId: string) => {
    setFeaturedFlavorId(productId);
    setWaveBurstCount((c) => c + 1);
  };

  const handlePreBookCard = (product: JuiceProduct) => {
    onQuickAdd(product.id, 1);
  };

  return (
    <div className="relative">
      {/* HERO — Exact interactive orbs, palm leaves & mascot animations preserved */}
      <section className="relative overflow-hidden border-b border-[#E3ECE6]">
        <div
          aria-hidden="true"
          className="absolute inset-0 transition-all duration-700 pointer-events-none"
          style={{
            background: `radial-gradient(58% 68% at 74% 46%, ${featuredFlavor.theme.orbColor} 0%, rgba(255,255,255,0) 68%), radial-gradient(52% 62% at 14% 18%, rgba(78, 154, 30, 0.11) 0%, rgba(255,255,255,0) 70%), linear-gradient(180deg, #FFFFFF 0%, #F3F9F5 100%)`,
          }}
        />

        <svg
          aria-hidden="true"
          viewBox="0 0 260 180"
          className="hidden sm:block absolute -top-2 -left-4 w-48 lg:w-64 opacity-25 text-[#4E9A1E] pointer-events-none animate-leaf-sway-left"
          fill="currentColor"
        >
          <path d="M-10,0 C45,10 105,35 160,92 C118,58 75,38 22,26 C62,48 98,78 130,122 C90,88 52,64 6,52 C42,76 72,106 96,144 C56,112 24,86 -10,74 Z" />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 260 180"
          className="hidden sm:block absolute -top-2 -right-4 w-48 lg:w-64 opacity-22 text-[#3B8220] pointer-events-none animate-leaf-sway-right"
          fill="currentColor"
        >
          <path d="M-10,0 C45,10 105,35 160,92 C118,58 75,38 22,26 C62,48 98,78 130,122 C90,88 52,64 6,52 C42,76 72,106 96,144 C56,112 24,86 -10,74 Z" />
        </svg>

        <div className="absolute inset-0 z-[1]">
          <InteractiveOrbsCanvas
            accentHex={featuredFlavor.theme.primary}
            orbCount={20}
            interactivePop
            burstTrigger={waveBurstCount}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-12 lg:py-16 pointer-events-none">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6 pointer-events-auto">
              <div className="space-y-4">
                <h1 className="text-[clamp(2.5rem,4.4vw,3.9rem)] font-bold tracking-[-0.03em] leading-[1.06] text-[#0F2920] [text-wrap:balance]">
                  Fresh juice with edible popping orbs.
                </h1>
                <p className="text-base sm:text-lg text-[#436154] leading-relaxed max-w-md">
                  Real fruit pulp in chilled cans. Crafted in Chennai.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('overview')}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#064E83] hover:bg-[#053D67] active:scale-[0.98] rounded-full transition-all shadow-sm cursor-pointer"
                >
                  Explore Flavors
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('prebook')}
                  className="inline-flex items-center px-6 py-3 text-sm font-semibold text-white bg-[#397A0A] hover:bg-[#2F6608] active:scale-[0.98] rounded-full transition-all shadow-sm cursor-pointer"
                >
                  Pre-Book Now
                </button>
              </div>

              {/* Flavor Theme Switcher */}
              <div className="pt-4 border-t border-[#0F2920]/8 space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Preview flavor">
                  {PRODUCTS.map((product) => {
                    const active = product.id === featuredFlavorId;
                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => handleSelectFlavor(product.id)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer whitespace-nowrap ${
                          active
                            ? 'text-white shadow-sm scale-[1.04]'
                            : 'text-[#2D4B3F] bg-white/75 hover:bg-white'
                        }`}
                        style={active ? { backgroundColor: product.theme.primary } : undefined}
                      >
                        {product.shortName}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setPopupProduct(featuredFlavor)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#064E83] hover:underline cursor-pointer"
                >
                  Quick view {featuredFlavor.name}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 relative pointer-events-auto flex flex-col items-center justify-center">
              <InteractiveMascot
                accentHex={featuredFlavor.theme.primary}
                accentSoft={featuredFlavor.theme.orbColor}
                activeFlavorName={featuredFlavor.name}
                onTriggerWave={() => setWaveBurstCount((c) => c + 1)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED 3-COLUMN CARDS — Matching Screenshot 1 */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14 lg:py-20">
        <div className="flex items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#0F2920]">
              Featured Flavors
            </h2>
            <p className="text-sm text-[#436154] mt-1">
              Tap any card for details or pre-book directly.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#064E83] hover:underline cursor-pointer whitespace-nowrap shrink-0"
          >
            View all 8 flavors
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {signatureThree.map((product) => (
            <article
              key={product.id}
              className="group bg-white rounded-3xl border border-[#DCE7E0] p-4 shadow-[0_6px_24px_rgba(15,41,32,0.04)] hover:shadow-[0_18px_38px_rgba(15,41,32,0.10)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
            >
              <button
                type="button"
                onClick={() => setPopupProduct(product)}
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
                <h3 className="text-xl font-bold text-[#0F2920]">
                  <button
                    type="button"
                    onClick={() => setPopupProduct(product)}
                    className="text-left hover:text-[#064E83] transition-colors cursor-pointer"
                  >
                    {product.name}
                  </button>
                </h3>
                <p className="text-sm font-semibold text-[#3D8B12] mt-0.5">
                  {product.pulpNote} + Edible Orbs
                </p>
                <p className="text-sm text-[#436154] leading-relaxed mt-2.5 flex-1">
                  {product.tagline}
                </p>

                <button
                  type="button"
                  onClick={() => handlePreBookCard(product)}
                  className="mt-5 w-full py-3 text-sm font-semibold text-white bg-[#064E83] hover:bg-[#053D67] active:scale-[0.98] rounded-full transition-all shadow-sm cursor-pointer"
                >
                  Pre-Book Flavor
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Simple 3-Column Highlights */}
      <section className="border-t border-[#E3ECE6] bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-[#0F2920]">Real fruit pulp</h3>
            <p className="text-sm text-[#436154] leading-relaxed">
              Fresh orchard, tropical, and tender coconut blends.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-[#0F2920]">Edible popping orbs</h3>
            <p className="text-sm text-[#436154] leading-relaxed">
              Soft fruit orbs floating inside every chilled can.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-[#0F2920]">Easy pre-booking</h3>
            <p className="text-sm text-[#436154] leading-relaxed">
              Pick flavors and send your order directly to our Chennai hub.
            </p>
          </div>
        </div>
      </section>

      {/* Product Detail Popup */}
      {popupProduct && (
        <FlavorDetailModal
          product={popupProduct}
          onClose={() => setPopupProduct(null)}
          onAdd={(product, qty) => onQuickAdd(product.id, qty)}
        />
      )}
    </div>
  );
}
