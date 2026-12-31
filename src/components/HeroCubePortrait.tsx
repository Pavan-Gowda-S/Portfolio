import { useEffect, useRef } from 'react';
import { usePerformanceTier } from '../perf/PerformanceProvider';
import { perfRegistry } from '../perf/perfRegistry';
import { useInViewport } from '../perf/useInViewport';
import { sanctumAudio } from '../audio/SanctumAudioEngine';

interface MosaicTile {
  tx: number;
  ty: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  r: number;
  g: number;
  b: number;
  v: number;
  delay: number;
  twinklePhase: number;
  goldEnergy: number;
}

interface BgTile {
  x: number;
  y: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  sz: number;
  alpha: number;
  col: string;
  phase: number;
  goldEnergy: number;
}

interface HeroCubePortraitProps {
  photoSrc: string;
  startFormation: boolean;
}

// 06 · Prism Cyan-Violet Split — uniform ramp from shadows to brights (zero hard seams!)
const STOPS: Array<[number, [number, number, number]]> = [
  [0.0, [0, 0, 0]],
  [0.14, [24, 12, 48]],
  [0.34, [82, 46, 168]],
  [0.58, [96, 134, 232]],
  [0.8, [96, 224, 255]],
  [1.0, [240, 244, 255]],
];

function sampleRamp(t: number): [number, number, number] {
  const v = Math.max(0, Math.min(1, t));
  for (let i = 0; i < STOPS.length - 1; i++) {
    const [t0, c0] = STOPS[i];
    const [t1, c1] = STOPS[i + 1];
    if (v <= t1) {
      const f = (v - t0) / Math.max(1e-6, t1 - t0);
      return [
        Math.round(c0[0] + (c1[0] - c0[0]) * f),
        Math.round(c0[1] + (c1[1] - c0[1]) * f),
        Math.round(c0[2] + (c1[2] - c0[2]) * f),
      ];
    }
  }
  return STOPS[STOPS.length - 1][1];
}

/**
 * Uniform full-bleed 06 · Prism Cyan-Violet Split mosaic portrait.
 * - ONE smooth continuous tone curve (no rectangular box or seam!)
 * - Dense scattered background square field across entire hero
 * - Velocity-reactive "wave + gold rush" ripple when shaking cursor left/right
 */
