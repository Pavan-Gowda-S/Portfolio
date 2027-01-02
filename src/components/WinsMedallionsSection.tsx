import { useEffect, useRef, useState } from 'react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { sanctumAudio } from '../lib/sound';
import { usePerformanceTier } from '../perf/PerformanceProvider';

/** Mechanical Split-Flap Character Tile */
function SplitFlapTile({ ch, flipped, delay }: { ch: string; flipped: boolean; delay: number }) {
  return (
    <span
      className="relative inline-flex h-[42px] min-w-[20px] items-center justify-center overflow-hidden rounded-[4px] border border-[#E2C275]/25 bg-gradient-to-b from-[#1e1d1a] via-[#121216] to-[#1a1916] px-0.5 font-display text-lg font-bold text-[#E2C275] shadow-[inset_0_1px_0_rgba(255,244,214,0.14),0_6px_12px_rgba(0,0,0,0.85)] transition-transform duration-500 ease-out sm:h-[52px] sm:min-w-[30px] sm:px-1 sm:text-[28px]"
      style={{
        transform: flipped ? 'rotateX(0deg)' : 'rotateX(-86deg)',
        transitionDelay: `${delay}ms`,
        transformOrigin: '50% 50%',
      }}
    >
      {/* Center horizontal split seam */}
      <span
        className="pointer-events-none absolute inset-x-0 top-1/2 h-[1.5px] -translate-y-1/2 bg-black/85 shadow-[0_1px_0_rgba(226,194,117,0.15)]"
        aria-hidden="true"
      />
      <span className="relative z-10 leading-none">{ch}</span>
    </span>
  );
}

