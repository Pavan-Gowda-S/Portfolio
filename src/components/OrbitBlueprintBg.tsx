import { useEffect, useRef } from 'react';

type SketchFn = (ctx: CanvasRenderingContext2D, r: number, strokeCol: string, alpha: number) => void;

/**
 * 6 unique intricate technical blueprint sketches (Oryzo.ai / Da Vinci inspired, customized for AI/3D/CS!)
 * Each orbits around the center, illuminating cleanly in turn for ~1.4s and igniting with electricity under the cursor!
 */
const SKETCHES: SketchFn[] = [
  // 01: Vitruvian Proportion Circle & Star
  (ctx, r, col, a) => {
    ctx.globalAlpha = a;
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeRect(-r * 0.62, -r * 0.62, r * 1.24, r * 1.24);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.78);
    ctx.lineTo(r * 0.68, r * 0.56);
    ctx.lineTo(-r * 0.68, r * 0.56);
    ctx.closePath();
    ctx.stroke();
    // Compass ticks
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * r * 0.7, Math.sin(ang) * r * 0.7);
      ctx.lineTo(Math.cos(ang) * r * 0.86, Math.sin(ang) * r * 0.86);
      ctx.stroke();
    }
    ctx.fillStyle = col;
    ctx.font = '9px "JetBrains Mono", monospace';
    ctx.fillText('PHI 1.618', -r * 0.5, r * 0.98);
  },

  // 02: Exploded 3D Stacked Layer Discs
  (ctx, r, col, a) => {
    ctx.globalAlpha = a;
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.1;
    const layers = [-r * 0.48, 0, r * 0.48];
    layers.forEach((ly, i) => {
      ctx.beginPath();
      ctx.ellipse(0, ly, r * (0.72 - i * 0.04), r * 0.22, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, ly + 8, r * (0.72 - i * 0.04), r * 0.22, 0, 0, Math.PI);
      ctx.stroke();
    });
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.78);
    ctx.lineTo(0, r * 0.78);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = col;
    ctx.font = '9px "JetBrains Mono", monospace';
    ctx.fillText('LAYER_STACK // Z', -r * 0.55, r * 0.95);
  },

  // 03: Golden Ratio Fibonacci Box & Inscribed Circles
  (ctx, r, col, a) => {
    ctx.globalAlpha = a;
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.1;
    ctx.strokeRect(-r * 0.9, -r * 0.56, r * 1.8, r * 1.12);
    ctx.beginPath();
    ctx.moveTo(r * 0.2, -r * 0.56);
    ctx.lineTo(r * 0.2, r * 0.56);
    ctx.moveTo(r * 0.2, r * 0.08);
    ctx.lineTo(r * 0.9, r * 0.08);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-r * 0.35, 0, r * 0.53, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(r * 0.55, -r * 0.24, r * 0.31, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(r * 0.55, r * 0.32, r * 0.21, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.font = '9px "JetBrains Mono", monospace';
    ctx.fillText('GOLDEN RATIO', -r * 0.85, -r * 0.68);
  },

  // 04: Neural Node Graph / AI Topology
  (ctx, r, col, a) => {
    ctx.globalAlpha = a;
    ctx.strokeStyle = col;
    ctx.fillStyle = col;
    ctx.lineWidth = 1;
    const cols = [-r * 0.72, 0, r * 0.72];
    const counts = [3, 4, 2];
    const nodes: Array<Array<[number, number]>> = cols.map((cx, ci) => {
      const n = counts[ci];
      return Array.from({ length: n }, (_, ni) => [cx, (ni - (n - 1) / 2) * r * 0.42]);
    });
    for (let ci = 0; ci < nodes.length - 1; ci++) {
      for (const p1 of nodes[ci]) {
        for (const p2 of nodes[ci + 1]) {
          ctx.beginPath();
          ctx.moveTo(p1[0], p1[1]);
          ctx.lineTo(p2[0], p2[1]);
          ctx.stroke();
        }
      }
    }
    for (const layer of nodes) {
      for (const p of layer) {
        ctx.beginPath();
        ctx.arc(p[0], p[1], 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.font = '9px "JetBrains Mono", monospace';
    ctx.fillText('NEURAL_NET.V2', -r * 0.58, r * 0.94);
  },

  // 05: Multi-Angle Rotating Disc Projection
  (ctx, r, col, a) => {
    ctx.globalAlpha = a;
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.1;
    const tilts = [0.72, 0.42, 0.18];
    tilts.forEach((ty, i) => {
      const ox = (i - 1) * r * 0.56;
      ctx.beginPath();
      ctx.ellipse(ox, 0, r * 0.28, r * ty * 0.72, i * 0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(ox + 6, 4, r * 0.22, r * ty * 0.54, i * 0.28, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.fillStyle = col;
    ctx.font = '9px "JetBrains Mono", monospace';
    ctx.fillText('ROTATION_SEQ', -r * 0.52, r * 0.85);
  },

  // 06: Isometric Wireframe Tesseract Cube
  (ctx, r, col, a) => {
    ctx.globalAlpha = a;
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.1;
    const drawCube = (s: number) => {
      const dx = s * 0.86;
      const dy = s * 0.48;
      const top = [
        [0, -s],
        [dx, -s + dy],
        [0, -s + 2 * dy],
        [-dx, -s + dy],
      ];
      const bot = top.map(([x, y]) => [x, y + s]);
      ctx.beginPath();
      top.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      bot.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.closePath();
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(top[i][0], top[i][1]);
        ctx.lineTo(bot[i][0], bot[i][1]);
        ctx.stroke();
      }
    };
    drawCube(r * 0.62);
    drawCube(r * 0.34);
    ctx.fillStyle = col;
    ctx.font = '9px "JetBrains Mono", monospace';
    ctx.fillText('MESH // 3D', -r * 0.42, r * 0.94);
  },
];

/**
 * Oryzo.ai-inspired live rotating orbital blueprint engine:
 * - 6 unique technical blueprint sketches orbit continuously around center
 * - Each sketch illuminates brightly in turn (~1.4s dwell focus)
 * - Cursor proximity & velocity inject electric cyan/lime/amber glow (faster = tighter high-voltage arc!)
 * - Crisp Left & Right vertical border blueprint rails framing the hero
 */
export function OrbitBlueprintBg() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pointer = { x: -9999, y: -9999, px: -9999, py: -9999, speed: 0, active: false };

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (pointer.px > -900) {
        const inst = Math.min(60, Math.hypot(nx - pointer.px, ny - pointer.py));
        pointer.speed = Math.max(pointer.speed * 0.85, inst);
      }
      pointer.px = nx;
      pointer.py = ny;
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = nx >= -40 && nx <= rect.width + 40 && ny >= -40 && ny <= rect.height + 40;
    };

    const onLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const t = (now - start) * 0.001;
      const cx = w * 0.5;
      const cy = h * 0.46;
      const orbitRx = Math.min(w * 0.36, 460);
      const orbitRy = Math.min(h * 0.28, 220);

      // Faster cursor = tighter, sharper high-voltage spotlight; slower = wider gentle glow!
      const speedNorm = Math.min(1, pointer.speed / 35);
      const electricRadius = 290 - speedNorm * 135;

      // Subtle dashed orthographic projection crosshairs through center (oryzo.ai signature!)
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 130, 52, 0.12)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      [-64, 64].forEach((off) => {
        ctx.beginPath();
        ctx.moveTo(cx + off, 0);
        ctx.lineTo(cx + off, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, cy + off);
        ctx.lineTo(w, cy + off);
        ctx.stroke();
      });
      ctx.setLineDash([]);
      ctx.restore();

      // Draw FIXED Left & Right Electric Vertical Border Rails
      [26, w - 26].forEach((bx, sideIdx) => {
        ctx.save();
        let borderGlow = 0.22;
        if (pointer.active) {
          const d = Math.abs(pointer.x - bx);
          if (d < electricRadius) {
            borderGlow = Math.max(borderGlow, 0.22 + (1 - d / electricRadius) * 0.78);
          }
        }
        ctx.strokeStyle = borderGlow > 0.45
          ? `rgba(210, 255, 0, ${borderGlow})`
          : `rgba(255, 118, 46, ${borderGlow})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bx, 72);
        ctx.lineTo(bx, h - 24);
        ctx.stroke();

        // Technical tick marks & orbiting node markers along the vertical rails
        for (let ty = 96; ty < h - 40; ty += 36) {
          const tickDist = pointer.active ? Math.hypot(pointer.x - bx, pointer.y - ty) : 999;
          const lit = tickDist < electricRadius ? 1 - tickDist / electricRadius : 0;
          ctx.strokeStyle = lit > 0.2
            ? `rgba(34, 243, 255, ${0.35 + lit * 0.65})`
            : 'rgba(255, 118, 46, 0.24)';
          const len = 5 + lit * 8;
          ctx.beginPath();
          ctx.moveTo(bx - (sideIdx === 0 ? 0 : len), ty);
          ctx.lineTo(bx + (sideIdx === 0 ? len : 0), ty);
          ctx.stroke();
        }
        ctx.restore();
      });

      // === 6 ROTATING ORBITAL BLUEPRINT SKETCHES (each dwells brightly ~1.4s in turn!) ===
      const activeIdx = Math.floor(t / 1.45) % SKETCHES.length;

      SKETCHES.forEach((sketch, i) => {
        const baseAngle = (i / SKETCHES.length) * Math.PI * 2 + t * 0.16;
        const sx = cx + Math.cos(baseAngle) * orbitRx;
        const sy = cy + Math.sin(baseAngle) * orbitRy;

        // Smooth spotlight dwell pulse when this sketch is the featured rotating one
        const isFeatured = i === activeIdx;
        const baseAlpha = isFeatured ? 0.56 : 0.14;

        // Electric cursor ignition boost
        let elec = 0;
        if (pointer.active) {
          const d = Math.hypot(pointer.x - sx, pointer.y - sy);
          if (d < electricRadius) {
            elec = Math.pow(1 - d / electricRadius, 1.4);
          }
        }

        const alpha = Math.min(0.95, baseAlpha + elec * 0.72);
        const col =
          elec > 0.28
            ? '#d2ff00' // electric lime ignition under cursor!
            : isFeatured
            ? '#ff7a33' // warm copper-orange featured glow (oryzo.ai!)
            : '#8c3b1c'; // dim blueprint ember baseline

        ctx.save();
        ctx.translate(sx, sy);
        if (elec > 0.22) {
          ctx.shadowColor = '#d2ff00';
          ctx.shadowBlur = 12 * elec;
        } else if (isFeatured) {
          ctx.shadowColor = '#ff6a2b';
          ctx.shadowBlur = 8;
        }
        sketch(ctx, 56, col, alpha);
        ctx.restore();
      });

      pointer.speed *= 0.88;
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full opacity-90"
      aria-hidden="true"
    />
  );
}
