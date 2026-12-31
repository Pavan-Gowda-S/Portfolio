import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export type QualityTier = 1 | 2 | 3;

export interface PerformanceConfig {
  tier: QualityTier;
  isTouch: boolean;
  isMobileViewport: boolean;
  reducedMotion: boolean;
  maxDpr: number;
  antialias: boolean;
  heroParticleCount: number;
  heroPointScale: number;
  loopParticleCount: number;
  postProcessing: 'full' | 'half' | 'none';
  geometrySegments: number;
  enableDynamicShadows: boolean;
  enableSilentLoopWrap: boolean;
  targetFps: number;
}

interface PerformanceContextValue extends PerformanceConfig {
  autoTier: QualityTier;
  forcedTier: QualityTier | null;
  autoDowngraded: boolean;
  setForcedTier: (tier: QualityTier | null) => void;
}

function buildConfig(
  tier: QualityTier,
  isTouch: boolean,
  isMobileViewport: boolean,
  reducedMotion: boolean
): PerformanceConfig {
  if (tier === 3) {
    return {
      tier: 3,
      isTouch,
      isMobileViewport,
      reducedMotion,
      maxDpr: 1.0,
      antialias: false,
      heroParticleCount: 260,
      heroPointScale: 2.1,
      loopParticleCount: 180,
      postProcessing: 'none',
      geometrySegments: 8,
      enableDynamicShadows: false,
      enableSilentLoopWrap: true,
      targetFps: 30,
    };
  }
  if (tier === 2) {
    return {
      tier: 2,
      isTouch,
      isMobileViewport,
      reducedMotion,
      maxDpr: 1.5,
      antialias: true,
      heroParticleCount: 650,
      heroPointScale: 1.45,
      loopParticleCount: 500,
      postProcessing: 'half',
      geometrySegments: 16,
      enableDynamicShadows: false,
      enableSilentLoopWrap: true,
      targetFps: 45,
    };
  }
  return {
    tier: 1,
    isTouch,
    isMobileViewport,
    reducedMotion,
    maxDpr: 2.0,
    antialias: true,
    heroParticleCount: 1800,
    heroPointScale: 1.0,
    loopParticleCount: 1500,
    postProcessing: 'full',
    geometrySegments: 32,
    enableDynamicShadows: true,
    enableSilentLoopWrap: true,
    targetFps: 60,
  };
}

function detectInitialTier(): {
  tier: QualityTier;
  isTouch: boolean;
  isMobileViewport: boolean;
  reducedMotion: boolean;
} {
  if (typeof window === 'undefined') {
    return { tier: 1, isTouch: false, isMobileViewport: false, reducedMotion: false };
  }

  const isMobileViewport = window.innerWidth < 768;
  const isTouch =
    window.matchMedia('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion) {
    return { tier: 3, isTouch, isMobileViewport, reducedMotion };
  }

  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;

  // Lightweight GPU renderer check (disposes temp context immediately!)
  let isSoftwareOrWeakGpu = false;
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
    if (gl && 'getExtension' in gl) {
      const dbg = (gl as WebGLRenderingContext).getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        const rendererStr = String(
          (gl as WebGLRenderingContext).getParameter(dbg.UNMASKED_RENDERER_WEBGL) || ''
        ).toLowerCase();
        if (
          rendererStr.includes('swiftshader') ||
          rendererStr.includes('llvmpipe') ||
          rendererStr.includes('software') ||
          rendererStr.includes('mali-4') ||
          rendererStr.includes('adreno 3') ||
          rendererStr.includes('powervr')
        ) {
          isSoftwareOrWeakGpu = true;
        }
      }
      const lose = (gl as WebGLRenderingContext).getExtension('WEBGL_lose_context');
      lose?.loseContext();
    }
  } catch {
    // Ignore probe errors
  }

  let tier: QualityTier = 1;
  if (isSoftwareOrWeakGpu || cores <= 2 || (mem !== undefined && mem <= 2)) {
    tier = 3;
  } else if (isMobileViewport || isTouch || cores <= 4 || (mem !== undefined && mem <= 4)) {
    tier = 2;
  }

  return { tier, isTouch, isMobileViewport, reducedMotion };
}

const PerformanceContext = createContext<PerformanceContextValue | null>(null);

export function PerformanceProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => detectInitialTier(), []);
  const [autoTier, setAutoTier] = useState<QualityTier>(initial.tier);
  const [forcedTier, setForcedTierState] = useState<QualityTier | null>(null);
  const [autoDowngraded, setAutoDowngraded] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(initial.isMobileViewport);
  const [reducedMotion, setReducedMotion] = useState(initial.reducedMotion);

  const setForcedTier = useCallback((tier: QualityTier | null) => {
    setForcedTierState(tier);
  }, []);

  // Track viewport & reduced-motion media changes cleanly
  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth < 768);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    window.addEventListener('resize', onResize, { passive: true });
    mq.addEventListener('change', onMq);
    return () => {
      window.removeEventListener('resize', onResize);
      mq.removeEventListener('change', onMq);
    };
  }, []);

  // Runtime FPS watchdog: auto-downgrade only if sustained frame rate drops severely
  const lowStreakRef = useRef(0);
  useEffect(() => {
    if (forcedTier !== null || autoTier === 3 || reducedMotion) return;
    let raf = 0;
    let last = performance.now();
    let frameCount = 0;
    let accMs = 0;

    const sample = (now: number) => {
      raf = requestAnimationFrame(sample);
      const dt = now - last;
      last = now;
      if (dt <= 0 || dt > 250 || document.hidden) return;
      accMs += dt;
      frameCount++;

      if (accMs >= 1500) {
        const avgFps = (frameCount * 1000) / accMs;
        frameCount = 0;
        accMs = 0;
        const threshold = autoTier === 1 ? 30 : 22;
        if (avgFps < threshold) {
          lowStreakRef.current += 1;
          if (lowStreakRef.current >= 2) {
            lowStreakRef.current = 0;
            setAutoTier((prev) => (prev < 3 ? ((prev + 1) as QualityTier) : 3));
            setAutoDowngraded(true);
          }
        } else {
          lowStreakRef.current = 0;
        }
      }
    };
    raf = requestAnimationFrame(sample);
    return () => cancelAnimationFrame(raf);
  }, [autoTier, forcedTier, reducedMotion]);

  const effectiveTier = forcedTier ?? autoTier;

  const value = useMemo<PerformanceContextValue>(() => {
    const cfg = buildConfig(effectiveTier, initial.isTouch, isMobileViewport, reducedMotion);
    return {
      ...cfg,
      autoTier,
      forcedTier,
      autoDowngraded,
      setForcedTier,
    };
  }, [effectiveTier, initial.isTouch, isMobileViewport, reducedMotion, autoTier, forcedTier, autoDowngraded, setForcedTier]);

  return <PerformanceContext.Provider value={value}>{children}</PerformanceContext.Provider>;
}

export function usePerformanceTier(): PerformanceContextValue {
  const ctx = useContext(PerformanceContext);
  if (!ctx) {
    throw new Error('usePerformanceTier must be used inside <PerformanceProvider>');
  }
  return ctx;
}
