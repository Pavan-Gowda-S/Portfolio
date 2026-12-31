import { useEffect, useRef } from 'react';

/**
 * Idea #4: Intricate geometric blueprint design on a pure pitch-black background.
 * Stays calm and subtle in the dark — wherever your cursor moves, the geometry glows brightly!
 */
export function GlowGeometryBg() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pointer = { x: -9999, y: -9999, active: false };
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = pointer.x >= -100 && pointer.x <= rect.width + 100 && pointer.y >= -100 && pointer.y <= rect.height + 100;
    };

    window.addEventListener('mousemove', onMove, { passive: true });

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Pure pitch-black base
      ctx.fillStyle = '#020305';
      ctx.fillRect(0, 0, w, h);

      // Subtle radial glow halo beneath cursor
      if (pointer.active) {
        const halo = ctx.createRadialGradient(pointer.x, pointer.y, 10, pointer.x, pointer.y, 310);
        halo.addColorStop(0, 'rgba(210, 255, 0, 0.16)');
        halo.addColorStop(0.45, 'rgba(34, 243, 255, 0.08)');
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, w, h);
      }

      // Draw dense intricate sacred hex + diamond + node geometry
      const step = 64;
      const cols = Math.ceil(w / step) + 1;
      const rows = Math.ceil(h / step) + 1;
      const glowRadius = 260;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * step + (r % 2 === 0 ? 0 : step * 0.5);
          const y = r * step;

          let intensity = 0.08;
          if (pointer.active) {
            const d = Math.hypot(x - pointer.x, y - pointer.y);
            if (d < glowRadius) {
              intensity = Math.max(intensity, 1 - d / glowRadius);
            }
          }

          ctx.save();
          ctx.translate(x, y);

          // Hex outline
          const rad = 24;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
            const px = Math.cos(a) * rad;
            const py = Math.sin(a) * rad;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();

          if (intensity > 0.14) {
            const blendCyan = ((r + c) % 3 === 0);
            ctx.strokeStyle = blendCyan
              ? `rgba(34, 243, 255, ${0.14 + intensity * 0.78})`
              : `rgba(210, 255, 0, ${0.14 + intensity * 0.82})`;
            ctx.lineWidth = 0.7 + intensity * 1.1;
          } else {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
            ctx.lineWidth = 0.6;
          }
          ctx.stroke();

          // Internal star triangle when lit!
          if (intensity > 0.25) {
            ctx.beginPath();
            ctx.moveTo(0, -13);
            ctx.lineTo(12, 9);
            ctx.lineTo(-12, 9);
            ctx.closePath();
            ctx.strokeStyle = `rgba(255, 106, 43, ${intensity * 0.55})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }

          // Center vertex node
          ctx.fillStyle = intensity > 0.25
            ? `rgba(210, 255, 0, ${intensity})`
            : 'rgba(255, 255, 255, 0.12)';
          ctx.beginPath();
          ctx.arc(0, 0, 1.3 + intensity * 1.8, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        }
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />;
}
