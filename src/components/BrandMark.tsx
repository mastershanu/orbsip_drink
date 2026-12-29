import { useEffect, useState } from 'react';
import { BRAND_ASSETS, COMPANY_INFO } from '../data/products';

interface OrbSipLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<OrbSipLogoProps['size']>, string> = {
  sm: 'h-9 w-9',
  md: 'h-12 w-12',
  lg: 'h-20 w-20',
  xl: 'h-28 w-28',
};

// Module-level cache so white-margin trimming runs once per session
let cachedTrimmedWordmarkUrl: string | null = null;
let wordmarkTrimPromise: Promise<string | null> | null = null;

function trimWordmarkWhitespace(src: string): Promise<string | null> {
  if (cachedTrimmedWordmarkUrl) return Promise.resolve(cachedTrimmedWordmarkUrl);
  if (wordmarkTrimPromise) return wordmarkTrimPromise;

  wordmarkTrimPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) {
          resolve(null);
          return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const { data } = ctx.getImageData(0, 0, w, h);

        let minX = w;
        let minY = h;
        let maxX = 0;
        let maxY = 0;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            if (data[i] < 242 || data[i + 1] < 242 || data[i + 2] < 242) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        if (maxX <= minX || maxY <= minY) {
          resolve(null);
          return;
        }

        const pad = Math.round(Math.min(w, h) * 0.015);
        const cx = Math.max(0, minX - pad);
        const cy = Math.max(0, minY - pad);
        const cw = Math.min(w - cx, maxX - minX + pad * 2);
        const ch = Math.min(h - cy, maxY - minY + pad * 2);

        const out = document.createElement('canvas');
        out.width = cw;
        out.height = ch;
        const octx = out.getContext('2d');
        if (!octx) {
          resolve(null);
          return;
        }
        octx.fillStyle = '#FFFFFF';
        octx.fillRect(0, 0, cw, ch);
        octx.drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);

        cachedTrimmedWordmarkUrl = out.toDataURL('image/png');
        resolve(cachedTrimmedWordmarkUrl);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });

  return wordmarkTrimPromise;
}

/**
 * Displays the uploaded OrbSip circular droplet logo cleanly cropped
 * inside a circular viewport so the outer checkered backdrop is clipped out.
 */
export function OrbSipLogoCircle({ size = 'md', className = '' }: OrbSipLogoProps) {
  return (
    <div
      className={`relative rounded-full overflow-hidden bg-white ring-1 ring-[#0B6FB8]/20 shadow-sm shrink-0 ${SIZE_CLASSES[size]} ${className}`}
    >
      <img
        src={BRAND_ASSETS.logo}
        alt={`${COMPANY_INFO.shortBrand} droplet logo`}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover scale-[1.21]"
      />
    </div>
  );
}

interface OrbSipWordmarkProps {
  className?: string;
  heightClass?: string;
}

/**
 * Displays the newly uploaded OrbSip™ wordmark image auto-trimmed of outer
 * square whitespace so the lettering renders crisp and full-height everywhere.
 */
export function OrbSipWordmark({ className = '', heightClass = 'h-7' }: OrbSipWordmarkProps) {
  const [trimmedSrc, setTrimmedSrc] = useState<string | null>(cachedTrimmedWordmarkUrl);

  useEffect(() => {
    let mounted = true;
    trimWordmarkWhitespace(BRAND_ASSETS.wordmark).then((url) => {
      if (mounted && url) setTrimmedSrc(url);
    });
    return () => {
      mounted = false;
    };
  }, []);

  if (trimmedSrc) {
    return (
      <img
        src={trimmedSrc}
        alt={COMPANY_INFO.shortBrand}
        referrerPolicy="no-referrer"
        className={`${heightClass} w-auto object-contain blend-on-light select-none ${className}`}
      />
    );
  }

  // Instant aspect-cropped fallback before canvas trim finishes
  return (
    <div className={`${heightClass} aspect-[3.6/1] overflow-hidden flex items-center select-none ${className}`}>
      <img
        src={BRAND_ASSETS.wordmark}
        alt={COMPANY_INFO.shortBrand}
        referrerPolicy="no-referrer"
        className="w-full h-auto object-cover blend-on-light scale-[1.08]"
      />
    </div>
  );
}