export function HeroCubePortrait({ photoSrc, startFormation }: HeroCubePortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startTimeRef = useRef<number>(0);
  const startedRef = useRef<boolean>(false);
  const perf = usePerformanceTier();
  const isActive = useInViewport(canvasRef, { rootMargin: '150px 0px' });
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;

  useEffect(() => {
    if (startFormation && !startedRef.current) {
      startedRef.current = true;
      startTimeRef.current = performance.now();
    }
  }, [startFormation]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = photoSrc;

    let tiles: MosaicTile[] = [];
    let bgTiles: BgTile[] = [];
    let cw = 0;
    let ch = 0;
    let raf = 0;

    const pointer = {
      x: -9999,
      y: -9999,
      px: -9999,
      py: -9999,
      vx: 0,
      vy: 0,
      speed: 0,
      active: false,
    };

    const buildScene = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, perf.maxDpr);
      cw = Math.max(320, parent.clientWidth);
      ch = Math.max(520, parent.clientHeight);
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Dense background square field across entire hero (left, right, behind photo!)
      bgTiles = [];
      const bgStep = cw < 640 ? 20 : 24;
      for (let by = 12; by < ch - 8; by += bgStep) {
        for (let bx = 12; bx < cw - 8; bx += bgStep) {
          if (Math.random() > 0.52) continue;
          const pick = Math.random();
          const col = pick > 0.62 ? '88, 224, 255' : pick > 0.25 ? '148, 102, 240' : '255, 200, 96';
          bgTiles.push({
            x: bx + (Math.random() - 0.5) * 8,
            y: by + (Math.random() - 0.5) * 8,
            ox: 0,
            oy: 0,
            vx: 0,
            vy: 0,
            sz: Math.random() > 0.78 ? 3.5 : Math.random() > 0.35 ? 2.4 : 1.5,
            alpha: 0.08 + Math.random() * 0.22,
            col,
            phase: Math.random() * Math.PI * 2,
            goldEnergy: 0,
          });
        }
      }

      if (!img.complete || img.naturalWidth === 0) return;

      // Enlarged portrait framing (uniform processing top to bottom!)
      const cell = cw < 640 ? 5 : 6;
      const gap = 1;
      const boxH = Math.floor(ch * 0.99);
      const boxW = Math.min(Math.floor(cw * 0.96), Math.floor(boxH * 0.94));
      const cols = Math.max(48, Math.floor(boxW / cell));
      const rows = Math.max(58, Math.floor(boxH / cell));

      const off = document.createElement('canvas');
      off.width = cols;
      off.height = rows;
      const octx = off.getContext('2d');
      if (!octx) return;

      const srcAr = img.naturalWidth / img.naturalHeight;
      const dstAr = cols / rows;
      let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
      if (srcAr > dstAr) {
        sw = img.naturalHeight * dstAr;
        sx = (img.naturalWidth - sw) * 0.5;
      } else {
        sh = img.naturalWidth / dstAr;
        sy = Math.max(0, (img.naturalHeight - sh) * 0.06);
      }

      octx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
      const data = octx.getImageData(0, 0, cols, rows).data;

      const ox = (cw - cols * cell) * 0.5;
      const oy = ch - rows * cell;

      tiles = [];
      for (let ry = 0; ry < rows; ry++) {
        for (let rx = 0; rx < cols; rx++) {
          const i = (ry * cols + rx) * 4;
          const rawLum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;

          const nx = (rx / Math.max(1, cols - 1)) * 2 - 1;
          const ny = ry / Math.max(1, rows - 1);

          // Pure UNIFORM soft edge fade (zero hard boxes or horizontal cutoffs!)
          const sideFade = Math.max(0, 1 - Math.max(0, (Math.abs(nx) - 0.68) / 0.32));
          const topFade = Math.max(0, 1 - Math.max(0, (0.05 - ny) / 0.05));

          // ONE single smooth gamma curve across hair, face, neck, collar, and jacket!
          const vRaw = Math.pow(rawLum, 0.86) * 1.12;
          const v = Math.min(0.96, vRaw) * sideFade * topFade;

          // Keep even subtle dark fabric folds visible cleanly without clipping shadows
          if (v < 0.045) continue;

          const [br, bg, bb] = sampleRamp(v);
          const jitter = 0.84 + Math.random() * 0.28;
          const sideShift = nx * 16;
          const r = Math.max(0, Math.min(255, Math.round((br - sideShift * 0.4) * jitter)));
          const g = Math.max(0, Math.min(255, Math.round((bg + Math.max(0, sideShift) * 0.32) * jitter)));
          const b = Math.max(0, Math.min(255, Math.round((bb + sideShift * 0.4) * jitter)));

          const tx = ox + rx * cell + cell * 0.5;
          const ty = oy + ry * cell + cell * 0.5;

          const scatterAngle = Math.random() * Math.PI * 2;
          const scatterDist = Math.max(cw, ch) * (0.28 + Math.random() * 0.6);
          const startX = tx + Math.cos(scatterAngle) * scatterDist;
          const startY = ty + Math.sin(scatterAngle) * scatterDist;

          const size = Math.max(1.8, (cell - gap) * (0.42 + v * 0.6));
          const distFromCenter = Math.hypot(nx, (ny - 0.36) * 1.15);

          tiles.push({
            tx,
            ty,
            x: startX,
            y: startY,
            vx: 0,
            vy: 0,
            size,
            r,
            g,
            b,
            v,
            delay: distFromCenter * 460 + Math.random() * 420,
            twinklePhase: Math.random() * Math.PI * 2,
            goldEnergy: 0,
          });
        }
      }
    };

    img.onload = buildScene;
    const onResize = () => buildScene();
    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (pointer.px > -900) {
        const dx = nx - pointer.px;
        const dy = ny - pointer.py;
        pointer.vx = pointer.vx * 0.45 + dx * 0.55;
        pointer.vy = pointer.vy * 0.45 + dy * 0.55;
        const instSpeed = Math.min(55, Math.hypot(dx, dy));
        pointer.speed = Math.max(pointer.speed * 0.85, instSpeed);
      }
      pointer.px = nx;
      pointer.py = ny;
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = nx >= -30 && nx <= rect.width + 30 && ny >= -30 && ny <= rect.height + 30;
    };
    const onLeave = () => {
      pointer.active = false;
      pointer.px = -9999;
      pointer.py = -9999;
    };
    const triggerScatter = () => {
      sanctumAudio.playPortraitScatter();
      window.setTimeout(() => sanctumAudio.playPortraitReassemble(), 620);
      for (const t of tiles) {
        const a = Math.random() * Math.PI * 2;
        const kick = 14 + Math.random() * 34;
        t.vx += Math.cos(a) * kick;
        t.vy += Math.sin(a) * kick;
        t.goldEnergy = 0.85;
      }
      startTimeRef.current = performance.now();
    };

    const onDoubleClick = () => triggerScatter();
    const onPandaScatter = () => triggerScatter();
    const onTapScatter = (e: PointerEvent) => {
      if (perf.isTouch || e.pointerType === 'touch') triggerScatter();
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    canvas.addEventListener('dblclick', onDoubleClick);
    canvas.addEventListener('pointerdown', onTapScatter);
    window.addEventListener('pavan:scatter-portrait', onPandaScatter);

    const draw = (now: number) => {
      if (!isActiveRef.current) {
        perfRegistry.markLoopIdle('hero-particles');
        raf = requestAnimationFrame(draw);
        return;
      }
      perfRegistry.markLoopActive('hero-particles');
      ctx.clearRect(0, 0, cw, ch);

      const bg = ctx.createRadialGradient(cw * 0.5, ch * 0.4, 50, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.72);
      bg.addColorStop(0, '#0a0d16');
      bg.addColorStop(0.58, '#04050a');
      bg.addColorStop(1, '#010103');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, cw, ch);

      const sec = now * 0.001;
      // Normalize cursor shake intensity (0 calm hover -> 1 fast left/right shake!)
      const shake = Math.min(1, pointer.speed / 28);
      const bgWaveRadius = 110 + shake * 170;
      const portraitWaveRadius = (cw < 640 ? 28 : 36) + shake * 68;

      // Dense background square field with "Gold Rush" velocity wave!
      for (const bt of bgTiles) {
        if (pointer.active) {
          const dx = (bt.x + bt.ox) - pointer.x;
          const dy = (bt.y + bt.oy) - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < bgWaveRadius && d > 0.01) {
            const f = 1 - d / bgWaveRadius;
            // Swirl & drift along cursor shake velocity
            bt.vx += pointer.vx * f * 0.045 + (dx / d) * f * 0.35;
            bt.vy += pointer.vy * f * 0.045 + (dy / d) * f * 0.35;
            bt.goldEnergy = Math.min(1, bt.goldEnergy + f * (0.28 + shake * 0.65));
          }
        }
        bt.vx += -bt.ox * 0.06;
        bt.vy += -bt.oy * 0.06;
        bt.vx *= 0.84;
        bt.vy *= 0.84;
        bt.ox += bt.vx;
        bt.oy += bt.vy;
        bt.goldEnergy *= 0.94;

        const a = Math.min(0.95, bt.alpha + bt.goldEnergy * 0.72 + Math.sin(sec * 1.4 + bt.phase) * 0.04);
        if (bt.goldEnergy > 0.16) {
          // Sparkling golden rush!
          ctx.fillStyle = `rgba(255, ${Math.round(196 + bt.goldEnergy * 45)}, ${Math.round(68 + bt.goldEnergy * 80)}, ${a})`;
        } else {
          ctx.fillStyle = `rgba(${bt.col}, ${a})`;
        }
        const s = bt.sz + bt.goldEnergy * 1.8;
        ctx.fillRect(bt.x + bt.ox - s * 0.5, bt.y + bt.oy - s * 0.5, s, s);
      }

      const activeStart = startedRef.current ? startTimeRef.current : now + 999999;
      const elapsed = now - activeStart;

      if (!startedRef.current) {
        canvas.dataset.state = 'idle';
      } else if (elapsed < 2900) {
        canvas.dataset.state = 'gathering';
      } else {
        canvas.dataset.state = 'formed';
      }

      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i];
        const canGather = startedRef.current && elapsed >= t.delay;

        if (canGather) {
          t.vx += (t.tx - t.x) * 0.135;
          t.vy += (t.ty - t.y) * 0.135;
        }

        if (pointer.active) {
          const dx = t.x - pointer.x;
          const dy = t.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < portraitWaveRadius && dist > 0.01) {
            const force = 1 - dist / portraitWaveRadius;
            // Reduced by ~40% on the portrait only (background gold-rush stays 100%)
            const radialPush = force * force * (1.0 + shake * 0.84);
            const waveDriftX = pointer.vx * force * (0.084 + shake * 0.132);
            const waveDriftY = pointer.vy * force * (0.084 + shake * 0.132);
            t.vx += (dx / dist) * radialPush + waveDriftX;
            t.vy += (dy / dist) * radialPush + waveDriftY;
            t.goldEnergy = Math.min(1, t.goldEnergy + force * (0.11 + shake * 0.39));
          }
        }

        t.vx *= 0.79;
        t.vy *= 0.79;
        t.x += t.vx;
        t.y += t.vy;
        t.goldEnergy *= 0.93;

        const twinkle = t.v > 0.68 ? 0.94 + 0.08 * Math.sin(sec * 2.2 + t.twinklePhase) : 1;
        const s = t.size * (t.goldEnergy > 0.08 ? 1 + t.goldEnergy * 0.18 : 1);

        if (t.goldEnergy > 0.14) {
          // Cool Prism Cyan-Violet / Ice-White shimmer ONLY on photo (no yellow on face!)
          const ge = t.goldEnergy * 0.45;
          const mixR = Math.min(255, Math.round(t.r * (1 - ge) + 175 * ge));
          const mixG = Math.min(255, Math.round(t.g * (1 - ge) + 232 * ge));
          const mixB = Math.min(255, Math.round(t.b * (1 - ge) + 255 * ge));
          ctx.fillStyle = `rgb(${mixR}, ${mixG}, ${mixB})`;
        } else {
          ctx.fillStyle = `rgb(${Math.min(255, Math.round(t.r * twinkle))}, ${Math.min(255, Math.round(t.g * twinkle))}, ${Math.min(255, Math.round(t.b * twinkle))})`;
        }

        ctx.fillRect(t.x - s * 0.5, t.y - s * 0.5, s, s);
      }

      // Smooth velocity decay
      pointer.vx *= 0.82;
      pointer.vy *= 0.82;
      pointer.speed *= 0.88;

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      perfRegistry.markLoopIdle('hero-particles');
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      canvas.removeEventListener('dblclick', onDoubleClick);
      canvas.removeEventListener('pointerdown', onTapScatter);
      window.removeEventListener('pavan:scatter-portrait', onPandaScatter);
    };
  }, [photoSrc, perf.maxDpr, perf.isTouch]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      data-state="idle"
      aria-label="Full-screen interactive uniform Prism Cyan-Violet mosaic portrait of Pavan Gowda S with gold-rush velocity wave"
      className="pointer-events-auto absolute inset-0 h-full w-full"
    />
  );
}
