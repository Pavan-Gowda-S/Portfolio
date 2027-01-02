import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Menu, VolumeX, X } from 'lucide-react';
import { PORTFOLIO_DATA, type ProjectItem } from './data/portfolio';
import { soundEngine, sanctumAudio } from './lib/sound';
import { usePerformanceTier } from './perf/PerformanceProvider';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { HeroCubePortrait } from './components/HeroCubePortrait';
import { RedPandaCompanion } from './components/RedPandaCompanion';
import { HoysalaPillars } from './components/HoysalaPillars';
import { ProjectModal } from './components/ProjectModal';
import { WebGLErrorBoundary } from './components/WebGLErrorBoundary';

// Lazy-loaded below-the-fold sections for sub-2s critical path paint!
const GeometrySplitSection = lazy(() =>
  import('./components/GeometrySplitSection').then((m) => ({ default: m.GeometrySplitSection }))
);
const AboutSection = lazy(() =>
  import('./components/AboutSection').then((m) => ({ default: m.AboutSection }))
);
const ProjectsOrbitalCarousel = lazy(() =>
  import('./components/ProjectsOrbitalCarousel').then((m) => ({ default: m.ProjectsOrbitalCarousel }))
);
const SkillsKeyboard3D = lazy(() =>
  import('./components/SkillsKeyboard3D').then((m) => ({ default: m.SkillsKeyboard3D }))
);
const JourneyChronometerSection = lazy(() =>
  import('./components/JourneyChronometerSection').then((m) => ({ default: m.JourneyChronometerSection }))
);
const WinsMedallionsSection = lazy(() =>
  import('./components/WinsMedallionsSection').then((m) => ({ default: m.WinsMedallionsSection }))
);
const ContactCommandSection = lazy(() =>
  import('./components/ContactCommandSection').then((m) => ({ default: m.ContactCommandSection }))
);
const InfiniteLoopBridge = lazy(() =>
  import('./components/InfiniteLoopBridge').then((m) => ({ default: m.InfiniteLoopBridge }))
);

// Strictly URL-gated telemetry HUD (0 bytes downloaded for normal visitors!)
const PerfHud = lazy(() => import('./perf/PerfHud'));

gsap.registerPlugin(ScrollTrigger);

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'achievements', label: 'Wins' },
  { id: 'contact', label: 'Contact' },
];

/** Height-reserved obsidian placeholder preventing CLS while async section chunks hydrate */
function SectionSkeleton({ heightClass }: { heightClass: string }) {
  return (
    <div
      className={`w-full border-t border-[#E2C275]/10 bg-[#050609] ${heightClass}`}
      aria-hidden="true"
    />
  );
}

