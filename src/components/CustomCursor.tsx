import { useEffect, useRef, useState } from 'react';
import { DEFAULT_CURSOR_MODE } from '../config/cursorConfig';

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  rot: number;
  vRot: number;
  color: string;
  phase: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  hue: number;
}

interface RibbonPoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  hue: number;
}

const SPARK_COLORS = ['#ffd275', '#22f3ff', '#4ef2b8', '#d2ff00', '#f5f9ff'] as const;
const MAX_SPARKS = 68;

/**
 * 04 · Nebula Spark Dust — minimal 4-point diamond star cursor
 * with a tiny, restrained shimmering pixel-square glitter trail
 * matching the hero pixel-mosaic & obsidian-gold aesthetic.
 * Morphs cleanly into a sleek prism pointer on interactive hover targets.
 */
export function CustomCursor() {
  const tipRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [label, setLabel] = useState<string>('');
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!isFine) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.body.classList.add('custom-cursor-active');

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      if (!canvas) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let lastSpawnX = mx;
    let lastSpawnY = my;
    let lastAngle: number | null = null;
    let turnEnergy = 0;
    let lx = mx;
    let ly = my;
    let raf = 0;
    let lastTime = performance.now();
    const sparks: Spark[] = [];
    const ripples: Ripple[] = [];
    const ribbon: RibbonPoint[] = [];
    const isPrismatic = DEFAULT_CURSOR_MODE === 'prismatic-water';
    let lastRippleAt = 0;
    let prismHue = 190;

    const spawnSpark = (
      x: number,
      y: number,
      vxBase = 0,
      vyBase = 0,
      burst = false,
      boost = 0
    ) => {
      if (prefersReduced || sparks.length >= MAX_SPARKS) return;
      const spread = burst ? 1.55 : 0.48 + boost * 0.42;
      const angle = Math.random() * Math.PI * 2;
      const speed = (burst ? 0.5 : 0.1 + boost * 0.08) + Math.random() * spread;
      const sizeBoost = 1 + boost * 0.45;
      sparks.push({
        x: x + (Math.random() - 0.5) * (burst ? 7 : 9 + boost * 5),
        y: y + (Math.random() - 0.5) * (burst ? 7 : 9 + boost * 5),
        vx: vxBase * -0.065 + Math.cos(angle) * speed,
        vy: vyBase * -0.065 + Math.sin(angle) * speed + (burst ? 0.1 : 0.12),
        size: ((burst ? 3.1 : 2.2) + Math.random() * (burst ? 2.9 : 2.8)) * sizeBoost,
        life: 0,
        maxLife: 0.46 + Math.random() * 0.32 + boost * 0.12,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * (4.8 + boost * 2.5),
        color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
        phase: Math.random() * Math.PI * 2,
      });
    };

    const onMove = (e: MouseEvent) => {
      const dx = e.clientX - lastSpawnX;
      const dy = e.clientY - lastSpawnY;
      const dist = Math.hypot(dx, dy);

      mx = e.clientX;
      my = e.clientY;
      setVisible(true);

      // Turn-reactive glitter trail: normal when roaming straight, intensifies on sharper/frequent turns!
      if (dist > 6) {
        const curAngle = Math.atan2(dy, dx);
        if (lastAngle !== null) {
          let delta = Math.abs(curAngle - lastAngle);
          if (delta > Math.PI) delta = Math.PI * 2 - delta;
          if (delta > 0.22) {
            turnEnergy = Math.min(1, turnEnergy + (delta / Math.PI) * 0.95);
          }
        }
        lastAngle = curAngle;

        const baseCount = dist > 36 ? 2 : 1;
        const turnBonus = turnEnergy > 0.55 ? 2 : turnEnergy > 0.24 ? 1 : 0;
        const count = Math.min(4, baseCount + turnBonus);
        for (let i = 0; i < count; i++) {
          spawnSpark(mx - dx * (i * 0.3), my - dy * (i * 0.3), dx, dy, false, turnEnergy);
        }
        lastSpawnX = mx;
        lastSpawnY = my;

        if (isPrismatic && !prefersReduced) {
          prismHue = (prismHue + dist * 0.45) % 360;
          ribbon.push({ x: mx, y: my, vx: dx, vy: dy, life: 1, hue: prismHue });
          if (ribbon.length > 26) ribbon.shift();

          const nowMs = performance.now();
          if (dist > 14 && nowMs - lastRippleAt > 110 && ripples.length < 10) {
            lastRippleAt = nowMs;
            ripples.push({
              x: mx,
              y: my,
              r: 6,
              maxR: Math.min(72, 34 + dist * 0.7),
              life: 1,
              hue: prismHue,
            });
          }
        }
      }

      const target = e.target as HTMLElement | null;
      const tagged = target?.closest('[data-cursor]') as HTMLElement | null;
      const interactive = target?.closest('a, button, [role="button"], input, textarea');

      if (tagged) {
        setLabel(tagged.dataset.cursor || '');
        setHovering(true);
      } else if (interactive) {
        setLabel('');
        setHovering(true);
      } else {
        setLabel('');
        setHovering(false);
      }
    };

    const onDown = (e: MouseEvent) => {
      setPressed(true);
      // Small restrained celebratory micro-spark burst on click
      for (let i = 0; i < 6; i++) {
        spawnSpark(e.clientX, e.clientY, 0, 0, true);
      }
      if (isPrismatic && !prefersReduced) {
        ripples.push({ x: e.clientX, y: e.clientY, r: 8, maxR: 88, life: 1, hue: prismHue });
      }
    };

    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Calmly decay turn energy back to normal when roaming freely or moving straight
      turnEnergy *= Math.exp(-2.8 * dt);

      // Exact zero-lag tip placement
      if (tipRef.current) {
        tipRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      }

      // Softly damped floating badge position
      lx += (mx - lx) * 0.2;
      ly += (my - ly) * 0.2;
      if (labelRef.current) {
        labelRef.current.style.transform = `translate3d(${lx + 18}px, ${ly + 14}px, 0)`;
      }

      // Draw tiny shimmering square glitters (+ optional restrained prismatic water layer)
      if (ctx && canvas) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        if (isPrismatic && !prefersReduced) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';

          // 1) Restrained prismatic rainbow fluid ribbon
          for (let i = ribbon.length - 1; i >= 0; i--) {
            const pt = ribbon[i];
            pt.life -= dt * 2.4;
            if (pt.life <= 0) {
              ribbon.splice(i, 1);
              continue;
            }
            if (i > 0) {
              const prev = ribbon[i - 1];
              const a = pt.life * 0.22;
              const width = 2.0 + pt.life * 9.0;
              ctx.strokeStyle = `hsla(${pt.hue}, 82%, 68%, ${a})`;
              ctx.lineWidth = width;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(prev.x, prev.y);
              ctx.lineTo(pt.x, pt.y);
              ctx.stroke();

              // Delicate offset secondary spectral refraction thread
              ctx.strokeStyle = `hsla(${(pt.hue + 52) % 360}, 78%, 72%, ${a * 0.55})`;
              ctx.lineWidth = width * 0.45;
              ctx.beginPath();
              ctx.moveTo(prev.x + 2, prev.y - 2);
              ctx.lineTo(pt.x + 2, pt.y - 2);
              ctx.stroke();
            }
          }

          // 2) Subtle concentric seawater ripple rings
          for (let i = ripples.length - 1; i >= 0; i--) {
            const rp = ripples[i];
            rp.life -= dt * 1.45;
            if (rp.life <= 0) {
              ripples.splice(i, 1);
              continue;
            }
            const progress = 1 - rp.life;
            const radius = rp.r + (rp.maxR - rp.r) * (1 - Math.pow(1 - progress, 2.2));
            const alpha = rp.life * rp.life * 0.26;
            ctx.strokeStyle = `hsla(${rp.hue}, 65%, 76%, ${alpha})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(rp.x, rp.y, radius, 0, Math.PI * 2);
            ctx.stroke();

            // Faint inner caustic ring
            if (radius > 16) {
              ctx.strokeStyle = `hsla(${(rp.hue + 40) % 360}, 70%, 82%, ${alpha * 0.45})`;
              ctx.lineWidth = 0.7;
              ctx.beginPath();
              ctx.arc(rp.x, rp.y, radius * 0.68, 0, Math.PI * 2);
              ctx.stroke();
            }
          }

          ctx.restore();
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.life += dt;
          if (s.life >= s.maxLife) {
            sparks.splice(i, 1);
            continue;
          }
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.94;
          s.vy *= 0.94;
          s.rot += s.vRot * dt;

          const t = s.life / s.maxLife;
          const twinkle = 0.65 + 0.35 * Math.sin(now * 0.02 + s.phase);
          const alpha = (1 - t) * (1 - t * 0.4) * 0.85 * twinkle;
          const sz = s.size * (1 - t * 0.35);

          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.rotate(s.rot);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = s.color;
          ctx.shadowColor = s.color;
          ctx.shadowBlur = 6;
          ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
          ctx.restore();
        }
      }

      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('mouseup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(loop);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[95] hidden md:block" aria-hidden="true">
      {/* Lightweight micro-glitter square particle canvas */}
      <canvas ref={canvasRef} className="fixed inset-0 h-full w-full" />

      {/* Minimal 4-point diamond star / sleek prism arrow tip */}
      <div
        ref={tipRef}
        className={`fixed top-0 left-0 will-change-transform transition-opacity duration-150 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className={`transition-transform duration-150 ${
            pressed ? 'scale-75' : hovering ? 'scale-105' : 'scale-100'
          }`}
          style={{
            marginLeft: hovering ? '-4px' : '-12px',
            marginTop: hovering ? '-4px' : '-12px',
          }}
        >
          {hovering ? (
            /* Sleek crisp prism pointer on interactive hover (+20% size) */
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              style={{
                filter: 'drop-shadow(0 0 9px rgba(34, 243, 255, 0.6))',
              }}
            >
              <defs>
                <linearGradient id="nebulaArrowGrad" x1="2" y1="2" x2="20" y2="20" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="55%" stopColor="#22f3ff" />
                  <stop offset="100%" stopColor="#d2ff00" />
                </linearGradient>
              </defs>
              <path
                d="M4 3L19.5 11.2L12.2 13.4L9.2 20.5L4 3Z"
                fill="url(#nebulaArrowGrad)"
                stroke="#040508"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            /* Minimal pearlescent 4-point diamond star tip (+20% size) */
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              style={{
                filter: 'drop-shadow(0 0 7px rgba(255, 210, 117, 0.72)) drop-shadow(0 0 12px rgba(34, 243, 255, 0.34))',
              }}
            >
              <path
                d="M12 1.5C12.8 7.5 16.5 11.2 22.5 12C16.5 12.8 12.8 16.5 12 22.5C11.2 16.5 7.5 12.8 1.5 12C7.5 11.2 11.2 7.5 12 1.5Z"
                fill="#ffffff"
              />
              <circle cx="12" cy="12" r="2.3" fill="#ffd275" />
            </svg>
          )}
        </div>
      </div>

      {/* Tiny frosted label badge only when hovering elements with data-cursor */}
      {visible && label && (
        <div
          ref={labelRef}
          className="fixed top-0 left-0 rounded-full border border-[#22f3ff]/55 bg-[#070a10]/85 px-2.5 py-0.5 font-mono-tech text-[9px] font-semibold uppercase tracking-[0.16em] text-[#eef6ff] shadow-[0_0_16px_rgba(34,243,255,0.28)] backdrop-blur-sm will-change-transform"
        >
          {label}
        </div>
      )}
    </div>
  );
}
