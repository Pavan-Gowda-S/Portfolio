import { useEffect, useState } from 'react';
import { perfRegistry, type WebGLStats } from './perfRegistry';
import { usePerformanceTier, type QualityTier } from './PerformanceProvider';

interface HudSnapshot {
  fps: number;
  frameMs: number;
  loops: string[];
  webgl: WebGLStats;
}

/**
 * Zero-overhead dev telemetry HUD — lazy-loaded ONLY when `?perf=1` is present in URL.
 * Samples FPS & WebGL stats every 250ms so the HUD itself never causes render thrashing.
 */
export default function PerfHud() {
  const perf = usePerformanceTier();
  const [snap, setSnap] = useState<HudSnapshot>({
    fps: 0,
    frameMs: 0,
    loops: [],
    webgl: { calls: 0, triangles: 0, textures: 0, geometries: 0, contextCount: 0 },
  });

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let frames = 0;
    let acc = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = now - last;
      last = now;
      if (dt <= 0 || dt > 1000) return;
      frames++;
      acc += dt;

      if (acc >= 250) {
        const frameMs = acc / frames;
        const fps = Math.round(1000 / Math.max(1, frameMs));
        setSnap({
          fps,
          frameMs: Number(frameMs.toFixed(1)),
          loops: Array.from(perfRegistry.activeLoops),
          webgl: perfRegistry.getWebGLStats(),
        });
        frames = 0;
        acc = 0;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const tiers: Array<{ label: string; value: QualityTier | null }> = [
    { label: 'Auto', value: null },
    { label: 'T1', value: 1 },
    { label: 'T2', value: 2 },
    { label: 'T3', value: 3 },
  ];

  const effectiveDpr = Math.min(window.devicePixelRatio || 1, perf.maxDpr);
  const tierTag = perf.forcedTier
    ? '(FORCED)'
    : perf.autoDowngraded
    ? '(AUTO-DOWNGRADED)'
    : '';

  return (
    <aside
      aria-label="Performance telemetry HUD"
      className="pointer-events-auto fixed top-20 left-3 z-[9999] w-[268px] rounded-xl border border-[#E2C275]/45 bg-[#090a0e]/92 p-3 font-mono-tech text-[10px] text-[#e6eaf5] shadow-[0_12px_36px_rgba(0,0,0,0.85)]"
    >
      <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-1.5">
        <span className="font-semibold tracking-[0.18em] text-[#E2C275]">PERF HUD</span>
        <span className={snap.fps >= 45 ? 'text-emerald-400' : snap.fps >= 28 ? 'text-[#E2C275]' : 'text-rose-400'}>
          {snap.fps} FPS · {snap.frameMs}ms
        </span>
      </div>

      <div className="space-y-1 text-[10px] text-[#c6ccdc]">
        <div className="flex justify-between">
          <span className="text-white/50">Tier:</span>
          <span className="text-[#F7DDA0]">
            T{perf.tier} {tierTag}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-white/50">DPR (eff/win):</span>
          <span>
            {effectiveDpr.toFixed(2)} / {(window.devicePixelRatio || 1).toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-white/50">Draw Calls:</span>
          <span className={snap.webgl.calls < 100 ? 'text-emerald-400' : 'text-rose-400'}>
            {snap.webgl.calls} ({snap.webgl.contextCount} ctx)
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-white/50">Triangles:</span>
          <span>{snap.webgl.triangles.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-white/50">Tex / Geo:</span>
          <span>
            {snap.webgl.textures} / {snap.webgl.geometries}
          </span>
        </div>
        <div className="pt-1">
          <span className="text-white/50">Loops ({snap.loops.length}): </span>
          <span className="text-[#E2C275]">
            {snap.loops.length === 0 ? '0 (IDLE)' : snap.loops.join(', ')}
          </span>
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-4 gap-1 border-t border-white/10 pt-2">
        {tiers.map((t) => {
          const active = perf.forcedTier === t.value;
          return (
            <button
              key={t.label}
              type="button"
              onClick={() => perf.setForcedTier(t.value)}
              className={`rounded-sm border py-1 text-[9px] font-semibold uppercase tracking-wider transition ${
                active
                  ? 'border-[#E2C275] bg-[#E2C275]/20 text-[#F7DDA0]'
                  : 'border-white/15 bg-white/[0.04] text-white/70 hover:border-[#E2C275]/50'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