export default function App() {
  const perf = usePerformanceTier();
  const [loaded, setLoaded] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [activeNav, setActiveNav] = useState('home');
  const [scrollPct, setScrollPct] = useState(0);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [loopNavOverride, setLoopNavOverride] = useState<'home' | 'contact' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const showPerfHud = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('perf') === '1';
  }, []);

  // Sync quality tier, auto-unlock AudioContext on first gesture, and reflect state in Navbar equalizer
  useEffect(() => {
    sanctumAudio.setQualityTier(perf.tier);
  }, [perf.tier]);

  useEffect(() => {
    const unsub = sanctumAudio.subscribe(setSoundOn);
    sanctumAudio.installAutoUnlock();
    return unsub;
  }, []);

  useEffect(() => {
    sanctumAudio.setSectionMood(activeNav);
  }, [activeNav]);

  const lenisRef = useRef<Lenis | null>(null);
  const loopLockRef = useRef(false);

  const handleWrapToTop = useCallback(() => {
    if (loopLockRef.current || selectedProject || !perf.enableSilentLoopWrap) return;
    loopLockRef.current = true;
    sanctumAudio.updateLoopBridgeAudio(0);
    const lenis = lenisRef.current;
    if (lenis) {
      // Clear any residual wheel momentum cleanly before instant wrap
      lenis.stop();
      lenis.scrollTo(0, { immediate: true, force: true });
      window.scrollTo({ top: 0, behavior: 'instant' });
      lenis.start();
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    ScrollTrigger.update();
    setLoopNavOverride(null);
    setActiveNav('home');
    setScrollPct(0);
    window.setTimeout(() => {
      loopLockRef.current = false;
    }, 260);
  }, [selectedProject, perf.enableSilentLoopWrap]);

  const handleLoopNavSwitch = useCallback((sec: 'home' | 'contact' | null) => {
    setLoopNavOverride(sec);
    if (sec) setActiveNav(sec);
  }, []);

  const handleLoaded = useCallback(() => {
    setLoaded(true);
    setTimeout(() => ScrollTrigger.refresh(), 180);
  }, []);

  // Lookahead prefetch of below-the-fold chunks during idle time after Hero paint
  useEffect(() => {
    if (!loaded) return;
    const prefetch = () => {
      void import('./components/GeometrySplitSection');
      void import('./components/AboutSection');
      void import('./components/ProjectsOrbitalCarousel');
      void import('./components/SkillsKeyboard3D');
      void import('./components/JourneyChronometerSection');
      void import('./components/WinsMedallionsSection');
      void import('./components/ContactCommandSection');
      void import('./components/InfiniteLoopBridge');
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(prefetch, { timeout: 1200 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(prefetch, 400);
    return () => window.clearTimeout(t);
  }, [loaded]);

  // Native-respecting Lenis smooth scroll (disabled on touch/reducedMotion — zero scroll hijacking!)
  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const y = window.scrollY;
      setScrollPct(Math.min(1, Math.max(0, y / max)) * 100);

      if (!loopNavOverride) {
        for (let i = NAV_ITEMS.length - 1; i >= 0; i--) {
          const sec = document.getElementById(NAV_ITEMS[i].id);
          if (sec) {
            const rect = sec.getBoundingClientRect();
            if (rect.top <= window.innerHeight * 0.4) {
              setActiveNav(NAV_ITEMS[i].id);
              break;
            }
          }
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    if (perf.reducedMotion || perf.isTouch) {
      return () => window.removeEventListener('scroll', onScroll);
    }

    const lenis = new Lenis({
      duration: 1.12,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tickerCb = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tickerCb);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.removeEventListener('scroll', onScroll);
      gsap.ticker.remove(tickerCb);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [loaded, loopNavOverride, perf.reducedMotion, perf.isTouch]);

  // Pause Lenis cleanly while ProjectModal is open so wheel scrolls only the modal
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (selectedProject) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [selectedProject]);

  // Subtle section entrance reveals
  useEffect(() => {
    if (!loaded || perf.reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal-up').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.78,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });
    });
    return () => ctx.revert();
  }, [loaded, perf.reducedMotion]);

  const jumpTo = (id: string) => {
    setMobileMenuOpen(false);
    const navIdx = NAV_ITEMS.findIndex((n) => n.id === id);
    soundEngine.nav(navIdx >= 0 ? navIdx : 0);
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -20, duration: 1.05 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative min-h-screen-dvh w-full overflow-x-clip bg-[#040508] text-[#eef0f6]">
      {/* Global atmospheric overlays */}
      <div className="grain-overlay" aria-hidden="true" />
      <CustomCursor />
      <RedPandaCompanion />
      <WebGLErrorBoundary>
        <HoysalaPillars />
      </WebGLErrorBoundary>

      {/* URL-gated dev telemetry HUD (`?perf=1`) */}
      {showPerfHud && (
        <Suspense fallback={null}>
          <PerfHud />
        </Suspense>
      )}

      {/* Minimal Fixed Antique-Gold Loop Progress Ring */}
      <button
        type="button"
        onClick={() => jumpTo('home')}
        aria-label="Scroll progress — click to return to top"
        className="fixed right-4 bottom-4 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-[#E2C275]/25 bg-[#090a0d]/85 transition hover:border-[#E2C275]/65 sm:right-5 sm:bottom-5"
      >
        <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90" aria-hidden="true">
          <circle
            cx="18"
            cy="18"
            r="15"
            fill="none"
            stroke="rgba(226,194,117,0.16)"
            strokeWidth="2"
          />
          <circle
            cx="18"
            cy="18"
            r="15"
            fill="none"
            stroke="#E2C275"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 15}
            strokeDashoffset={(1 - Math.min(1, Math.max(0, scrollPct / 100))) * 2 * Math.PI * 15}
          />
        </svg>
        <span className="absolute font-mono-tech text-[8px] font-semibold text-[#E2C275]">
          {Math.round(scrollPct)}
        </span>
      </button>

      {/* Preloader */}
      {!loaded && <Preloader onDone={handleLoaded} />}

      {/* Fixed Architectural Navigation Banner */}
      <header className="fixed top-0 right-0 left-0 z-50 border-b border-[#E2C275]/15 bg-[#040508]/88 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
          <button
            onClick={() => jumpTo('home')}
            onMouseEnter={() => soundEngine.hover()}
            className="group flex min-h-[48px] items-center gap-2.5 text-left"
            aria-label="Go to top"
          >
            <img
              src="/logo-pg.png"
              alt="Pavan Gowda S PG Monogram"
              width={36}
              height={36}
              className="h-9 w-9 object-contain drop-shadow-[0_0_8px_rgba(226,194,117,0.22)] transition duration-150 group-hover:scale-105 group-hover:drop-shadow-[0_0_16px_rgba(226,194,117,0.55)]"
            />
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.22em] text-white transition group-hover:text-[#F7DDA0]">
              Pavan<span className="text-[#E2C275]/65">.dev</span>
            </span>
          </button>

          {/* Machined Obsidian Capsule Nav Rail */}
          <nav
            aria-label="Main"
            className="hidden items-center gap-1 rounded-full border border-[#E2C275]/18 bg-[#0b0c11]/90 p-1 shadow-[inset_0_2px_8px_rgba(0,0,0,0.88),0_1px_0_rgba(226,194,117,0.08)] md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => jumpTo(item.id)}
                  onMouseEnter={() => soundEngine.hover()}
                  className={`group relative flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono-tech text-[11px] font-medium uppercase tracking-[0.14em] transition-all duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#E2C275] ${
                    isActive
                      ? 'border-[#E2C275]/60 bg-gradient-to-b from-[#282115] to-[#14110b] text-[#FFF0C2] shadow-[0_0_16px_rgba(226,194,117,0.2),inset_0_1px_0_rgba(255,244,214,0.3)]'
                      : 'border-transparent text-[#a3aab8] hover:border-[#E2C275]/28 hover:bg-[#171512] hover:text-[#F7DDA0]'
                  }`}
                >
                  <span
                    className={`h-1 w-1 rotate-45 transition-all duration-150 ${
                      isActive
                        ? 'bg-[#E2C275] opacity-100 shadow-[0_0_6px_rgba(226,194,117,0.9)]'
                        : 'bg-[#E2C275]/50 opacity-0 group-hover:opacity-100'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {/* Tactile Audio Toggle Pill with Live Equalizer Indicator */}
            <button
              onClick={() => setSoundOn(soundEngine.toggle())}
              onMouseEnter={() => soundEngine.hover()}
              aria-label={soundOn ? 'Mute interface audio' : 'Enable interface audio'}
              className={`flex h-10 items-center gap-2 rounded-full border px-3 font-mono-tech text-[10px] font-medium uppercase tracking-[0.16em] transition-all duration-150 ${
                soundOn
                  ? 'border-[#E2C275]/80 bg-gradient-to-b from-[#272013] to-[#12100b] text-[#FFF0C2] shadow-[0_0_18px_rgba(226,194,117,0.28),inset_0_1px_0_rgba(255,244,214,0.35)]'
                  : 'border-white/15 bg-[#0b0c11] text-[#b4bac7] hover:border-[#E2C275]/45 hover:text-[#F7DDA0]'
              }`}
            >
              {soundOn ? (
                <>
                  <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
                    <span className="sanctum-eq-bar h-full w-[2px] rounded-full bg-[#E2C275]" style={{ animationDelay: '0ms' }} />
                    <span className="sanctum-eq-bar h-full w-[2px] rounded-full bg-[#FFF0C2]" style={{ animationDelay: '180ms' }} />
                    <span className="sanctum-eq-bar h-full w-[2px] rounded-full bg-[#E2C275]" style={{ animationDelay: '340ms' }} />
                    <span className="sanctum-eq-bar h-full w-[2px] rounded-full bg-[#A6894B]" style={{ animationDelay: '120ms' }} />
                  </span>
                  <span className="hidden lg:inline">Sound On</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">Sound</span>
                </>
              )}
            </button>

            <button
              onClick={() => jumpTo('contact')}
              onMouseEnter={() => soundEngine.hover()}
              data-cursor="ZOOM"
              className="group hidden min-h-[40px] items-center gap-1.5 rounded-full border border-[#FFF0C2]/40 bg-gradient-to-b from-[#F3DCA0] via-[#E2C275] to-[#B89245] px-4 py-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-[0.14em] text-[#050608] shadow-[0_0_18px_rgba(226,194,117,0.28),inset_0_1px_0_rgba(255,250,235,0.8)] transition-all duration-150 hover:-translate-y-[1px] hover:shadow-[0_0_26px_rgba(226,194,117,0.5),inset_0_1px_0_rgba(255,250,235,0.95)] active:translate-y-0 sm:inline-flex"
            >
              <span>Connect</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            {/* Mobile architectural drawer trigger (48x48px hit area) */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E2C275]/40 bg-[#0D0E12] text-[#E2C275] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-Down Obsidian & Gold Architectural Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="border-t border-[#E2C275]/20 bg-[#090a0e]/98 px-4 py-4 md:hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => jumpTo(item.id)}
                  className={`flex min-h-[48px] items-center justify-center rounded-lg border font-mono-tech text-xs uppercase tracking-[0.18em] transition ${
                    activeNav === item.id
                      ? 'border-[#E2C275] bg-[#E2C275]/15 text-[#F7DDA0]'
                      : 'border-white/10 bg-[#0D0E12] text-[#cfd5e4]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </nav>
        )}

        {/* Continuous scroll progress bar under navbar */}
        <div className="h-[1.5px] w-full bg-white/[0.05]">
          <div
            className="h-full bg-gradient-to-r from-[#A6894B] via-[#E2C275] to-[#F7DDA0]"
            style={{ width: `${scrollPct}%` }}
          />
        </div>
      </header>

      <main className="relative z-10">
        {/* ============================================================
            SECTION 1: HERO — ENLARGED PRISM CYAN-VIOLET MOSAIC (100dvh!)
        ============================================================ */}
        <section
          id="home"
          className="min-h-screen-dvh relative flex w-full flex-col justify-between overflow-hidden bg-[#010103] pt-24 pb-10 sm:pb-12"
        >
          <HeroCubePortrait photoSrc="/pavan-front.jpg" startFormation={loaded} />

          <div
            className="pointer-events-none absolute right-0 bottom-0 left-0 h-56 bg-gradient-to-t from-[#040508] via-[#040508]/60 to-transparent"
            aria-hidden="true"
          />

          <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-7xl items-start justify-between px-5 sm:px-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-white/90">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#E2C275]" />
              Open for {PORTFOLIO_DATA.identity.availability}
            </div>

            <div className="hidden text-right font-mono-tech text-[10px] uppercase tracking-[0.2em] text-white/60 md:block">
              <div>{PORTFOLIO_DATA.identity.institution}</div>
              <div className="mt-1 text-[#E2C275]/85">
                {perf.isTouch ? 'Tap portrait to scatter' : 'Double-click portrait to re-scatter'}
              </div>
            </div>
          </div>

          <div className="pointer-events-none relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <h1 className="font-display text-4xl font-bold leading-[0.96] tracking-tight text-transparent bg-gradient-to-b from-white via-[#d8def0] to-[#7c88a6] bg-clip-text sm:text-6xl lg:text-7xl">
                  {PORTFOLIO_DATA.identity.name}
                </h1>
                <p className="mt-2 font-serif-accent text-2xl italic text-[#E2C275] sm:text-3xl">
                  {PORTFOLIO_DATA.identity.headline}
                </p>
                <p className="mt-2 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#b4bcd0]">
                  // {PORTFOLIO_DATA.identity.tagline}
                </p>
                <p className="mt-2 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#E2C275]/80 md:hidden">
                  Tap portrait to scatter
                </p>
              </div>

              <div className="pointer-events-auto flex w-full flex-wrap items-center gap-3 sm:w-auto">
                <button
                  onClick={() => jumpTo('projects')}
                  data-cursor="ZOOM"
                  className="group inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-[#E2C275] px-6 py-3 text-sm font-semibold text-[#040508] transition hover:bg-[#F7DDA0] sm:flex-none"
                >
                  Explore Projects
                  <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
                <button
                  onClick={() => jumpTo('contact')}
                  data-cursor="OPEN"
                  className="min-h-[48px] flex-1 rounded-full border border-white/25 bg-black/55 px-6 py-3 text-sm font-medium text-white transition hover:border-[#E2C275] hover:text-[#E2C275] sm:flex-none"
                >
                  Contact
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Below-the-fold lazy-split sections with height-reserved obsidian skeletons */}
        <Suspense fallback={<SectionSkeleton heightClass="h-[100dvh]" />}>
          <WebGLErrorBoundary>
            <GeometrySplitSection />
          </WebGLErrorBoundary>
        </Suspense>

        <Suspense fallback={<SectionSkeleton heightClass="min-h-[100dvh]" />}>
          <AboutSection />
        </Suspense>

        <Suspense fallback={<SectionSkeleton heightClass="h-[100dvh]" />}>
          <ProjectsOrbitalCarousel onSelectProject={setSelectedProject} />
        </Suspense>

        <Suspense fallback={<SectionSkeleton heightClass="min-h-[90dvh]" />}>
          <SkillsKeyboard3D />
        </Suspense>

        <Suspense fallback={<SectionSkeleton heightClass="min-h-[90dvh]" />}>
          <JourneyChronometerSection />
        </Suspense>

        <Suspense fallback={<SectionSkeleton heightClass="min-h-[90dvh]" />}>
          <WinsMedallionsSection />
        </Suspense>

        <Suspense fallback={<SectionSkeleton heightClass="min-h-[80dvh]" />}>
          <ContactCommandSection onReturnTop={() => jumpTo('home')} />
        </Suspense>

        <Suspense fallback={<SectionSkeleton heightClass="h-[240px]" />}>
          <InfiniteLoopBridge
            onWrapToTop={handleWrapToTop}
            onNavSwitch={handleLoopNavSwitch}
          />
        </Suspense>
      </main>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
}
