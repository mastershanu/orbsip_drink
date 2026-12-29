import { useEffect, useRef } from 'react';

interface Orb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  r: number;
  g: number;
  b: number;
  targetR: number;
  targetG: number;
  targetB: number;
  wobblePhase: number;
  wobbleSpeed: number;
  alpha: number;
  popScale: number;
  isAccent: boolean;
}

interface SplashParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  r: number;
  g: number;
  b: number;
}

interface PopRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  r: number;
  g: number;
  b: number;
}

interface InteractiveOrbsCanvasProps {
  accentHex?: string;
  className?: string;
  orbCount?: number;
  interactivePop?: boolean;
  burstTrigger?: number;
  onOrbPop?: (count: number) => void;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num) || full.length !== 6) {
    return { r: 11, g: 111, b: 184 };
  }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

const BASE_PALETTE = [
  { r: 14, g: 132, b: 214 }, // OrbSip Ocean Blue
  { r: 78, g: 164, b: 36 }, // OrbSip Leaf Green
  { r: 30, g: 168, b: 146 }, // Tender Coconut Aqua
  { r: 238, g: 170, b: 48 }, // Mango Gold
];

export function InteractiveOrbsCanvas({
  accentHex = '#1E8A78',
  className = '',
  orbCount = 20,
  interactivePop = true,
  burstTrigger = 0,
  onOrbPop,
}: InteractiveOrbsCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean; vx: number; vy: number }>({
    x: -1000,
    y: -1000,
    active: false,
    vx: 0,
    vy: 0,
  });
  const poppedCountRef = useRef(0);
  const accentRgbRef = useRef(hexToRgb(accentHex));
  const orbsRef = useRef<Orb[]>([]);
  const splashesRef = useRef<SplashParticle[]>([]);
  const ripplesRef = useRef<PopRipple[]>([]);
  const sizeRef = useRef({ width: 1200, height: 680 });
  const onOrbPopRef = useRef(onOrbPop);

  useEffect(() => {
    onOrbPopRef.current = onOrbPop;
  }, [onOrbPop]);

  // Smoothly retint existing accent orbs whenever flavor changes
  useEffect(() => {
    const rgb = hexToRgb(accentHex);
    accentRgbRef.current = rgb;
    const orbs = orbsRef.current;
    for (let i = 0; i < orbs.length; i++) {
      if (orbs[i].isAccent) {
        orbs[i].targetR = rgb.r;
        orbs[i].targetG = rgb.g;
        orbs[i].targetB = rgb.b;
      }
    }
  }, [accentHex]);

  // Trigger a joyful rising wave burst when requested by parent
  useEffect(() => {
    if (burstTrigger <= 0) return;
    const { width, height } = sizeRef.current;
    const rgb = accentRgbRef.current;
    const waveCount = 10;
    for (let i = 0; i < waveCount; i++) {
      const bx = width * (0.12 + Math.random() * 0.76);
      const by = height * (0.58 + Math.random() * 0.34);
      ripplesRef.current.push({
        x: bx,
        y: by,
        radius: 6,
        maxRadius: 36 + Math.random() * 28,
        life: 0,
        maxLife: 28,
        r: rgb.r,
        g: rgb.g,
        b: rgb.b,
      });
      for (let j = 0; j < 6; j++) {
        const angle = (Math.PI * 2 * j) / 6 + Math.random() * 0.4;
        const speed = 1.6 + Math.random() * 2.4;
        splashesRef.current.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          radius: 3 + Math.random() * 4.5,
          life: 0,
          maxLife: 30 + Math.floor(Math.random() * 14),
          r: rgb.r,
          g: rgb.g,
          b: rgb.b,
        });
      }
    }

    // Give existing orbs an upward buoyant kick
    for (let i = 0; i < orbsRef.current.length; i++) {
      const orb = orbsRef.current[i];
      orb.vy -= 0.9 + Math.random() * 1.1;
      orb.vx += (Math.random() - 0.5) * 1.4;
    }
  }, [burstTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;

    const makeOrb = (startY?: number, forceAccent?: boolean): Orb => {
      const isAccent = forceAccent ?? Math.random() < 0.52;
      const color = isAccent
        ? accentRgbRef.current
        : BASE_PALETTE[Math.floor(Math.random() * BASE_PALETTE.length)];
      const radius = 15 + Math.random() * 30;
      const { width, height } = sizeRef.current;
      return {
        x: radius + Math.random() * Math.max(200, width - radius * 2),
        y: startY ?? Math.random() * Math.max(200, height),
        vx: (Math.random() - 0.5) * 0.45,
        vy: -(0.35 + Math.random() * 0.65),
        radius,
        r: color.r,
        g: color.g,
        b: color.b,
        targetR: color.r,
        targetG: color.g,
        targetB: color.b,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.022 + Math.random() * 0.02,
        alpha: 0.72 + Math.random() * 0.24,
        popScale: 0.25,
        isAccent,
      };
    };

    const drawOrb = (orb: Orb) => {
      const r = Math.round(orb.r);
      const g = Math.round(orb.g);
      const b = Math.round(orb.b);
      const stretchX = 1 + Math.sin(orb.wobblePhase) * 0.045;
      const stretchY = 1 - Math.sin(orb.wobblePhase) * 0.045;
      const rad = orb.radius * orb.popScale;

      ctx.save();
      ctx.translate(orb.x, orb.y);
      ctx.scale(stretchX, stretchY);
      ctx.globalAlpha = orb.alpha;

      // Translucent glossy boba/juice orb body
      const grad = ctx.createRadialGradient(-rad * 0.34, -rad * 0.36, rad * 0.08, 0, 0, rad);
      grad.addColorStop(0, `rgba(255, 255, 255, 0.94)`);
      grad.addColorStop(0.28, `rgba(${Math.min(255, r + 55)}, ${Math.min(255, g + 55)}, ${Math.min(255, b + 55)}, 0.42)`);
      grad.addColorStop(0.76, `rgba(${r}, ${g}, ${b}, 0.36)`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0.56)`);

      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Subtle rim highlight
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = `rgba(255, 255, 255, 0.72)`;
      ctx.stroke();

      // Primary glossy specular spot
      ctx.beginPath();
      ctx.ellipse(-rad * 0.34, -rad * 0.35, rad * 0.25, rad * 0.14, -0.68, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fill();

      // Secondary bottom caustic glow
      ctx.beginPath();
      ctx.arc(rad * 0.26, rad * 0.3, rad * 0.13, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.fill();

      ctx.restore();
    };

    const renderOnce = () => {
      const { width, height } = sizeRef.current;
      ctx.clearRect(0, 0, width, height);

      const orbs = orbsRef.current;
      const pointer = pointerRef.current;

      for (let i = 0; i < orbs.length; i++) {
        const orb = orbs[i];
        if (!prefersReduced) {
          orb.wobblePhase += orb.wobbleSpeed;
          orb.popScale += (1 - orb.popScale) * 0.09;

          // Smooth color interpolation
          orb.r += (orb.targetR - orb.r) * 0.06;
          orb.g += (orb.targetG - orb.g) * 0.06;
          orb.b += (orb.targetB - orb.b) * 0.06;

          orb.x += orb.vx + Math.sin(orb.wobblePhase * 0.8) * 0.32;
          orb.y += orb.vy;

          if (pointer.active) {
            const dx = orb.x - pointer.x;
            const dy = orb.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            const influenceRadius = 175;
            if (dist > 1 && dist < influenceRadius) {
              const strength = ((influenceRadius - dist) / influenceRadius);
              // Radial push + subtle swirl from cursor velocity
              orb.vx += (dx / dist) * strength * 0.45 + pointer.vx * strength * 0.015;
              orb.vy += (dy / dist) * strength * 0.45 + pointer.vy * strength * 0.015;
            }
          }

          // Clamp velocity gently & restore upward buoyancy
          orb.vx *= 0.968;
          orb.vx = Math.max(-4.5, Math.min(4.5, orb.vx));
          if (orb.vy > -0.25) orb.vy -= 0.018;
          if (orb.vy < -3.2) orb.vy *= 0.93;

          if (orb.y + orb.radius < -24) {
            orbs[i] = makeOrb(height + orb.radius + Math.random() * 48);
          } else if (orb.x < -orb.radius - 12) {
            orb.x = width + orb.radius;
          } else if (orb.x > width + orb.radius + 12) {
            orb.x = -orb.radius;
          }
        } else {
          orb.popScale = 1;
        }
        drawOrb(orb);
      }

      // Draw concentric pop ripples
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
        const rad = rip.radius + (rip.maxRadius - rip.radius) * ease;
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.72;
        ctx.lineWidth = 2.2 * (1 - t * 0.65);
        ctx.strokeStyle = `rgb(${rip.r}, ${rip.g}, ${rip.b})`;
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw droplet splash particles
      const splashes = splashesRef.current;
      for (let i = splashes.length - 1; i >= 0; i--) {
        const p = splashes[i];
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.vx *= 0.975;
        const t = p.life / p.maxLife;
        if (t >= 1) {
          splashes.splice(i, 1);
          continue;
        }
        const rad = Math.max(0.8, p.radius * (1 - t * 0.5));
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.92;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.fillStyle = `rgb(${p.r}, ${p.g}, ${p.b})`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p.x - rad * 0.3, p.y - rad * 0.3, rad * 0.32, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fill();
        ctx.restore();
      }

      pointer.vx *= 0.85;
      pointer.vy *= 0.85;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      sizeRef.current = { width, height };
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (prefersReduced) {
        renderOnce();
      }
    };

    resize();
    orbsRef.current = Array.from({ length: orbCount }, (_, idx) =>
      makeOrb(undefined, idx % 2 === 0)
    );

    const loop = () => {
      renderOnce();
      rafId = window.requestAnimationFrame(loop);
    };

    const spawnPop = (x: number, y: number, r: number, g: number, b: number, count: number) => {
      ripplesRef.current.push({
        x,
        y,
        radius: 8,
        maxRadius: count > 10 ? 58 : 34,
        life: 0,
        maxLife: 26,
        r,
        g,
        b,
      });
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
        const speed = 2.0 + Math.random() * 3.8;
        splashesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.0,
          radius: 3 + Math.random() * 4.5,
          life: 0,
          maxLife: 26 + Math.floor(Math.random() * 14),
          r,
          g,
          b,
        });
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      pointerRef.current.vx = nx - (pointerRef.current.active ? pointerRef.current.x : nx);
      pointerRef.current.vy = ny - (pointerRef.current.active ? pointerRef.current.y : ny);
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
      pointerRef.current.active = true;
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    const handleClick = (e: MouseEvent) => {
      if (!interactivePop) return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      let popped = false;
      const orbs = orbsRef.current;
      for (let i = 0; i < orbs.length; i++) {
        const orb = orbs[i];
        if (Math.hypot(x - orb.x, y - orb.y) <= orb.radius + 18) {
          spawnPop(orb.x, orb.y, Math.round(orb.r), Math.round(orb.g), Math.round(orb.b), 14);
          orbs[i] = makeOrb(sizeRef.current.height + 36, orb.isAccent);
          poppedCountRef.current += 1;
          onOrbPopRef.current?.(poppedCountRef.current);
          popped = true;
          break;
        }
      }

      if (!popped) {
        const { r, g, b } = accentRgbRef.current;
        spawnPop(x, y, r, g, b, 8);
      }
    };

    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('pointerleave', handlePointerLeave);
    if (interactivePop) {
      canvas.addEventListener('click', handleClick);
    }

    if (prefersReduced) {
      renderOnce();
    } else {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('click', handleClick);
    };
  }, [orbCount, interactivePop]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`w-full h-full block ${interactivePop ? 'cursor-pointer' : 'pointer-events-none'} ${className}`}
    />
  );
}
