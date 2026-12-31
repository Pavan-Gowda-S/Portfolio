import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { usePerformanceTier } from '../perf/PerformanceProvider';
import { perfRegistry } from '../perf/perfRegistry';
import { useInViewport } from '../perf/useInViewport';

interface LoopParticle {
  sx: number; // start x (PAVAN.DEV wordmark coordinate)
  sy: number; // start y
  tx: number; // target x (Hero portrait mosaic coordinate)
  ty: number; // target y
  tr: number; // target color (Hero Prism Cyan-Violet Split palette)
  tg: number;
  tb: number;
  size: number;
  seed: number;
  driftX: number;
  driftY: number;
  delay: number;
}

const PARTICLE_COUNT = 1500;
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789◆/·#';

// Exact HeroCubePortrait Prism Cyan-Violet Split color ramp
const HERO_STOPS: Array<[number, [number, number, number]]> = [
  [0.0, [0, 0, 0]],
  [0.14, [24, 12, 48]],
  [0.34, [82, 46, 168]],
  [0.58, [96, 134, 232]],
  [0.8, [96, 224, 255]],
  [1.0, [240, 244, 255]],
];

const GOLD: [number, number, number] = [226, 194, 117]; // #E2C275

function sampleHeroRamp(t: number): [number, number, number] {
  const v = Math.max(0, Math.min(1, t));
  for (let i = 0; i < HERO_STOPS.length - 1; i++) {
    const [t0, c0] = HERO_STOPS[i];
    const [t1, c1] = HERO_STOPS[i + 1];
    if (v <= t1) {
      const f = (v - t0) / Math.max(1e-6, t1 - t0);
      return [
        Math.round(c0[0] + (c1[0] - c0[0]) * f),
        Math.round(c0[1] + (c1[1] - c0[1]) * f),
        Math.round(c0[2] + (c1[2] - c0[2]) * f),
      ];
    }
  }
  return HERO_STOPS[HERO_STOPS.length - 1][1];
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(a: number, b: number, x: number) {
  const t = clamp01((x - a) / Math.max(1e-6, b - a));
  return t * t * (3 - 2 * t);
}

function scrambleText(target: string, progress: number, tick: number): string {
  if (progress >= 0.99) return target;
  if (progress <= 0.02) return '';
  let out = '';
  for (let i = 0; i < target.length; i++) {
    const ch = target[i];
    if (ch === ' ' || ch === '.' || ch === '/' || ch === '-') {
      out += ch;
      continue;
    }
    const thresh = (i / Math.max(1, target.length)) * 0.78;
    if (progress > thresh + 0.16) {
      out += ch;
    } else if (progress > thresh - 0.06) {
      const idx = Math.floor(Math.abs(Math.sin((i + 1) * 19.3 + tick * 0.35)) * SCRAMBLE_CHARS.length);
      out += SCRAMBLE_CHARS[idx % SCRAMBLE_CHARS.length];
    } else {
      out += ' ';
    }
  }
  return out;
}

interface InfiniteLoopBridgeProps {
  onWrapToTop: () => void;
  onNavSwitch: (sectionId: 'home' | 'contact' | null) => void;
  onBridgeProgress?: (p: number) => void;
}

/**
 * 150vh seamless unidirectional infinite scroll loop bridge:
 * - Beat 1 (0.00 -> 0.30): Monumental carved PAVAN.DEV ascends & ignites in antique gold (#E2C275)
 * - Beat 2 (0.30 -> 0.65): Shatters into ~1,500 curling gold particles + optical velocity seam pulse
 * - Beat 3 (0.65 -> 1.00): Particles morph to Prism Cyan-Violet, lock into exact Hero portrait coordinates,
 *   scramble-decode Hero UI clone, and flip navbar underline from CONTACT -> HOME
 * - Wrap (p >= 0.996): Instant zero-flicker unidirectional wrap to scrollY = 0
 */
export function InfiniteLoopBridge({
  onWrapToTop,
  onNavSwitch,
  onBridgeProgress,
}: InfiniteLoopBridgeProps) {
  const perf = usePerformanceTier();
  const sectionRef = useRef<HTMLElement>(null);
  const isActive = useInViewport(sectionRef, { rootMargin: '150px 0px' });
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const wordmarkGlowRef = useRef<HTMLDivElement>(null);
  const pulseOverlayRef = useRef<HTMLDivElement>(null);
  const heroUiRef = useRef<HTMLDivElement>(null);
  const bottomFadeRef = useRef<HTMLDivElement>(null);

  const [uiDecode, setUiDecode] = useState(0);
  const [decodeTick, setDecodeTick] = useState(0);
  const wrappedRef = useRef(false);
  const lastNavRef = useRef<'home' | 'contact' | null>(null);
  const lastUiRef = useRef(-1);

  useEffect(() => {
    if (!perf.enableSilentLoopWrap || perf.loopParticleCount === 0) return;
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = '/pavan-front.jpg';

    let cw = 0;
    let ch = 0;
    let particles: LoopParticle[] = [];
    let raf = 0;

    const sampleWordmarkPoints = (w: number, h: number): Array<[number, number]> => {
      const off = document.createElement('canvas');
      off.width = Math.max(320, Math.floor(w));
      off.height = Math.max(200, Math.floor(h));
      const octx = off.getContext('2d');
      if (!octx) return [];
      const fontSize = Math.min(w * 0.14, h * 0.24, 210);
      octx.clearRect(0, 0, off.width, off.height);
      octx.fillStyle = '#fff';
      octx.font = `900 ${fontSize}px "Space Grotesk", system-ui, sans-serif`;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillText('PAVAN.DEV', off.width / 2, off.height / 2);

      const data = octx.getImageData(0, 0, off.width, off.height).data;
      const pts: Array<[number, number]> = [];
      const step = Math.max(4, Math.floor(Math.min(w, h) / 140));
      for (let y = 0; y < off.height; y += step) {
        for (let x = 0; x < off.width; x += step) {
          if (data[(y * off.width + x) * 4 + 3] > 128) {
            pts.push([x, y]);
          }
        }
      }
      return pts;
    };

    const samplePortraitTargets = (w: number, h: number): Array<{ x: number; y: number; r: number; g: number; b: number; sz: number }> => {
      if (!img.complete || img.naturalWidth === 0) return [];
      const off = document.createElement('canvas');
      const cols = w < 640 ? 48 : 66;
      const rows = Math.round(cols * (img.naturalHeight / img.naturalWidth));
      off.width = cols;
      off.height = rows;
      const octx = off.getContext('2d');
      if (!octx) return [];
      octx.drawImage(img, 0, 0, cols, rows);
      const data = octx.getImageData(0, 0, cols, rows).data;

      // Match Hero portrait generous centered framing
      const targetH = h * (w < 640 ? 0.72 : 0.88);
      const targetW = targetH * (cols / Math.max(1, rows));
      const startX = (w - targetW) / 2;
      const startY = h * 0.08;
      const cellW = targetW / cols;
      const cellH = targetH / rows;

      const out: Array<{ x: number; y: number; r: number; g: number; b: number; sz: number }> = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
          if (lum < 0.08) continue;
          // Slight radial face-safe emphasis matching HeroCubePortrait
          const nx = x / cols - 0.5;
          const ny = y / rows - 0.44;
          const vignette = 1 - smoothstep(0.32, 0.62, Math.hypot(nx * 1.15, ny));
          const v = Math.pow(lum, 0.92) * (0.25 + 0.75 * vignette);
          if (v < 0.09) continue;
          const [r, g, b] = sampleHeroRamp(v);
          out.push({
            x: startX + x * cellW,
            y: startY + y * cellH,
            r,
            g,
            b,
            sz: Math.max(2.6, Math.min(cellW, cellH) * (0.55 + v * 0.42)),
          });
        }
      }
      return out;
    };

    const buildParticles = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, perf.maxDpr);
      cw = Math.max(320, parent.clientWidth);
      ch = Math.max(420, parent.clientHeight);
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const wordPts = sampleWordmarkPoints(cw, ch);
      const portPts = samplePortraitTargets(cw, ch);
      const count = perf.loopParticleCount || PARTICLE_COUNT;
      const next: LoopParticle[] = [];

      for (let i = 0; i < count; i++) {
        const wp = wordPts.length
          ? wordPts[Math.floor((i * 1.6180339 % 1) * wordPts.length)]
          : [cw * Math.random(), ch * (0.42 + Math.random() * 0.16)];
        const pp = portPts.length
          ? portPts[Math.floor((i / count) * portPts.length)]
          : {
              x: cw * (0.25 + Math.random() * 0.5),
              y: ch * (0.14 + Math.random() * 0.68),
              r: 96,
              g: 184,
              b: 255,
              sz: 3.8,
            };

        next.push({
          sx: wp[0],
          sy: wp[1],
          tx: pp.x,
          ty: pp.y,
          tr: pp.r,
          tg: pp.g,
          tb: pp.b,
          size: pp.sz,
          seed: Math.random() * Math.PI * 2,
          driftX: (Math.random() - 0.5) * cw * 0.28,
          driftY: -ch * (0.18 + Math.random() * 0.34),
          delay: Math.random() * 0.14,
        });
      }
      particles = next;
    };

    if (img.complete) buildParticles();
    else img.onload = buildParticles;
    window.addEventListener('resize', buildParticles);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!isActiveRef.current) {
        perfRegistry.markLoopIdle('loop-bridge');
        return;
      }
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 1;

      // Reset wrap lock cleanly once back near the top of the page
      if (window.scrollY < vh * 0.9) {
        perfRegistry.markLoopIdle('loop-bridge');
        wrappedRef.current = false;
        if (lastNavRef.current !== null) {
          lastNavRef.current = null;
          onNavSwitch(null);
        }
        if (onBridgeProgress) onBridgeProgress(0);
        return;
      }

      // Skip heavy canvas work while far above the loop bridge
      if (rect.top > vh * 1.25 || rect.bottom < -vh * 0.25) {
        perfRegistry.markLoopIdle('loop-bridge');
        return;
      }
      perfRegistry.markLoopActive('loop-bridge');

      // Single normalized progress p (0.0 -> 1.0) across the 150vh runway
      const runway = Math.max(1, section.offsetHeight - vh);
      const p = clamp01(-rect.top / runway);
      if (onBridgeProgress) onBridgeProgress(p);

      // Beat 1: Wordmark rises to center & ignites antique gold (#E2C275) rim glow
      const b1 = smoothstep(0.0, 0.30, p);
      const wordFadeOut = 1 - smoothstep(0.28, 0.42, p);
      if (wordmarkRef.current) {
        const yOff = (1 - b1) * 26;
        wordmarkRef.current.style.transform = `translate3d(0, ${yOff}vh, 0) scale(${0.94 + b1 * 0.08})`;
        wordmarkRef.current.style.opacity = String(wordFadeOut * (0.42 + b1 * 0.58));
      }
      if (wordmarkGlowRef.current) {
        wordmarkGlowRef.current.style.opacity = String(smoothstep(0.06, 0.28, p) * wordFadeOut);
      }

      // Beat 2: Optical velocity seam pulse (0.48 -> 0.58)
      const pulseIn = smoothstep(0.47, 0.53, p);
      const pulseOut = 1 - smoothstep(0.53, 0.60, p);
      const pulse = pulseIn * pulseOut;
      if (stageRef.current) {
        stageRef.current.style.transform = `scale(${1 + pulse * 0.032})`;
      }
      if (pulseOverlayRef.current) {
        pulseOverlayRef.current.style.opacity = String(pulse * 0.9);
      }

      // Navbar underline slides smoothly from CONTACT -> HOME at p = 0.65
      const desiredNav = p >= 0.65 ? 'home' : 'contact';
      if (desiredNav !== lastNavRef.current) {
        lastNavRef.current = desiredNav;
        onNavSwitch(desiredNav);
      }

      // Beat 3: Particles shatter upward (0.30 -> 0.65), interpolate color -> Prism Cyan-Violet & lock into portrait (0.65 -> 0.96)
      ctx.clearRect(0, 0, cw, ch);
      const pAlpha = smoothstep(0.26, 0.34, p);
      if (pAlpha > 0.005) {
        const tSec = now * 0.001;
        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];
          const shatter = smoothstep(0.27 + pt.delay * 0.5, 0.60, p);
          const assemble = smoothstep(0.60 + pt.delay * 0.4, 0.96, p);

          // Curl-like organic upward turbulence during mid-transition
          const midPeak = Math.sin(clamp01((p - 0.28) / 0.68) * Math.PI);
          const curlX = Math.sin(tSec * 2.1 + pt.seed + pt.sy * 0.015) * 44 * midPeak;
          const curlY = Math.cos(tSec * 1.8 + pt.seed + pt.sx * 0.012) * 32 * midPeak;

          const floatX = pt.sx + pt.driftX * shatter + curlX;
          const floatY = pt.sy + pt.driftY * shatter + curlY;

          const x = floatX + (pt.tx - floatX) * assemble;
          const y = floatY + (pt.ty - floatY) * assemble;

          // Color interpolation: antique gold (#E2C275) -> exact Hero Prism Cyan-Violet Split
          const cMix = smoothstep(0.56, 0.88, p);
          const r = Math.round(GOLD[0] + (pt.tr - GOLD[0]) * cMix);
          const g = Math.round(GOLD[1] + (pt.tg - GOLD[1]) * cMix);
          const b = Math.round(GOLD[2] + (pt.tb - GOLD[2]) * cMix);

          const sz = pt.size * (0.7 + 0.3 * assemble + midPeak * 0.16);
          ctx.fillStyle = `rgba(${r},${g},${b},${pAlpha * (0.78 + 0.22 * assemble)})`;
          ctx.fillRect(x - sz * 0.5, y - sz * 0.5, sz, sz);
        }
      }

      // Beat 3: Hero UI scramble-decode fade into exact scrollY = 0 layout
      const uiP = smoothstep(0.66, 0.96, p);
      if (heroUiRef.current) {
        heroUiRef.current.style.opacity = String(uiP);
      }
      if (bottomFadeRef.current) {
        bottomFadeRef.current.style.opacity = String(smoothstep(0.62, 0.90, p));
      }
      if (Math.abs(uiP - lastUiRef.current) > 0.025) {
        lastUiRef.current = uiP;
        setUiDecode(uiP);
        setDecodeTick((t) => t + 1);
      }

      // Instant silent zero-flicker wrap back to top once p >= 0.996!
      if (p >= 0.996 && !wrappedRef.current) {
        wrappedRef.current = true;
        onWrapToTop();
      }
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      perfRegistry.markLoopIdle('loop-bridge');
      window.removeEventListener('resize', buildParticles);
    };
  }, [onWrapToTop, onNavSwitch, onBridgeProgress, perf.enableSilentLoopWrap, perf.loopParticleCount, perf.maxDpr]);

  // Tier 3 / Reduced Motion: lightweight architectural Return to Sanctum seal (ZERO canvas mounted!)
  if (!perf.enableSilentLoopWrap || perf.loopParticleCount === 0) {
    return (
      <section
        ref={sectionRef}
        id="loop-bridge"
        className="flex flex-col items-center justify-center border-t border-[#E2C275]/15 bg-[#090a0d] px-4 py-16 text-center"
      >
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-[#E2C275]/55 bg-[#0D0E12] px-6 py-3 font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#E2C275] transition active:translate-y-0.5 hover:border-[#F7DDA0] hover:bg-[#E2C275]/10"
        >
          <ArrowUp className="h-4 w-4" />
          Return to Sanctum
        </button>
      </section>
    );
  }

  const decodedName = scrambleText(PORTFOLIO_DATA.identity.name, uiDecode, decodeTick);
  const decodedHeadline = scrambleText(PORTFOLIO_DATA.identity.headline, uiDecode, decodeTick);
  const decodedTagline = scrambleText(PORTFOLIO_DATA.identity.tagline, uiDecode, decodeTick);

  return (
    <section
      ref={sectionRef}
      id="loop-bridge"
      className={`relative w-full bg-[#090a0d] ${perf.isMobileViewport ? 'h-[100dvh]' : 'h-[150vh]'}`}
      aria-hidden="true"
    >
      {/* Pinned 100dvh stage matching exact viewport dimensions of Hero */}
      <div
        ref={stageRef}
        className="h-screen-dvh sticky top-0 flex w-full flex-col justify-between overflow-hidden bg-[linear-gradient(180deg,#090a0d_0%,#05060a_50%,#010103_100%)] pt-24 pb-10 will-change-transform sm:pb-12"
      >
        {/* Beat 1: Ascending Monumental PAVAN.DEV Wordmark */}
        <div
          ref={wordmarkRef}
          className="pointer-events-none absolute inset-0 flex select-none items-center justify-center will-change-[transform,opacity]"
        >
          <span
            className="font-display text-[14vw] font-black leading-none tracking-[0.04em] text-[#111318] sm:text-[13vw]"
            style={{
              textShadow: '0 -1px 0 rgba(255,255,255,0.06), 0 8px 28px rgba(0,0,0,0.95)',
            }}
          >
            PAVAN.DEV
          </span>
        </div>
        {/* Warm Antique-Gold Ignited Rim Glow */}
        <div
          ref={wordmarkGlowRef}
          className="pointer-events-none absolute inset-0 flex select-none items-center justify-center opacity-0 will-change-opacity"
        >
          <span
            className="font-display text-[14vw] font-black leading-none tracking-[0.04em] text-transparent bg-clip-text sm:text-[13vw]"
            style={{
              backgroundImage:
                'linear-gradient(180deg, #fff2c6 0%, #E2C275 50%, #6b4c18 100%)',
              filter: 'drop-shadow(0 0 36px rgba(226,194,117,0.48))',
            }}
          >
            PAVAN.DEV
          </span>
        </div>

        {/* Beat 2 & 3: ~1,500 GPU-friendly Particle Ascension -> Hero Portrait Matrix Canvas */}
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Beat 2 Midpoint: Brief Optical Velocity Pulse (lens warp + subtle chromatic rim + vignette) */}
        <div
          ref={pulseOverlayRef}
          className="pointer-events-none absolute inset-0 opacity-0 will-change-opacity"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(226,194,117,0.16) 0%, rgba(96,224,255,0.08) 38%, rgba(1,1,3,0.72) 100%)',
            boxShadow:
              'inset 3px 0 18px rgba(226,194,117,0.32), inset -3px 0 18px rgba(96,224,255,0.28)',
          }}
        />

        {/* Bottom gradient fade matching exact Hero bottom fade */}
        <div
          ref={bottomFadeRef}
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-56 bg-gradient-to-t from-[#040508] via-[#040508]/60 to-transparent opacity-0"
        />

        {/* Beat 3: Pixel-Matched Hero UI Scramble-Decode Clone */}
        <div
          ref={heroUiRef}
          className="pointer-events-none relative z-10 flex flex-1 flex-col justify-between opacity-0 will-change-opacity"
        >
          {/* Top Bar Meta Clone */}
          <div className="mx-auto flex w-full max-w-7xl items-start justify-between px-4 sm:px-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-white/90 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#d2ff00] shadow-[0_0_8px_#d2ff00]" />
              Open for {PORTFOLIO_DATA.identity.availability}
            </div>
            <div className="hidden text-right font-mono-tech text-[10px] uppercase tracking-[0.2em] text-white/55 md:block">
              <div>{PORTFOLIO_DATA.identity.institution}</div>
              <div className="mt-1 text-[#68e8ff]/80">Double-click portrait to re-scatter</div>
            </div>
          </div>

          {/* Bottom Framing Layout Clone */}
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-8">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <div className="font-display text-5xl font-bold leading-[0.95] tracking-tight text-transparent bg-gradient-to-b from-white via-[#d8def0] to-[#7c88a6] bg-clip-text sm:text-6xl lg:text-7xl">
                  {decodedName || '\u00A0'}
                </div>
                <p className="mt-2 font-serif-accent text-2xl italic text-[#68e8ff] sm:text-3xl">
                  {decodedHeadline || '\u00A0'}
                </p>
                <p className="mt-2 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#b4bcd0]">
                  // {decodedTagline || '\u00A0'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black">
                  Explore Projects
                  <ArrowUpRight className="h-4 w-4" />
                </span>
                <span className="rounded-full border border-white/25 bg-black/50 px-6 py-2.5 text-sm font-medium text-white backdrop-blur-md">
                  Contact
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
