import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { PORTFOLIO_DATA, type ProjectItem } from '../data/portfolio';
import { soundEngine } from '../lib/sound';
import { usePerformanceTier } from '../perf/PerformanceProvider';
import { perfRegistry } from '../perf/perfRegistry';
import { useInViewport } from '../perf/useInViewport';
import { sanctumAudio } from '../audio/SanctumAudioEngine';

gsap.registerPlugin(ScrollTrigger);

interface ProjectsOrbitalCarouselProps {
  onSelectProject: (project: ProjectItem) => void;
}

/** Framed architectural UI preview thumbnail tailored to each project's product aesthetic */
function ProjectPreviewThumb({ id }: { id: string }) {
  if (id === 'bolo-dukaan') {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-lg border border-[#E2C275]/25 bg-gradient-to-br from-[#14100b] via-[#0c0b09] to-[#1a1308] p-3">
        <div className="flex items-center justify-between border-b border-[#E2C275]/15 pb-1.5">
          <span className="font-mono-tech text-[8px] uppercase tracking-[0.2em] text-[#E2C275]">
            QR · VOICE · LIVE
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-[#E2C275] shadow-[0_0_8px_#E2C275]" />
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
          {['#E2C275', '#b98f46', '#d8b66c', '#9c773a', '#e9cf8f', '#80612d'].map((c, i) => (
            <div
              key={i}
              className="flex h-7 flex-col justify-end rounded-sm border border-white/10 bg-black/50 p-1"
            >
              <span className="h-1.5 w-3/4 rounded-full" style={{ background: c, opacity: 0.72 }} />
            </div>
          ))}
        </div>
        <div className="mt-3 flex h-7 items-center justify-center gap-0.5 rounded-sm border border-[#E2C275]/20 bg-black/55 px-2">
          {[3, 6, 10, 14, 8, 16, 12, 6, 14, 9, 5, 11, 7, 4].map((h, i) => (
            <span
              key={i}
              className="w-1 rounded-full bg-[#E2C275]/80"
              style={{ height: `${h}px` }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (id === 'third-eye') {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-lg border border-[#E2C275]/25 bg-gradient-to-br from-[#0e1012] via-[#090a0d] to-[#14110b] p-2.5">
        <div className="relative flex h-full w-24 flex-col justify-between overflow-hidden rounded-xl border border-white/20 bg-[#12161c] p-1.5 shadow-[0_0_24px_rgba(0,0,0,0.85)]">
          <div className="mx-auto h-1 w-8 rounded-full bg-white/20" />
          <div className="relative my-1.5 flex-1 rounded-md border border-white/10 bg-[radial-gradient(circle_at_50%_40%,#2b323e_0%,#0d1015_85%)]">
            <div className="absolute top-2 left-2 h-8 w-8 rounded-sm border border-[#E2C275] shadow-[0_0_8px_rgba(226,194,117,0.45)]" />
            <div className="absolute right-2 bottom-2 h-6 w-9 rounded-sm border border-emerald-400/80" />
            <span className="absolute top-1 left-2 font-mono-tech text-[6px] text-[#E2C275]">
              98%
            </span>
          </div>
          <div className="flex items-center justify-center gap-0.5 py-0.5">
            {[4, 8, 5, 11, 7, 9, 4].map((h, i) => (
              <span
                key={i}
                className="w-0.5 rounded-full bg-[#E2C275]"
                style={{ height: `${h}px` }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (id === 'opero') {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-lg border border-[#E2C275]/25 bg-gradient-to-br from-[#0f1014] via-[#090a0d] to-[#17120a] p-3">
        <div className="flex gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#E2C275]/60" />
          <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          <div className="rounded-sm border border-[#E2C275]/25 bg-black/60 p-1.5">
            <div className="font-mono-tech text-[6px] uppercase tracking-wider text-[#E2C275]">
              Vision
            </div>
            <div className="mt-1 h-7 rounded-sm bg-gradient-to-tr from-[#E2C275]/15 to-white/10" />
          </div>
          <div className="rounded-sm border border-white/15 bg-black/60 p-1.5">
            <div className="font-mono-tech text-[6px] uppercase tracking-wider text-white/70">
              Browser
            </div>
            <div className="mt-1.5 space-y-1">
              <div className="h-1 w-full rounded bg-white/20" />
              <div className="h-1 w-4/5 rounded bg-[#E2C275]/50" />
              <div className="h-1 w-3/5 rounded bg-white/15" />
            </div>
          </div>
        </div>
        <div className="mt-2 flex h-7 items-center justify-center gap-0.5 rounded-sm border border-[#E2C275]/25 bg-black/65 px-2">
          {[4, 9, 14, 7, 16, 11, 5, 13, 8, 12, 6, 4].map((h, i) => (
            <span
              key={i}
              className="w-1 rounded-full bg-[#E2C275]/90"
              style={{ height: `${h}px` }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg border border-[#E2C275]/25 bg-[radial-gradient(circle_at_50%_68%,#2e2415_0%,#0c0c10_68%,#060608_100%)] p-3">
      <div
        className="absolute right-2 bottom-2 left-2 h-16 rounded-full border border-[#E2C275]/45 shadow-[0_0_20px_rgba(226,194,117,0.22)]"
        style={{ transform: 'perspective(220px) rotateX(68deg)' }}
      />
      <div
        className="absolute right-6 bottom-4 left-6 h-10 rounded-full border border-[#E2C275]/30"
        style={{ transform: 'perspective(220px) rotateX(68deg)' }}
      />
      <div className="relative z-10 flex h-full items-center justify-around pb-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <span
              className={`h-4 w-4 rounded-full border border-[#E2C275]/75 ${
                i === 1 ? 'bg-[#E2C275]/45 shadow-[0_0_12px_rgba(226,194,117,0.5)]' : 'bg-white/15'
              }`}
            />
            <span className="h-5 w-3.5 rounded-t-md bg-white/10" />
          </div>
        ))}
      </div>
      <span className="absolute top-2 left-2.5 font-mono-tech text-[7px] uppercase tracking-[0.2em] text-[#E2C275]/80">
        WebRTC · 3D Room
      </span>
    </div>
  );
}

const PROJECTS = PORTFOLIO_DATA.projects;
const COUNT = PROJECTS.length;
const STEP_DEG = 360 / COUNT; // 90 deg per card
const MAX_ROT = -STEP_DEG * (COUNT - 1); // -270 deg for 0 -> 1 scroll progress

export function ProjectsOrbitalCarousel({ onSelectProject }: ProjectsOrbitalCarouselProps) {
  const perf = usePerformanceTier();
  const sectionRef = useRef<HTMLElement>(null);
  const mobileRailRef = useRef<HTMLDivElement>(null);
  const isActive = useInViewport(sectionRef, { rootMargin: '150px 0px' });
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [angleDeg, setAngleDeg] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [mobileAngle, setMobileAngle] = useState(0);

  // Unified target/current angle driven by ScrollTrigger + drag + click
  const targetAngleRef = useRef(0);
  const currentAngleRef = useRef(0);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartAngleRef = useRef(0);
  const movedDistRef = useRef(0);

  // Sync window scroll position smoothly to exact project progress (0, 1/3, 2/3, 1)
  const scrollToProjectIndex = useCallback((idx: number) => {
    const clamped = ((idx % COUNT) + COUNT) % COUNT;
    const targetProgress = clamped / Math.max(1, COUNT - 1);
    const st = triggerRef.current;
    soundEngine.ping(500, 0.05, 0.02);

    if (st) {
      const y = st.start + (st.end - st.start) * targetProgress;
      window.scrollTo({ top: y, behavior: 'smooth' });
    } else {
      targetAngleRef.current = -clamped * STEP_DEG;
    }
  }, []);

  const stepProject = useCallback(
    (dir: 1 | -1) => {
      const nextIdx = (activeIndex + dir + COUNT) % COUNT;
      scrollToProjectIndex(nextIdx);
    },
    [activeIndex, scrollToProjectIndex]
  );

  // Pin vertical scroll across 400vh runway mapping 0 -> 1 directly to 0deg -> -270deg
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        if (!draggingRef.current) {
          targetAngleRef.current = self.progress * MAX_ROT;
        }
      },
    });
    triggerRef.current = trigger;

    return () => {
      trigger.kill();
      triggerRef.current = null;
    };
  }, []);

  // Locked 60fps damped interpolation syncing cards AND Hoysala chakra floor 1:1
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!isActiveRef.current) {
        perfRegistry.markLoopIdle('projects-carousel');
        lastTime = now;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const diff = targetAngleRef.current - currentAngleRef.current;
      if (Math.abs(diff) > 0.015) {
        perfRegistry.markLoopActive('projects-carousel');
        currentAngleRef.current += diff * (1 - Math.exp(-9.0 * dt));
        setAngleDeg(currentAngleRef.current);
        sanctumAudio.updateProjectTurn(diff * 2.5);

        const norm = Math.min(
          COUNT - 1,
          Math.max(0, Math.round(-currentAngleRef.current / STEP_DEG))
        );
        setActiveIndex((prev) => {
          if (prev !== norm) sanctumAudio.playProjectLock(norm);
          return norm;
        });
      } else {
        perfRegistry.markLoopIdle('projects-carousel');
        if (currentAngleRef.current !== targetAngleRef.current) {
          currentAngleRef.current = targetAngleRef.current;
          setAngleDeg(currentAngleRef.current);
          const norm = Math.min(
            COUNT - 1,
            Math.max(0, Math.round(-currentAngleRef.current / STEP_DEG))
          );
          setActiveIndex(norm);
        }
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      perfRegistry.markLoopIdle('projects-carousel');
    };
  }, []);

  // Keyboard navigation when pinned section is active
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = triggerRef.current;
      if (!st || !st.isActive) return;
      if (e.key === 'ArrowRight') stepProject(1);
      if (e.key === 'ArrowLeft') stepProject(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stepProject]);

  // Pointer drag / touch swipe synced back into ScrollTrigger window scroll on release
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    draggingRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartAngleRef.current = currentAngleRef.current;
    movedDistRef.current = 0;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingRef.current) {
      const dx = e.clientX - dragStartXRef.current;
      movedDistRef.current = Math.max(movedDistRef.current, Math.abs(dx));
      const clampedAngle = Math.max(MAX_ROT, Math.min(0, dragStartAngleRef.current + dx * 0.28));
      targetAngleRef.current = clampedAngle;
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    setTilt({ rx: -ny * 4.5, ry: nx * 5.2 });
  };

  const onPointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    const snappedIdx = Math.min(
      COUNT - 1,
      Math.max(0, Math.round(-targetAngleRef.current / STEP_DEG))
    );
    scrollToProjectIndex(snappedIdx);
  };

  const onPointerLeave = () => {
    if (draggingRef.current) onPointerUp();
    setTilt({ rx: 0, ry: 0 });
  };

  const scrollMobileTo = (idx: number) => {
    const clamped = ((idx % COUNT) + COUNT) % COUNT;
    const rail = mobileRailRef.current;
    soundEngine.detent();
    if (rail) {
      const target = (rail.scrollWidth - rail.clientWidth) * (clamped / Math.max(1, COUNT - 1));
      rail.scrollTo({ left: target, behavior: 'smooth' });
    }
    setActiveIndex(clamped);
  };

  if (perf.isMobileViewport) {
    return (
      <section
        id="projects"
        ref={sectionRef}
        className="relative overflow-x-clip bg-[#040508] py-20"
        aria-label="Featured Projects swipe-snap mobile carousel with rotating Hoysala chakra"
      >
        <div className="mx-auto max-w-xl px-5 text-center">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.26em] text-[#C8A96B]">
            ◆ 03 // SELECTED BUILDS
          </div>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
            Featured{' '}
            <span className="font-serif-accent font-normal italic text-[#E2C275]">Projects</span>
          </h2>
          <p className="mt-2 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#9aa2b6]">
            Swipe to rotate · 0{activeIndex + 1} / 0{COUNT}
          </p>
        </div>

        {/* Horizontal Swipe-Snap Deck (cards peek at edges!) */}
        <div
          ref={mobileRailRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            const max = Math.max(1, el.scrollWidth - el.clientWidth);
            const p = el.scrollLeft / max;
            setMobileAngle(-p * 270);
            const idx = Math.min(COUNT - 1, Math.max(0, Math.round(p * (COUNT - 1))));
            if (idx !== activeIndex) setActiveIndex(idx);
          }}
          className="no-scrollbar relative z-20 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4"
          style={{ scrollPaddingInline: '24px', WebkitOverflowScrolling: 'touch' }}
        >
          {PROJECTS.map((project, idx) => (
            <button
              key={project.id}
              type="button"
              onClick={() => {
                soundEngine.boom();
                onSelectProject(project);
              }}
              className={`flex w-[84%] shrink-0 snap-center flex-col justify-between rounded-2xl border p-5 text-left transition ${
                idx === activeIndex
                  ? 'border-[#E2C275]/80 bg-[#0b0d12]/95'
                  : 'border-white/15 bg-[#090b10]/85 opacity-80'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E2C275]">
                    {project.index} // BUILD
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#E2C275]" />
                </div>
                <h3 className="mt-3 font-display text-2xl font-bold text-white">{project.title}</h3>
                <p className="mt-1 font-serif-accent text-base italic text-[#E2C275]">
                  {project.tagline}
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-[#c6ccdc]">
                  {project.description}
                </p>
                <div className="mt-4 h-32">
                  <ProjectPreviewThumb id={project.id} />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#E2C275]">
                <span>Dive into case study →</span>
                <span>{project.liveDemo ? 'GitHub · Live' : 'GitHub'}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Synced Rotating Hoysala Chakra Pedestal beneath mobile deck */}
        <div
          className="pointer-events-none relative mx-auto -mt-12 h-[220px] w-[220px] opacity-85"
          style={{ perspective: '900px' }}
          aria-hidden="true"
        >
          <div
            className="h-full w-full rounded-full border-2 border-[#E2C275]/75"
            style={{
              transform: `rotateX(72deg) rotateZ(${mobileAngle}deg)`,
              backgroundImage: 'url(/mandala/stage1.jpg)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              filter: 'brightness(0.76) sepia(0.28)',
              boxShadow: '0 0 42px rgba(226,194,117,0.38)',
            }}
          />
        </div>

        {/* 48x48px touch arrows + gold diamond dots */}
        <div className="relative z-30 -mt-10 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => scrollMobileTo(activeIndex - 1)}
            aria-label="Previous project"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E2C275]/50 bg-[#0D0E12] text-[#E2C275]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2.5">
            {PROJECTS.map((p, i) => (
              <button
                key={p.id}
                type="button"
                aria-label={`Project ${p.index}`}
                onClick={() => scrollMobileTo(i)}
                className={`h-3 w-3 rotate-45 border transition ${
                  i === activeIndex
                    ? 'scale-110 border-[#F7DDA0] bg-[#E2C275]'
                    : 'border-[#E2C275]/45 bg-transparent'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => scrollMobileTo(activeIndex + 1)}
            aria-label="Next project"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E2C275]/50 bg-[#0D0E12] text-[#E2C275]"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative h-[400vh] w-full overflow-x-clip bg-[#040508]"
      aria-label="Featured Projects pinned 3D orbital carousel with rotating Hoysala chakra turntable"
    >
      {/* Sticky full-viewport pinned stage with top navbar clearance */}
      <div className="h-screen-dvh sticky top-0 flex w-full flex-col justify-between overflow-hidden bg-[#040508] pt-20 pb-6 sm:pt-24 sm:pb-8">
        {/* Warm radial spotlight pool beneath the active center card */}
        <div
          className="pointer-events-none absolute top-[62%] left-1/2 z-[2] h-[520px] w-[960px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(226,194,117,0.22) 0%, rgba(200,152,66,0.08) 44%, transparent 72%)',
          }}
          aria-hidden="true"
        />

        {/* Header */}
        <div className="relative z-30 mx-auto max-w-5xl px-4 text-center">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.26em] text-[#C8A96B]">
            ◆ 03 // SELECTED BUILDS
          </div>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Featured{' '}
            <span className="font-serif-accent font-normal italic text-[#E2C275]">
              Projects
            </span>
          </h2>
          <p className="mt-2 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#9aa2b6] sm:text-[11px]">
            Scroll down to rotate project · 0{activeIndex + 1} / 0{COUNT} · Drag or click to explore
          </p>
        </div>

        {/* Center 3D Orbital Stage + Synced Rotating Hoysala Chakra Turntable */}
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerLeave}
          className="relative flex flex-1 cursor-grab items-center justify-center select-none active:cursor-grabbing"
          style={{ perspective: '1400px' }}
        >
          {/* Floating left / right navigation arrows cleanly outside the card area */}
          <button
            type="button"
            onClick={() => stepProject(-1)}
            aria-label="Previous project"
            className="absolute left-3 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#E2C275]/45 bg-[#090b10]/85 text-[#E2C275] backdrop-blur-md transition hover:scale-105 hover:border-[#E2C275] hover:bg-[#E2C275]/15 sm:left-8"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => stepProject(1)}
            aria-label="Next project"
            className="absolute right-3 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#E2C275]/45 bg-[#090b10]/85 text-[#E2C275] backdrop-blur-md transition hover:scale-105 hover:border-[#E2C275] hover:bg-[#E2C275]/15 sm:right-8"
          >
            <ArrowRight className="h-4 w-4" />
          </button>

          {/* === LAYER z-10: VISIBLE ROTATING HOYSALA CHAKRA TURNTABLE (1:1 locked rotation!) === */}
          <div
            className="pointer-events-none absolute bottom-[-165px] left-1/2 z-10 h-[560px] w-[560px] -translate-x-1/2 sm:bottom-[-190px] sm:h-[680px] sm:w-[680px]"
            style={{ perspective: '1200px' }}
            aria-hidden="true"
          >
            {/* Rotating carved Hoysala stone disc + 3 luminous antique-gold concentric rings */}
            <div
              className="relative h-full w-full rounded-full"
              style={{
                transform: `rotateX(74deg) rotateZ(${angleDeg}deg)`,
                backgroundImage: 'url(/mandala/stage1.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                filter: 'brightness(0.82) sepia(0.28) contrast(1.2)',
                border: '3px solid rgba(247,221,160,0.88)',
                boxShadow:
                  '0 0 90px rgba(226,194,117,0.46), inset 0 0 55px rgba(226,194,117,0.38)',
                willChange: 'transform',
              }}
            >
              {/* Luminous outer ring 1 */}
              <div className="pointer-events-none absolute inset-4 rounded-full border-2 border-[#F7DDA0]/80 shadow-[0_0_24px_rgba(247,221,160,0.55)]" />
              {/* Luminous middle ring 2 */}
              <div className="pointer-events-none absolute inset-16 rounded-full border border-[#E2C275]/85 shadow-[0_0_20px_rgba(226,194,117,0.5)]" />
              {/* Luminous inner ring 3 */}
              <div className="pointer-events-none absolute inset-32 rounded-full border border-[#F7DDA0]/70 shadow-[0_0_18px_rgba(247,221,160,0.45)]" />
            </div>

            {/* Bright stationary golden pool directly beneath active center card */}
            <div
              className="pointer-events-none absolute top-[18%] left-1/2 h-44 w-72 -translate-x-1/2 rounded-full blur-2xl"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(247,221,160,0.38) 0%, rgba(226,194,117,0.14) 55%, transparent 80%)',
              }}
            />
          </div>

          {/* === LAYER z-20: 4 FLOATING 3D PROJECT CARDS === */}
          <div
            className="relative z-20 flex h-full w-full items-center justify-center pb-14"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {PROJECTS.map((project, idx) => {
              let rel = (idx * STEP_DEG + angleDeg) % 360;
              if (rel > 180) rel -= 360;
              if (rel < -180) rel += 360;
              const absRel = Math.abs(rel);
              const normDist = absRel / 90;

              const isCenter = absRel < 36;
              const tx = Math.sin((rel * Math.PI) / 180) * 375;
              const tz =
                normDist <= 1
                  ? 110 - normDist * 190
                  : -80 - (normDist - 1) * 210;
              const ry = Math.max(-28, Math.min(28, -rel * 0.31));
              const scale =
                normDist <= 1
                  ? 1.05 - normDist * 0.21
                  : 0.84 - (normDist - 1) * 0.16;
              const opacity =
                normDist <= 1
                  ? 1 - normDist * 0.35
                  : Math.max(0.14, 0.65 - (normDist - 1) * 0.51);
              const zIndex = Math.round(100 - absRel);

              return (
                <div
                  key={project.id}
                  onClick={() => {
                    if (movedDistRef.current > 8) return;
                    if (isCenter) {
                      soundEngine.boom();
                      onSelectProject(project);
                    } else {
                      scrollToProjectIndex(idx);
                    }
                  }}
                  data-cursor={isCenter ? 'ZOOM' : 'ROTATE'}
                  className={`absolute w-[min(88vw,560px)] rounded-2xl border p-5 backdrop-blur-md transition-[border-color,box-shadow] duration-300 sm:p-6 ${
                    isCenter
                      ? 'cursor-pointer border-[#E2C275]/85 bg-[#0b0d12]/90 shadow-[0_0_54px_rgba(226,194,117,0.26),0_22px_60px_rgba(0,0,0,0.85)]'
                      : 'cursor-pointer border-white/15 bg-[#090b10]/82 hover:border-[#E2C275]/45'
                  }`}
                  style={{
                    zIndex,
                    opacity,
                    transform: `translate3d(${tx}px, 0, ${tz}px) rotateY(${
                      isCenter ? ry + tilt.ry : ry
                    }deg) rotateX(${isCenter ? tilt.rx : 0}deg) scale(${scale})`,
                    willChange: 'transform, opacity',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E2C275]">
                      {project.index} // BUILD
                    </span>
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                        isCenter
                          ? 'border-[#E2C275]/65 bg-[#E2C275]/12 text-[#E2C275]'
                          : 'border-white/15 bg-white/[0.04] text-white/70'
                      }`}
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <div className="mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-center">
                    <div className="sm:col-span-7">
                      <h3 className="font-display text-2xl font-bold tracking-tight text-white sm:text-[1.75rem]">
                        {project.title}
                      </h3>
                      <p className="mt-1 font-serif-accent text-base italic text-[#E2C275] sm:text-lg">
                        {project.tagline}
                      </p>
                      <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-[#c6ccdc] sm:text-sm">
                        {project.description}
                      </p>
                    </div>

                    <div className="hidden h-36 sm:col-span-5 sm:block">
                      <ProjectPreviewThumb id={project.id} />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {project.technologies.slice(0, 5).map((t) => (
                      <span
                        key={t}
                        className="rounded-full border border-white/12 bg-black/55 px-2.5 py-0.5 font-mono-tech text-[10px] text-white/80"
                      >
                        {t}
                      </span>
                    ))}
                    {project.technologies.length > 5 && (
                      <span className="rounded-full border border-white/12 bg-black/55 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#E2C275]/80">
                        +{project.technologies.length - 5}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 font-mono-tech text-[10px] uppercase tracking-[0.18em]">
                    <span className={isCenter ? 'text-[#E2C275]' : 'text-[#9aa2b6]'}>
                      Dive into case study →
                    </span>
                    <span className="flex items-center gap-2.5 text-white/65">
                      <span>GitHub</span>
                      {project.liveDemo && <span className="text-[#E2C275]">• Live</span>}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* === LAYER z-30: FLOATING INDEX BAR DIRECTLY OVER CHAKRA FRONT EDGE === */}
        <div className="relative z-30 flex items-center justify-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E2C275]/45 bg-[#090b10]/90 px-3.5 py-2 font-mono-tech text-[11px] shadow-[0_0_28px_rgba(226,194,117,0.2)] backdrop-blur-md sm:gap-3 sm:px-5">
            <button
              type="button"
              onClick={() => stepProject(-1)}
              aria-label="Previous"
              className="inline-flex min-h-[24px] min-w-[24px] items-center justify-center px-1.5 text-[#E2C275]/85 transition hover:text-white"
            >
              ←
            </button>
            {PROJECTS.map((p, i) => {
              const active = i === activeIndex;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => scrollToProjectIndex(i)}
                  className={`inline-flex min-h-[24px] items-center justify-center rounded-sm px-2 py-0.5 transition ${
                    active
                      ? 'font-bold text-[#F7DDA0] shadow-[0_0_16px_rgba(226,194,117,0.4)]'
                      : 'text-[#8b93a7] hover:text-white'
                  }`}
                >
                  {active ? `▸ [ ${p.index} ]` : `[ ${p.index} ]`}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => stepProject(1)}
              aria-label="Next"
              className="inline-flex min-h-[24px] min-w-[24px] items-center justify-center px-1.5 text-[#E2C275]/85 transition hover:text-white"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