/** Medallion front crests in pure antique gold */
function MedallionCrest({ kind }: { kind: 'trophy' | 'g' | 'shield' }) {
  if (kind === 'trophy') {
    return (
      <svg viewBox="0 0 36 36" className="h-9 w-9 text-[#E2C275]" fill="none" aria-hidden="true">
        <path d="M11 8h14v7a7 7 0 0 1-14 0V8Z" stroke="currentColor" strokeWidth="1.9" />
        <path d="M11 11H7.5a3 3 0 0 0 3.5 5M25 11h3.5a3 3 0 0 1-3.5 5" stroke="currentColor" strokeWidth="1.7" />
        <path d="M18 22v5M13 27h10" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'g') {
    return (
      <span className="font-display text-4xl font-black leading-none text-[#E2C275] drop-shadow-[0_0_8px_rgba(226,194,117,0.45)]">
        G
      </span>
    );
  }
  return (
    <svg viewBox="0 0 36 36" className="h-9 w-9 text-[#E2C275]" fill="none" aria-hidden="true">
      <path d="M18 4.5L7 9.5v8.2c0 6.9 4.7 11.7 11 13.8 6.3-2.1 11-6.9 11-13.8V9.5L18 4.5Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M18 11l2 4.2 4.6.6-3.3 3.2.8 4.5L18 21.3l-4.1 2.2.8-4.5-3.3-3.2 4.6-.6L18 11Z" fill="currentColor" opacity="0.85" />
    </svg>
  );
}

const MEDALLION_BACKS = [
  { rank: 'WINNER', project: 'Agent-to-Agent', year: '2026', note: 'Best Use of BAND' },
  { rank: 'TOP 10', project: 'Gurion', year: '2026', note: 'Google Bengaluru Finale' },
  { rank: 'TOP 10', project: 'RESQ', year: '2026', note: 'Team Xenoverse · 200+ Teams' },
] as const;

const CREST_KINDS: Array<'trophy' | 'g' | 'shield'> = ['trophy', 'g', 'shield'];

/** Stepped Obsidian Ingot Plinth with 3D Rotating Antique-Gold Medallion */
function AwardPlinth({
  badge,
  title,
  event,
  points,
  crest,
  backInfo,
}: {
  badge: string;
  title: string;
  event: string;
  points: string[];
  crest: 'trophy' | 'g' | 'shield';
  backInfo: (typeof MEDALLION_BACKS)[number];
}) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div
      className="group relative flex flex-col pt-12"
      onMouseEnter={() => {
        setFlipped(true);
        sanctumAudio.playMedallionFlip();
      }}
      onMouseLeave={() => setFlipped(false)}
      onClick={() => {
        setFlipped((v) => !v);
        sanctumAudio.playMedallionFlip();
      }}
    >
      {/* 3D Rotating Antique-Gold Medallion hovering above the ingot pedestal */}
      <div
        className="relative z-20 mx-auto -mb-10 h-[92px] w-[92px] cursor-pointer"
        style={{ perspective: '1000px' }}
      >
        <div
          className="relative h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg) translateY(-6px)' : 'rotateY(0deg)',
          }}
        >
          {/* Front Face */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-full border-2 border-[#E2C275] bg-[radial-gradient(circle_at_35%_28%,#4c3b1d_0%,#1c160c_68%,#0c0d10_100%)] shadow-[0_14px_30px_rgba(0,0,0,0.9),0_0_26px_rgba(226,194,117,0.3),inset_0_0_14px_rgba(226,194,117,0.38)]"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <span className="pointer-events-none absolute inset-1.5 rounded-full border border-dashed border-[#E2C275]/45" aria-hidden="true" />
            <MedallionCrest kind={crest} />
            <span className="mt-0.5 font-mono-tech text-[7px] font-bold uppercase tracking-[0.18em] text-[#f4dfaa]">
              {badge}
            </span>
          </div>

          {/* Back Face (Project & Rank Metadata) */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center rounded-full border-2 border-[#f4dfaa] bg-[radial-gradient(circle_at_35%_28%,#5a441f_0%,#19140b_75%,#090a0d_100%)] px-2 text-center shadow-[0_14px_30px_rgba(0,0,0,0.9),0_0_32px_rgba(226,194,117,0.48)]"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <span className="font-mono-tech text-[7px] uppercase tracking-[0.18em] text-[#E2C275]">
              {backInfo.rank}
            </span>
            <span className="mt-0.5 font-display text-xs font-bold text-white">
              {backInfo.project}
            </span>
            <span className="mt-0.5 font-mono-tech text-[6.5px] uppercase tracking-[0.12em] text-[#c7b384]">
              {backInfo.year}
            </span>
          </div>
        </div>
      </div>

      {/* Stepped Machined-Obsidian Ingot Pedestal */}
      <div
        className="relative flex flex-1 flex-col rounded-[12px] border border-[#A6894B]/40 bg-gradient-to-b from-[#16171c] via-[#0e0f13] to-[#08090c] p-6 pt-14 transition-[transform,box-shadow,border-color] duration-250 ease-out group-hover:-translate-y-1.5 group-hover:border-[#E2C275]/80"
        style={{
          boxShadow: flipped
            ? '0 24px 50px rgba(0,0,0,0.92), 0 0 36px rgba(226,194,117,0.22), inset 0 1px 0 rgba(226,194,117,0.42)'
            : '0 18px 40px rgba(0,0,0,0.88), inset 0 1px 0 rgba(226,194,117,0.16)',
        }}
      >
        {/* Top recessed ingot trim */}
        <div className="mb-3 flex items-center justify-between">
          <span className="rounded-sm border border-[#E2C275]/65 bg-[#E2C275]/15 px-2.5 py-0.5 font-mono-tech text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#f4dfaa]">
            {badge}
          </span>
          <span className="font-mono-tech text-[8.5px] uppercase tracking-[0.16em] text-[#9e8e6a]">
            {flipped ? (
              'FLIPPED ↻'
            ) : (
              <>
                <span className="sm:hidden">TAP MEDALLION TO FLIP</span>
                <span className="hidden sm:inline">HOVER 3D</span>
              </>
            )}
          </span>
        </div>

        <h3 className="font-display text-xl font-bold leading-snug text-white">{title}</h3>
        <div className="mt-1 font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[#E2C275]/85">
          {event}
        </div>

        <ul className="mt-4 space-y-2 text-[13px] leading-relaxed text-[#cfc8ba]">
          {points.map((pt) => (
            <li key={pt} className="flex gap-2">
              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rotate-45 bg-[#E2C275]" />
              <span>{pt}</span>
            </li>
          ))}
        </ul>

        {/* Bottom stepped brass plinth lip */}
        <div className="mt-auto pt-5">
          <div className="h-[3px] w-full rounded-full bg-gradient-to-r from-transparent via-[#E2C275]/55 to-transparent" />
        </div>
      </div>
    </div>
  );
}

const TOKEN_INITIALS = ['C×S', 'GAH', 'HIVE', "H'KP", 'OPR'] as const;

export function WinsMedallionsSection() {
  const perf = usePerformanceTier();
  const sectionRef = useRef<HTMLElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);
  const [flapsOpen, setFlapsOpen] = useState(false);

  // Trigger staggered mechanical split-flap flip when scrolled into view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setFlapsOpen(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!flapsOpen) return;
    [0, 90, 180, 270, 360].forEach((d) => {
      window.setTimeout(() => sanctumAudio.playSplitFlapClack(), d);
    });
  }, [flapsOpen]);

  return (
    <section
      ref={sectionRef}
      id="achievements"
      className="relative overflow-hidden border-t border-[#E2C275]/18 bg-[#07080b] py-24 sm:py-32"
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 45% at 50% 25%, rgba(226,194,117,0.06), transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
        {/* 1. Header */}
        <div className="reveal-up">
          <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.26em] text-[#E2C275]">
            <span className="text-[9px]">◆</span>
            <span>06 // RECOGNITION</span>
          </div>
          <h2 className="mt-3 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Awards &amp; <span className="text-[#E2C275]">Hackathons</span>
          </h2>
          <p className="mt-3 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#9b9077]">
            {perf.isTouch
              ? '← Tap medallions to flip in 3D · Slide lower token tray to view all builds →'
              : '← Hover medallions to rotate in 3D · Slide lower token tray to view all builds →'}
          </p>
        </div>

        {/* 2. Top Mechanical Split-Flap Stats Bar */}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {PORTFOLIO_DATA.metrics.map((m, mIdx) => {
            const chars = m.value.toUpperCase().split('');
            return (
              <div
                key={m.label}
                className="flex flex-col items-center justify-center rounded-[10px] border border-[#E2C275]/35 bg-gradient-to-b from-[#131418] to-[#0a0b0e] px-2 py-4 shadow-[0_14px_30px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(226,194,117,0.16)] sm:px-4"
                style={{ perspective: '600px' }}
              >
                <div className="flex items-center justify-center gap-0.5 sm:gap-1">
                  {chars.map((ch, cIdx) => (
                    <SplitFlapTile
                      key={`${m.label}-${cIdx}`}
                      ch={ch === ' ' ? '\u00A0' : ch}
                      flipped={flapsOpen}
                      delay={mIdx * 95 + cIdx * 50}
                    />
                  ))}
                </div>
                <div className="mt-3 text-center font-mono-tech text-[9.5px] uppercase tracking-[0.16em] text-[#b4a580]">
                  {m.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* 3. Center 3 Stepped Ingot Pedestals with 3D Rotating Medallions */}
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PORTFOLIO_DATA.majorAchievements.map((a, idx) => (
            <AwardPlinth
              key={a.title}
              badge={a.badge}
              title={a.title}
              event={a.event}
              points={a.points}
              crest={CREST_KINDS[idx % CREST_KINDS.length]}
              backInfo={MEDALLION_BACKS[idx % MEDALLION_BACKS.length]}
            />
          ))}
        </div>

        {/* 4. Lower Recessed Horizontal Token Tray (Additional Hackathons) */}
        <div className="mt-12 rounded-[14px] border border-[#E2C275]/28 bg-gradient-to-b from-[#111216] to-[#08090c] p-5 shadow-[0_20px_48px_rgba(0,0,0,0.88),inset_0_2px_10px_rgba(0,0,0,0.9)] sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.22em] text-[#E2C275]">
              ◆ ADDITIONAL HACKATHON EXPERIENCES (PARTICIPATION &amp; BUILDS)
            </div>
            <div className="hidden font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[#8d8268] sm:block">
              SCROLL / DRAG →
            </div>
          </div>

          <div
            ref={trayRef}
            className="mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
            style={{ scrollbarWidth: 'none' }}
          >
            {PORTFOLIO_DATA.additionalHackathons.map((h, i) => (
              <div
                key={h.event}
                onMouseEnter={() => sanctumAudio.playTokenTick()}
                className="group flex min-w-[240px] flex-1 snap-start items-center gap-3.5 rounded-[10px] border border-[#A6894B]/30 bg-[#0b0c10] p-3.5 transition-all duration-150 hover:border-[#E2C275]/75 hover:bg-[#13110d] hover:shadow-[0_0_20px_rgba(226,194,117,0.18)]"
              >
                {/* Engraved circular gold token */}
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E2C275]/65 bg-[radial-gradient(circle_at_35%_30%,#3d2f17_0%,#15110a_75%)] font-mono-tech text-[9px] font-bold tracking-wider text-[#E2C275] shadow-[inset_0_0_8px_rgba(226,194,117,0.28)] transition-transform duration-300 group-hover:rotate-[18deg] group-hover:scale-105">
                  {TOKEN_INITIALS[i % TOKEN_INITIALS.length]}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-semibold text-white group-hover:text-[#f4dfaa]">
                    {h.event}
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#9d9480]">
                    {h.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
