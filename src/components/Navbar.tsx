import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { OrbSipLogoCircle, OrbSipWordmark } from './BrandMark';
import type { PageRoute } from '../types';

interface NavbarProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  totalCartCans: number;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'overview', label: 'Overview' },
  { id: 'prebook', label: 'Pre-Booking' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'company', label: 'Company Details' },
];

export function Navbar({ activePage, onNavigate, totalCartCans }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (page: PageRoute) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E3ECE6] shadow-[0_1px_12px_rgba(15,41,32,0.03)]">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 sm:h-[68px] flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E83] rounded-full pr-1 transition-transform hover:scale-[1.02]"
          aria-label="OrbSip home"
        >
          <OrbSipLogoCircle size="sm" className="max-sm:h-8 max-sm:w-8" />
          <OrbSipWordmark heightClass="h-5 sm:h-7" />
        </button>

        {/* Center Navigation matching reference active pill */}
        <nav className="hidden lg:flex items-center gap-2" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`px-4 py-2 text-sm font-semibold rounded-full whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E83] ${
                  isActive
                    ? 'bg-[#064E83] text-white shadow-sm'
                    : 'text-[#183329] hover:text-[#064E83] hover:bg-[#F1F6F3]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Primary Green Action */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('prebook')}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#397A0A] hover:bg-[#2F6608] active:scale-[0.97] rounded-full transition-all shadow-sm whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#397A0A] focus-visible:ring-offset-2"
          >
            <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums sm:hidden">
              {totalCartCans > 0 ? `Pre-Book (${totalCartCans})` : 'Pre-Book'}
            </span>
            <span className="tabular-nums hidden sm:inline">
              {totalCartCans > 0 ? `Pre-Book Now (${totalCartCans})` : 'Pre-Book Now'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full text-[#0F2920] hover:bg-[#F1F6F3] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E83]"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-[#E3ECE6] px-4 py-3 animate-soft-rise shadow-lg max-h-[calc(100vh-4rem)] overflow-y-auto">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full py-2.5 px-4 text-left text-sm font-semibold rounded-xl transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#064E83] text-white'
                      : 'text-[#183329] hover:bg-[#F1F6F3]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
