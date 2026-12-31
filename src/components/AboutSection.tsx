import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AncientCoinsStream } from './AncientCoinsStream';

gsap.registerPlugin(ScrollTrigger);

const PROOF_CARDS = [
  {
    badge: 'WINNER',
    title: 'Best Use of BAND',
    detail: 'Won Best Use of BAND at Agent-to-Agent Hackathon (2026) for autonomous multi-agent execution.',
  },
  {
    badge: 'TOP 10',
    title: 'AI House Bengaluru',
    detail: 'Selected among the Top 10 AI Builders in Bengaluru (2026 cohort).',
  },
  {
    badge: 'TOP 10',
    title: 'Kodicon 6.0',
    detail: 'Finished Top 10 out of 200+ competing teams in a high-stakes sprint.',
  },
] as const;

const MISSIONS = [
  'AI & Full-Stack Internships',
  'High-Stakes Hackathons & Sprints',
  'Founding-Team & Builder Collabs',
] as const;

const TIMELINE_ITEMS = [
  {
    code: '01 // THE BUILDER MINDSET',
    title: 'Bias toward action over theory.',
    body: 'Prototype fast, build in public, and iterate until a rough idea becomes deployed, production-ready code.',
  },
  {
    code: '02 // WHAT I ACTUALLY ENGINEER',
    title: 'Agentic AI meets full-stack execution.',
    body: 'Multi-agent workflows, autonomous tools, and modern web platforms wired to robust APIs and databases.',
  },
  {
    code: '03 // DESIGN-DRIVEN CODE',
    title: "Engineering shouldn't look generic.",
    body: 'Blending high-craft aesthetics, interactive 3D WebGL, and ancient architectural motifs with cutting-edge tech.',
  },
  {
    code: '04 // PROVEN UNDER PRESSURE',
    title: 'Built in 24-to-48-hour sprints.',
    body: 'Competing in hackathons across Bengaluru, shipping functional end-to-end systems under intense deadlines.',
  },
] as const;

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [progress, setProgress] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);

  // Desktop scroll-linked glowing orb progression along vertical track (01 -> 02 -> 03 -> 04)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 45%',
      end: 'bottom 78%',
      scrub: true,
      onUpdate: (self) => {
        const p = Math.max(0, Math.min(1, self.progress));
        setProgress(p);
        const idx = Math.min(TIMELINE_ITEMS.length - 1, Math.floor(p * TIMELINE_ITEMS.length * 0.999));
        setActiveIdx(idx);
      },
    });

    return () => trigger.kill();
  }, []);

  // Mobile fallback intersection observer for crisp per-item highlight
  useEffect(() => {
    if (window.matchMedia('(min-width: 1024px)').matches) return;
    const observers: IntersectionObserver[] = [];

    itemRefs.current.forEach((node, idx) => {
      if (!node) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) setActiveIdx(idx);
          });
        },
        { rootMargin: '-32% 0px -32% 0px', threshold: 0.2 }
      );
      obs.observe(node);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative min-h-[160vh] overflow-x-clip bg-[#050505] py-28 sm:py-36 lg:min-h-[220vh]"
      aria-label="About Pavan Gowda S and builder timeline"
    >
      {/* Keep the 3D diagonal ancient coins stream completely untouched behind columns */}
      <AncientCoinsStream />

      {/* Seamless non-blocking radial reading scrims layered ABOVE WebGL canvas and BELOW text */}
      <div
        className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute top-[10%] left-[-6%] h-[78%] w-[64%] lg:w-[56%]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(5, 5, 5, 0.85) 0%, rgba(5, 5, 5, 0.45) 45%, transparent 75%)',
          }}
        />
        <div
          className="absolute top-[8%] right-[-6%] h-[84%] w-[58%] lg:w-[46%]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(5, 5, 5, 0.85) 0%, rgba(5, 5, 5, 0.45) 45%, transparent 75%)',
          }}
        />
      </div>

      {/* Outer empty wrapper uses pointer-events-none so cursor physics pass right through to the coins */}
      <div className="pointer-events-none relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-16 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          {/* ==========================================================
              LEFT COLUMN (~56% / 7 cols): STICKY ANCHOR
          ========================================================== */}
          <div className="lg:sticky lg:top-28 lg:col-span-7">
            {/* Eyebrow */}
            <div className="font-mono-tech text-xs uppercase tracking-[0.26em] text-[#C8A96B] sm:text-[13px]">
              ◆ 02 // ABOUT ME
            </div>

            {/* Headline */}
            <h2 className="mt-4 font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl xl:text-[3.75rem]">
              Turning wild ideas into{' '}
              <span className="font-serif-accent font-normal italic text-[#E2C275]">
                shipped
              </span>{' '}
              systems.
            </h2>

            {/* Sub-copy */}
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#d4dae8] sm:text-xl">
              Computer Science undergraduate at RNSIT, Bengaluru. Engineering autonomous AI
              agents, full-stack web systems, and high-craft interactive experiences from concept
              to live deployment.
            </p>

            {/* 3 Glassmorphic Proof Cards */}
            <div className="pointer-events-auto mt-9 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {PROOF_CARDS.map((card) => (
                <div
                  key={card.title}
                  className="group flex flex-col items-start gap-3 rounded-xl border border-white/15 bg-black/65 p-5 backdrop-blur-md transition duration-300 hover:border-[#E2C275]/50 hover:bg-black/80"
                >
                  <span className="shrink-0 rounded-sm border border-[#E2C275]/40 bg-[#C8A96B]/15 px-2.5 py-1 font-mono-tech text-xs font-semibold tracking-[0.15em] text-[#E2C275]">
                    {card.badge}
                  </span>
                  <div>
                    <div className="text-base font-bold text-white sm:text-[17px]">{card.title}</div>
                    <div className="mt-2 text-sm leading-relaxed text-[#c6cedf] sm:text-[14.5px]">
                      {card.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Mission Strip */}
            <div className="mt-9">
              <div className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#C8A96B]/85">
                OPEN TO // NEXT MISSIONS
              </div>
              <div className="pointer-events-auto mt-3.5 flex flex-wrap gap-2.5">
                {MISSIONS.map((mission) => (
                  <span
                    key={mission}
                    className="rounded-full border border-white/15 bg-black/65 px-4 py-2 text-sm text-[#eaedf5] backdrop-blur-md transition hover:border-[#E2C275]/50 hover:text-[#E2C275]"
                  >
                    {mission}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* ==========================================================
              RIGHT COLUMN (~44% / 5 cols): SCROLL-ACTIVATED TIMELINE
          ========================================================== */}
          <div className="relative lg:col-span-5 lg:py-8">
            <div className="relative pl-9 sm:pl-11">
              {/* Thin vertical hairline track */}
              <div
                className="pointer-events-none absolute top-3 bottom-3 left-[11px] w-[1px] bg-white/15"
                aria-hidden="true"
              />

              {/* Warm-gold illuminated progress fill along hairline track */}
              <div
                className="pointer-events-none absolute top-3 left-[11px] w-[1px] bg-gradient-to-b from-[#C8A96B]/40 via-[#E2C275] to-[#ffdf94]"
                style={{ height: `calc(${progress * 100}% - 12px)` }}
                aria-hidden="true"
              />

              {/* Traveling glowing warm-gold radial orb */}
              <div
                className="pointer-events-none absolute left-[11px] z-20 -translate-x-1/2 -translate-y-1/2"
                style={{
                  top: `calc(12px + ${progress} * (100% - 24px))`,
                }}
                aria-hidden="true"
              >
                <div className="h-3.5 w-3.5 rounded-full bg-[#ffe6a8] shadow-[0_0_16px_4px_rgba(226,194,117,0.85),0_0_36px_10px_rgba(200,169,107,0.45)]" />
              </div>

              {/* 4 Milestone Nodes */}
              <div className="flex flex-col gap-20 lg:gap-44">
                {TIMELINE_ITEMS.map((item, idx) => {
                  const isActive = idx === activeIdx;
                  const isPassed = idx < activeIdx;
                  return (
                    <div
                      key={item.code}
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      className={`relative rounded-xl border p-5 backdrop-blur-sm transition-all duration-500 ${
                        isActive
                          ? 'border-[#E2C275]/35 bg-black/55 opacity-100 shadow-[0_0_40px_rgba(226,194,117,0.08)]'
                          : 'border-white/[0.04] bg-black/25 opacity-[0.40]'
                      }`}
                    >
                      {/* Milestone node dot seated directly on hairline track */}
                      <span
                        className={`pointer-events-none absolute top-7 -left-[2.2rem] flex h-3 w-3 -translate-x-1/2 items-center justify-center rounded-full border transition-all duration-500 sm:-left-[2.7rem] ${
                          isActive
                            ? 'scale-125 border-[#ffe6a8] bg-[#E2C275] shadow-[0_0_14px_rgba(226,194,117,0.95)]'
                            : isPassed
                            ? 'border-[#C8A96B]/70 bg-[#C8A96B]/40'
                            : 'border-white/25 bg-[#111318]'
                        }`}
                        aria-hidden="true"
                      />

                      <div
                        className={`font-mono-tech text-xs uppercase tracking-[0.22em] transition-colors duration-500 ${
                          isActive ? 'text-[#E2C275]' : 'text-[#9aa2b6]'
                        }`}
                      >
                        {item.code}
                      </div>
                      <h3
                        className={`mt-2.5 font-display text-2xl font-bold tracking-tight transition-colors duration-500 sm:text-[1.75rem] ${
                          isActive ? 'text-white' : 'text-white/75'
                        }`}
                      >
                        {item.title}
                      </h3>
                      <p
                        className={`mt-3 text-base leading-relaxed transition-colors duration-500 sm:text-[17px] ${
                          isActive ? 'text-[#d6dceb]' : 'text-[#a6aec2]/85'
                        }`}
                      >
                        {item.body}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
