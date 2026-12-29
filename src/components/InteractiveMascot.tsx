import { useEffect, useRef, useState } from 'react';
import { BRAND_ASSETS, COMPANY_INFO } from '../data/products';

interface InteractiveMascotProps {
  accentHex?: string;
  accentSoft?: string;
  activeFlavorName?: string;
  captionOverride?: string;
  compact?: boolean;
  onTriggerWave?: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

interface Ripple {
  life: number;
  maxLife: number;
  color: string;
}

// Module-level cache so edge flood-fill runs at most once per session
let cachedCutoutDataUrl: string | null = null;
let cutoutPromise: Promise<string | null> | null = null;

/**
 * Removes ONLY the outer white/very-light-gray background connected to the
 * image border via BFS flood-fill, keeping 100% of the mascot's white eyes,
 * teeth, gloves, and sneakers crisp and solid over any colored background.
 */
function buildMascotCutout(src: string): Promise<string | null> {
  if (cachedCutoutDataUrl) return Promise.resolve(cachedCutoutDataUrl);
  if (cutoutPromise) return cutoutPromise;

  cutoutPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxH = 760;
        const scale = img.naturalHeight > maxH ? maxH / img.naturalHeight : 1;
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(null);
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        const isNearWhite = (idx: number): boolean => {
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const min = Math.min(r, g, b);
          const max = Math.max(r, g, b);
          const sat = max - min;
          // Match only the pure outer studio white background so pale glove outlines stay intact
          return min > 243 && sat < 12;
        };

        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const pushIfBg = (x: number, y: number) => {
          if (x < 0 || x >= w || y < 0 || y >= h) return;
          const p = y * w + x;
          if (visited[p]) return;
          if (isNearWhite(p * 4)) {
            visited[p] = 1;
            queue[tail++] = p;
          }
        };

        // Seed from all 4 outer borders
        for (let x = 0; x < w; x++) {
          pushIfBg(x, 0);
          pushIfBg(x, h - 1);
        }
        for (let y = 0; y < h; y++) {
          pushIfBg(0, y);
          pushIfBg(w - 1, y);
        }

        while (head < tail) {
          const p = queue[head++];
          const px = p % w;
          const py = (p - px) / w;
          // Make matched outer background pixel transparent
          data[p * 4 + 3] = 0;

          if (px > 0) pushIfBg(px - 1, py);
          if (px < w - 1) pushIfBg(px + 1, py);
          if (py > 0) pushIfBg(px, py - 1);
          if (py < h - 1) pushIfBg(px, py + 1);
        }

        // Remove the faint soft studio drop-shadow ellipse below the sneakers (bottom 11%)
        const floorStart = Math.floor(h * 0.875);
        for (let y = floorStart; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const p = y * w + x;
            const i = p * 4;
            if (data[i + 3] === 0) continue;
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const sat = Math.max(r, g, b) - Math.min(r, g, b);
            const avg = (r + g + b) / 3;
            // Neutral soft gray shadow beneath shoes (never touches bright blue/green shoes)
            if (sat < 22 && avg > 165) {
              data[i + 3] = 0;
              visited[p] = 1;
            }
          }
        }

