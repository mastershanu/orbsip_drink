import { COMPANY_INFO } from '../data/products';
import { OrbSipLogoCircle, OrbSipWordmark } from './BrandMark';
import type { PageRoute } from '../types';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#F2F7F4] border-t border-[#0F2920]/8">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 flex flex-col md:flex-row md:items-start justify-between gap-8">
        <div className="space-y-2.5 max-w-sm">
          <div className="flex items-center gap-2.5">
            <OrbSipLogoCircle size="sm" />
            <OrbSipWordmark heightClass="h-6" />
          </div>
          <p className="text-xs font-semibold text-[#0F2920]">
            {COMPANY_INFO.legalName}
          </p>
          <p className="text-sm text-[#526E62]">
            {COMPANY_INFO.fullAddress}
          </p>
        </div>

        <nav className="flex flex-wrap gap-x-7 gap-y-2 text-sm text-[#526E62]" aria-label="Footer navigation">
          <button type="button" onClick={() => onNavigate('home')} className="hover:text-[#0F2920] cursor-pointer">
            Home
          </button>
          <button type="button" onClick={() => onNavigate('overview')} className="hover:text-[#0F2920] cursor-pointer">
            Juices
          </button>
          <button type="button" onClick={() => onNavigate('prebook')} className="hover:text-[#0F2920] cursor-pointer">
            Pre-Book
          </button>
          <button type="button" onClick={() => onNavigate('feedback')} className="hover:text-[#0F2920] cursor-pointer">
            Feedback
          </button>
          <button type="button" onClick={() => onNavigate('company')} className="hover:text-[#0F2920] cursor-pointer">
            Contact
          </button>
        </nav>

        <div className="space-y-1.5 text-sm text-[#526E62] md:text-right">
          <p>
            <a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-[#0B6FB8]">
              {COMPANY_INFO.email}
            </a>
          </p>
          <p className="tabular-nums">
            <a href={`tel:${COMPANY_INFO.phoneHref}`} className="hover:text-[#0B6FB8]">
              {COMPANY_INFO.phoneDisplay}
            </a>
          </p>
          <p>
            <a
              href={COMPANY_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#0B6FB8]"
            >
              @{COMPANY_INFO.instagramHandle}
            </a>
          </p>
        </div>
      </div>

      <div className="border-t border-[#0F2920]/7">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-4 text-xs text-[#526E62] flex flex-wrap items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} {COMPANY_INFO.legalName}</span>
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#064E83] transition-colors"
          >
            Sitemap
          </a>
        </div>
      </div>
    </footer>
  );
}