        // Keep both neutral hand gloves a clean, crisp bright white while preserving
        // subtle contour outlines and leaving the blue arms, green cape, and glowing orb untouched.
        const orbCx = 0.834;
        const orbCy = 0.428;
        const orbRx = 0.108;
        const orbRy = 0.058;
        for (let y = 0; y < h; y++) {
          const ny = y / h;
          const inLeftY = ny >= 0.345 && ny <= 0.565;
          const inRightY = ny >= 0.44 && ny <= 0.585;
          if (!inLeftY && !inRightY) continue;

          for (let x = 0; x < w; x++) {
            const nx = x / w;
            const isLeftGlove = inLeftY && nx <= 0.168 && !(ny < 0.395 && nx > 0.12);
            const dx = (nx - orbCx) / orbRx;
            const dy = (ny - orbCy) / orbRy;
            const insideOrbCore = dx * dx + dy * dy <= 1;
            const isRightGlove = inRightY && nx >= 0.72 && !insideOrbCore;
            if (!isLeftGlove && !isRightGlove) continue;

            const i = (y * w + x) * 4;
            if (data[i + 3] === 0) continue;

            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            const min = Math.min(r, g, b);
            const max = Math.max(r, g, b);
            const sat = max - min;

            // Keep royal blue sleeves, cyan orb rim, and green cape untouched
            if (sat < 52 && !(b - r > 32 && b > 140) && !(g - r > 22)) {
              const weight = sat <= 28 ? 1 : (52 - sat) / 24;
              const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
              // Gently lift glove face luminance to bright white while keeping dark contour creases sharp
              const lifted = lum < 0.62 ? lum * 0.92 : Math.min(1, 0.57 + ((lum - 0.62) / 0.38) * 0.43);
              const brightWhite = Math.min(255, Math.round(lifted * 255));
              const tr = Math.min(255, Math.round(brightWhite * 0.99));
              const tg = Math.min(255, Math.round(brightWhite * 0.995));
              const tb = brightWhite;
              data[i] = Math.round(r * (1 - weight) + tr * weight);
              data[i + 1] = Math.round(g * (1 - weight) + tg * weight);
              data[i + 2] = Math.round(b * (1 - weight) + tb * weight);
            }
          }
        }

        // Gentle 1px edge anti-aliasing so the cutout blends seamlessly
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const p = y * w + x;
            if (visited[p]) continue;
            const neighborsBg =
              visited[p - 1] + visited[p + 1] + visited[p - w] + visited[p + w];
            if (neighborsBg > 0) {
              const i = p * 4;
              const min = Math.min(data[i], data[i + 1], data[i + 2]);
              const sat = Math.max(data[i], data[i + 1], data[i + 2]) - min;
              if (min > 235 && sat < 18) {
                data[i + 3] = Math.round(data[i + 3] * 0.45);
              } else if (neighborsBg >= 2) {
                data[i + 3] = Math.round(data[i + 3] * 0.78);
              }
            }
          }
        }

        // Trim generous empty vertical whitespace around the character
        let minX = w;
        let minY = h;
        let maxX = 0;
        let maxY = 0;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (data[(y * w + x) * 4 + 3] > 24) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);

        const pad = 10;
        const cx = Math.max(0, minX - pad);
        const cy = Math.max(0, minY - pad);
        const cw = Math.min(w - cx, maxX - minX + pad * 2);
        const ch = Math.min(h - cy, maxY - minY + pad * 2);

        const trimmed = document.createElement('canvas');
        trimmed.width = Math.max(1, cw);
        trimmed.height = Math.max(1, ch);
        const tctx = trimmed.getContext('2d');
        if (!tctx) {
          resolve(null);
          return;
        }
        tctx.drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
        cachedCutoutDataUrl = trimmed.toDataURL('image/png');
        resolve(cachedCutoutDataUrl);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });

  return cutoutPromise;
}

export function InteractiveMascot({
  accentHex = '#1E8A78',
  accentSoft = 'rgba(66, 188, 168, 0.34)',
  activeFlavorName,
  captionOverride,
  compact = false,
  onTriggerWave,
}: InteractiveMascotProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const tiltLayerRef = useRef<HTMLDivElement | null>(null);
  const orbitBackRef = useRef<HTMLDivElement | null>(null);
  const orbitFrontRef = useRef<HTMLDivElement | null>(null);
  const burstCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const particlesRef = useRef<Particle[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const orbitSpeedBoostRef = useRef(0);
  const orbitAngleRef = useRef(0);
  const accentHexRef = useRef(accentHex);
  const targetTiltRef = useRef({ rx: 0, ry: 0, tx: 0, ty: 0 });
  const currentTiltRef = useRef({ rx: 0, ry: 0, tx: 0, ty: 0 });

  useEffect(() => {
    accentHexRef.current = accentHex;
  }, [accentHex]);

  const [cutoutSrc, setCutoutSrc] = useState<string | null>(cachedCutoutDataUrl);
  const [jumpKey, setJumpKey] = useState(0);
  const [isJumping, setIsJumping] = useState(false);
  const jumpTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    let mounted = true;
    buildMascotCutout(BRAND_ASSETS.mascot).then((url) => {
      if (mounted && url) setCutoutSrc(url);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Global smooth spring cursor tracking + 3D orbiting orbs + non-canceling particle canvas
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const handleGlobalMove = (e: PointerEvent) => {
      const el = stageRef.current;
      if (!el || prefersReduced) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const nx = Math.max(-1.2, Math.min(1.2, (e.clientX - cx) / Math.max(260, rect.width)));
      const ny = Math.max(-1.2, Math.min(1.2, (e.clientY - cy) / Math.max(260, rect.height)));
      targetTiltRef.current = {
        rx: -ny * 10,
        ry: nx * 13,
        tx: nx * 10,
        ty: ny * 7,
      };
    };

    window.addEventListener('pointermove', handleGlobalMove, { passive: true });

    let rafId = 0;

    const orbSpecs = [
      { offset: 0, rx: compact ? 112 : 165, ry: compact ? 32 : 44, yShift: compact ? -10 : -24 },
      { offset: Math.PI * 0.55, rx: compact ? 124 : 185, ry: compact ? 38 : 52, yShift: compact ? 16 : 22 },
      { offset: Math.PI * 1.12, rx: compact ? 108 : 158, ry: compact ? 30 : 40, yShift: compact ? 2 : -4 },
      { offset: Math.PI * 1.68, rx: compact ? 128 : 192, ry: compact ? 36 : 48, yShift: compact ? -22 : -42 },
    ];

    const animate = () => {
      // Smooth spring tilt
      const ct = currentTiltRef.current;
      const tt = targetTiltRef.current;
      ct.rx += (tt.rx - ct.rx) * 0.085;
      ct.ry += (tt.ry - ct.ry) * 0.085;
      ct.tx += (tt.tx - ct.tx) * 0.085;
      ct.ty += (tt.ty - ct.ty) * 0.085;

      if (tiltLayerRef.current) {
        tiltLayerRef.current.style.transform = `translate3d(${ct.tx.toFixed(2)}px, ${ct.ty.toFixed(2)}px, 0) rotateX(${ct.rx.toFixed(2)}deg) rotateY(${ct.ry.toFixed(2)}deg)`;
      }

      // Advance 3D orbit smoothly with speed boost decay
      orbitSpeedBoostRef.current *= 0.94;
      orbitAngleRef.current += 0.017 + orbitSpeedBoostRef.current;
      const angle = orbitAngleRef.current;

      const backEl = orbitBackRef.current;
      const frontEl = orbitFrontRef.current;
      if (backEl && frontEl && !prefersReduced) {
        const backChildren = backEl.children;
        const frontChildren = frontEl.children;
        for (let i = 0; i < orbSpecs.length; i++) {
          const spec = orbSpecs[i];
          const a = angle + spec.offset;
          const ox = Math.cos(a) * spec.rx;
          const oy = Math.sin(a) * spec.ry + spec.yShift;
          const depth = Math.sin(a); // -1 back, +1 front
          const scale = 0.72 + (depth + 1) * 0.24;
          const isFront = depth >= 0;

          const bNode = backChildren[i] as HTMLElement | undefined;
          const fNode = frontChildren[i] as HTMLElement | undefined;
          const transformStr = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0) scale(${scale.toFixed(2)})`;
          if (bNode) {
            bNode.style.transform = transformStr;
            bNode.style.opacity = isFront ? '0' : (0.55 + (depth + 1) * 0.25).toFixed(2);
          }
          if (fNode) {
            fNode.style.transform = transformStr;
            fNode.style.opacity = isFront ? (0.78 + depth * 0.22).toFixed(2) : '0';
          }
        }
      }

      // Render non-canceling particle bursts & concentric ripples on overlay canvas
      const canvas = burstCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const rect = canvas.getBoundingClientRect();
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
            canvas.width = Math.max(1, Math.round(rect.width * dpr));
            canvas.height = Math.max(1, Math.round(rect.height * dpr));
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, rect.width, rect.height);

          const cx = rect.width / 2;
          const cy = rect.height / 2;

          // Ripples
          const ripples = ripplesRef.current;
          for (let i = ripples.length - 1; i >= 0; i--) {
            const rip = ripples[i];
            rip.life += 1;
            const t = rip.life / rip.maxLife;
            if (t >= 1) {
              ripples.splice(i, 1);
              continue;
            }
            const ease = 1 - Math.pow(1 - t, 3);
            ctx.save();
            ctx.globalAlpha = (1 - t) * 0.65;
            ctx.strokeStyle = rip.color;
            ctx.lineWidth = 2.6 * (1 - t * 0.6);
            ctx.beginPath();
            ctx.arc(cx, cy, 24 + ease * (compact ? 115 : 175), 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // Burst droplets
          const particles = particlesRef.current;
          for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.life += 1;
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.19;
            p.vx *= 0.98;
            const t = p.life / p.maxLife;
            if (t >= 1) {
              particles.splice(i, 1);
              continue;
            }
            const rad = Math.max(1.5, p.size * (1 - t * 0.45));
            ctx.save();
            ctx.globalAlpha = 1 - t * t;
            ctx.beginPath();
            ctx.arc(cx + p.x, cy + p.y, rad, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.75)';
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(cx + p.x - rad * 0.3, cy + p.y - rad * 0.32, rad * 0.28, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,0.92)';
            ctx.fill();
            ctx.restore();
          }
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleGlobalMove);
      if (jumpTimeoutRef.current) window.clearTimeout(jumpTimeoutRef.current);
    };
  }, [compact]);

  const spawnBurst = () => {
    const activeHex = accentHexRef.current;
    const colors = [activeHex, '#0B6FB8', '#4E9A1E', '#38BDF8'];
    ripplesRef.current.push({ life: 0, maxLife: 32, color: activeHex });
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.28;
      const spd = 3.2 + Math.random() * 4.4;
      particlesRef.current.push({
        x: (Math.random() - 0.5) * 26,
        y: -14 + (Math.random() - 0.5) * 24,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 2.6,
        size: 6 + Math.random() * 8,
        life: 0,
        maxLife: 36 + Math.floor(Math.random() * 18),
        color: colors[i % colors.length],
      });
    }
    orbitSpeedBoostRef.current = 0.085;
  };

  const triggerCheer = () => {
    setJumpKey((k) => k + 1);
    setIsJumping(true);
    spawnBurst();
    onTriggerWave?.();

    if (jumpTimeoutRef.current) window.clearTimeout(jumpTimeoutRef.current);
    jumpTimeoutRef.current = window.setTimeout(() => {
      setIsJumping(false);
    }, 730);
  };

  const orbitItems = [
    { id: 0, size: compact ? 15 : 22, color: '#0B6FB8' },
    { id: 1, size: compact ? 12 : 17, color: '#4E9A1E' },
    { id: 2, size: compact ? 16 : 24, color: accentHex },
    { id: 3, size: compact ? 13 : 18, color: accentHex },
  ];

  return (
    <div
      ref={stageRef}
      className={`relative flex flex-col items-center justify-center select-none ${
        compact ? 'py-2' : 'pt-4 pb-2'
      }`}
    >
      {/* Dynamic soft halo behind the mascot reacting to flavor accent */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[56%] rounded-full blur-3xl transition-colors duration-700 pointer-events-none"
        style={{
          width: compact ? '220px' : '360px',
          height: compact ? '220px' : '360px',
          background: `radial-gradient(circle, ${accentSoft} 0%, rgba(78, 154, 30, 0.16) 52%, rgba(255,255,255,0) 78%)`,
        }}
      />

      {/* Interactive Stage */}
      <div
        className="relative flex items-center justify-center"
        style={{
          width: compact ? '260px' : '420px',
          height: compact ? '260px' : '420px',
          maxWidth: '100%',
        }}
      >
        {/* Back Orbiting Orbs (behind mascot) */}
        <div
          ref={orbitBackRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center"
        >
          {orbitItems.map((orb) => (
            <span
              key={`back-${orb.id}`}
              className="absolute rounded-full transition-colors duration-500"
              style={{
                width: `${orb.size}px`,
                height: `${orb.size}px`,
                background: `radial-gradient(circle at 32% 30%, rgba(255,255,255,0.92), ${orb.color} 68%)`,
                boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.65)',
              }}
            />
          ))}
        </div>

        {/* Synchronized Ground Shadow beneath sneakers */}
        <div
          key={`shadow-${jumpKey}`}
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 bottom-2 z-[3] rounded-full bg-[#0B4A6E] blur-md ${
            isJumping ? 'animate-mascot-shadow-jump' : 'animate-mascot-shadow'
          }`}
          style={{
            width: compact ? '120px' : '188px',
            height: compact ? '16px' : '22px',
          }}
        />

        {/* 3D Spring-Tilt Mascot Button */}
        <button
          type="button"
          onClick={triggerCheer}
          aria-label={`Bounce ${COMPANY_INFO.shortBrand} mascot and pop orbs`}
          className="relative z-[5] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6FB8] focus-visible:ring-offset-4 rounded-3xl"
          style={{ perspective: '950px' }}
        >
          <div ref={tiltLayerRef} className="will-change-transform">
            <div
              key={`jump-${jumpKey}`}
              className={isJumping ? 'animate-mascot-jump' : 'animate-mascot-hover'}
            >
              <div className="relative">
                <img
                  src={cutoutSrc ?? BRAND_ASSETS.mascot}
                  alt="OrbSip smiling droplet mascot holding a glowing edible orb"
                  referrerPolicy="no-referrer"
                  className={`w-auto object-contain select-none ${
                    cutoutSrc ? '' : 'blend-on-light'
                  } ${compact ? 'h-52 sm:h-56' : 'h-72 sm:h-[360px] lg:h-[388px]'}`}
                  draggable={false}
                />

                {/* Pulsing luminous halo aligned right over the glowing orb in the mascot's hand */}
                {cutoutSrc && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute rounded-full blur-md animate-hand-orb"
                    style={{
                      left: '86%',
                      top: '44%',
                      width: compact ? '38px' : '56px',
                      height: compact ? '38px' : '56px',
                      background: `radial-gradient(circle, rgba(255,255,255,0.95) 0%, ${accentHex} 55%, rgba(255,255,255,0) 78%)`,
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        </button>

        {/* Front Orbiting Orbs (passing in front of mascot) */}
        <div
          ref={orbitFrontRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[7] flex items-center justify-center"
        >
          {orbitItems.map((orb) => (
            <span
              key={`front-${orb.id}`}
              className="absolute rounded-full transition-colors duration-500"
              style={{
                width: `${orb.size}px`,
                height: `${orb.size}px`,
                background: `radial-gradient(circle at 32% 30%, rgba(255,255,255,0.96), ${orb.color} 68%)`,
                boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.75), 0 6px 14px rgba(15,41,32,0.12)',
              }}
            />
          ))}
        </div>

        {/* Non-canceling Canvas Burst Overlay */}
        <canvas
          ref={burstCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-16 w-[calc(100%+8rem)] h-[calc(100%+8rem)] z-[9]"
        />
      </div>
    </div>
  );
}
