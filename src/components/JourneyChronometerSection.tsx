import { useEffect, useRef, useState } from 'react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { sanctumAudio } from '../lib/sound';

const YEARS = [2025, 2026, 2027, 2028, 2029] as const;

/** Ornate engraved corner brass L-bracket matching reference folio plates */
function BrassCorners() {
  return (
    <>
      <span className="pointer-events-none absolute top-0 left-0 h-5 w-5 border-t-2 border-l-2 border-[#E2C275]/75 rounded-tl-[10px]" aria-hidden="true" />
      <span className="pointer-events-none absolute top-0 right-0 h-5 w-5 border-t-2 border-r-2 border-[#E2C275]/75 rounded-tr-[10px]" aria-hidden="true" />
      <span className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-[#E2C275]/75 rounded-bl-[10px]" aria-hidden="true" />
      <span className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-[#E2C275]/75 rounded-br-[10px]" aria-hidden="true" />
      {/* Subtle machined hinge lugs on outer edge */}
      <span className="pointer-events-none absolute top-1/2 -left-1.5 h-8 w-1.5 -translate-y-1/2 rounded-l-sm bg-gradient-to-b from-[#A6894B] via-[#E2C275] to-[#7c622d]" aria-hidden="true" />
      <span className="pointer-events-none absolute top-1/2 -right-1.5 h-8 w-1.5 -translate-y-1/2 rounded-r-sm bg-gradient-to-b from-[#A6894B] via-[#E2C275] to-[#7c622d]" aria-hidden="true" />
    </>
  );
}

/** Antique gold wax/crest seal emblem */
function IndustryCrest() {
  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E2C275]/75 bg-[radial-gradient(circle_at_35%_30%,#4d3b1b_0%,#1c160b_70%,#0d0e12_100%)] shadow-[0_0_20px_rgba(226,194,117,0.25),inset_0_0_10px_rgba(226,194,117,0.3)]">
      <svg viewBox="0 0 28 28" className="h-6 w-6 text-[#E2C275]" fill="none" aria-hidden="true">
        <path d="M5 12h18v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V12Z" stroke="currentColor" strokeWidth="1.6" />
        <path d="M9.5 12V8.5A2.5 2.5 0 0 1 12 6h4a2.5 2.5 0 0 1 2.5 2.5V12" stroke="currentColor" strokeWidth="1.6" />
        <path d="M5 15.5h18" stroke="currentColor" strokeWidth="1.3" opacity="0.7" />
        <rect x="12.2" y="14.2" width="3.6" height="3.2" rx="0.6" fill="currentColor" />
      </svg>
    </div>
  );
}

function AcademicCrest() {
  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#E2C275]/75 bg-[radial-gradient(circle_at_35%_30%,#4d3b1b_0%,#1c160b_70%,#0d0e12_100%)] shadow-[0_0_20px_rgba(226,194,117,0.25),inset_0_0_10px_rgba(226,194,117,0.3)]">
      <svg viewBox="0 0 28 28" className="h-6 w-6 text-[#E2C275]" fill="none" aria-hidden="true">
        <path d="M14 5L3.5 10.5L14 16L24.5 10.5L14 5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M7.5 12.8V19c0 1.8 2.9 3.5 6.5 3.5s6.5-1.7 6.5-3.5v-6.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M24.5 10.5V18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/** 3D Hinged Obsidian Folio Card with smooth GPU cursor tilt */
function FolioPlate({
  eyebrow,
  dateRange,
  elCode,
  title,
  subtitle,
  bullets,
  crest,
  active,
  open,
  onToggle,
  dossierNote,
  side,
}: {
  eyebrow: string;
  dateRange: string;
  elCode: string;
  title: string;
  subtitle: string;
  bullets: string[];
  crest: React.ReactNode;
  active: boolean;
  open: boolean;
  onToggle: () => void;
  dossierNote: string;
  side: 'left' | 'right';
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, hovered: false });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
    const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
    setTilt({ rx: -ny * 7, ry: nx * 9, hovered: true });
  };

  return (
    <div
      className="relative"
      style={{ perspective: '1100px' }}
      onPointerMove={handleMove}
      onPointerLeave={() => setTilt({ rx: 0, ry: 0, hovered: false })}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => {
          sanctumAudio.playFolioOpen();
          onToggle();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            sanctumAudio.playFolioOpen();
            onToggle();
          }
        }}
        data-cursor="OPEN"
        className="relative cursor-pointer rounded-[12px] border bg-gradient-to-b from-[#141519] via-[#0e0f14] to-[#0a0b0e] p-6 transition-[transform,box-shadow,border-color] duration-200 ease-out will-change-transform sm:p-7"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry + (tilt.hovered ? 0 : side === 'left' ? 1.5 : -1.5)}deg) translateZ(${active || tilt.hovered ? 8 : 0}px)`,
          borderColor:
            active || tilt.hovered ? 'rgba(226,194,117,0.72)' : 'rgba(166,137,75,0.34)',
          boxShadow:
            active || tilt.hovered
              ? '0 26px 56px rgba(0,0,0,0.88), 0 0 36px rgba(226,194,117,0.18), inset 0 1px 0 rgba(226,194,117,0.32)'
              : '0 20px 44px rgba(0,0,0,0.85), inset 0 1px 0 rgba(226,194,117,0.14)',
        }}
      >
        <BrassCorners />

        {/* Folio Header Row */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#E2C275]">
              ◆ {eyebrow}
            </div>
            <div className="mt-2.5 inline-flex flex-wrap items-center gap-2">
              <span className="rounded-sm border border-[#E2C275]/55 bg-[#E2C275]/15 px-2.5 py-0.5 font-mono-tech text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#f4dfaa]">
                {dateRange}
              </span>
              <span className="rounded-sm border border-[#A6894B]/40 bg-[#08090c] px-2 py-0.5 font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[#c7b384]">
                {elCode}
              </span>
            </div>
          </div>
          {crest}
        </div>

        <h3 className="mt-5 font-display text-2xl font-bold leading-tight text-white">
          {title}
        </h3>
        <div className="mt-1.5 text-sm font-medium text-[#E2C275]/90">{subtitle}</div>

        <ul className="mt-5 space-y-2.5 text-[13.5px] leading-relaxed text-[#cfc8ba]">
          {bullets.map((b) => (
            <li key={b} className="flex gap-2.5">
              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rotate-45 bg-[#E2C275]" />
              <span>{b}</span>
            </li>
          ))}
        </ul>

        {/* Expandable Dossier Strip */}
        <div
          className={`overflow-hidden transition-[max-height,opacity,margin] duration-300 ease-out ${
            open ? 'mt-5 max-h-40 opacity-100' : 'mt-0 max-h-0 opacity-0'
          }`}
        >
          <div className="rounded-[8px] border border-[#E2C275]/35 bg-[#08090c]/95 px-3.5 py-2.5 font-mono-tech text-[10px] leading-relaxed tracking-[0.08em] text-[#d6c294]">
            <span className="text-[#E2C275]">DOSSIER // </span>
            {dossierNote}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#E2C275]/12 pt-3 font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[#8d8268]">
          <span>{open ? 'CLICK TO CLOSE DOSSIER' : 'CLICK TO OPEN DOSSIER'}</span>
          <span className="text-[#E2C275]">{open ? '−' : '+'}</span>
        </div>
      </div>
    </div>
  );
}

export function JourneyChronometerSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [progress, setProgress] = useState(0.28); // defaults cleanly near 2026
  const [dragging, setDragging] = useState(false);
  const [openSide, setOpenSide] = useState<'left' | 'right' | null>(null);

  // Sync vernier collar subtly with scroll progress while user isn't manually dragging
  useEffect(() => {
    const onScroll = () => {
      if (dragging || !sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      if (rect.bottom < 0 || rect.top > vh) return;
      const raw = (vh * 0.72 - rect.top) / Math.max(1, rect.height + vh * 0.25);
      setProgress(Math.max(0, Math.min(1, raw)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [dragging]);

  const updateFromPointer = (clientY: number) => {
    const tr = trackRef.current;
    if (!tr) return;
    const r = tr.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (clientY - r.top) / Math.max(1, r.height)));
    setProgress(p);
  };

  const activeYearIdx = Math.min(4, Math.round(progress * 4));
  const activeYear = YEARS[activeYearIdx];
  // 2026+ lights Industry Experience strongly; 2025/2027-2029 highlights Academic Foundation
  const industryActive = progress >= 0.18 && progress <= 0.62;
  const academicActive = !industryActive;

  return (
    <section
      ref={sectionRef}
      id="journey"
      className="relative overflow-hidden border-t border-[#E2C275]/18 bg-[#090a0d] py-24 sm:py-32"
    >
      {/* Subtle architectural dark-obsidian radial aura */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 50% 45%, rgba(226,194,117,0.065), transparent 68%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
        {/* 1. Header */}
        <div className="reveal-up">
          <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.26em] text-[#E2C275]">
            <span className="text-[9px]">◆</span>
            <span>05 // JOURNEY</span>
          </div>
          <h2 className="mt-3 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Experience <span className="text-[#E2C275]">&amp;</span>{' '}
            <span className="font-serif-accent font-normal italic text-[#E2C275]">Education</span>
          </h2>
          <p className="mt-3 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#9b9077]">
            ← Slide the chronometer to inspect timeline milestones · Click to open dossiers →
          </p>
        </div>

        {/* 2. Dual-Track Hinged Folios + Central Brass Vernier Chronometer */}
        <div className="mt-14 grid items-center gap-8 lg:grid-cols-[1fr_140px_1fr] lg:gap-4">
          {/* Left Folio — Industry Experience */}
          <FolioPlate
            side="left"
            eyebrow="01 // INDUSTRY EXPERIENCE"
            dateRange="SEP 2026 — PRESENT"
            elCode="EL +06M"
            title={PORTFOLIO_DATA.experience.role}
            subtitle={PORTFOLIO_DATA.experience.organisation}
            bullets={PORTFOLIO_DATA.experience.bullets}
            crest={<IndustryCrest />}
            active={industryActive}
            open={openSide === 'left'}
            onToggle={() => setOpenSide(openSide === 'left' ? null : 'left')}
            dossierNote="Ongoing GenAI internship focused on applied LLM workflows, real-world prototyping, and collaborative engineering delivery."
          />

          {/* Central Machined-Brass Vernier Chronometer (Desktop vertical caliper) */}
          <div className="relative flex flex-col items-center justify-center py-2">
            {/* Hairline gold connector threads into left & right folios (desktop) */}
            <div
              className="pointer-events-none absolute top-1/2 right-1/2 hidden h-[1px] w-[72px] -translate-y-1/2 bg-gradient-to-l from-[#E2C275] to-transparent transition-opacity duration-300 lg:block"
              style={{ opacity: industryActive ? 0.95 : 0.25 }}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute top-1/2 left-1/2 hidden h-[1px] w-[72px] -translate-y-1/2 bg-gradient-to-r from-[#E2C275] to-transparent transition-opacity duration-300 lg:block"
              style={{ opacity: academicActive ? 0.95 : 0.25 }}
              aria-hidden="true"
            />

            {/* Mobile Horizontal Brass Vernier Bar (< lg) */}
            <div className="flex w-full items-center justify-between gap-1 rounded-[10px] border border-[#E2C275]/55 bg-gradient-to-r from-[#17140e] via-[#0c0d10] to-[#17140e] p-1.5 shadow-[0_14px_30px_rgba(0,0,0,0.85),inset_0_0_12px_rgba(226,194,117,0.1)] lg:hidden">
              {YEARS.map((yr, idx) => {
                const isCurrent = idx === activeYearIdx;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => {
                      sanctumAudio.playVernierTick(idx);
                      setProgress(idx / (YEARS.length - 1));
                    }}
                    className={`min-h-[44px] flex-1 rounded-[7px] font-mono-tech text-[11px] font-semibold tracking-[0.1em] transition-all duration-150 ${
                      isCurrent
                        ? 'border border-[#E2C275] bg-[#E2C275]/20 text-[#fff0c2] shadow-[0_0_16px_rgba(226,194,117,0.35)]'
                        : 'text-[#8c7e5d] hover:text-[#E2C275]'
                    }`}
                  >
                    {yr}
                  </button>
                );
              })}
            </div>

            {/* Vertical Brass Ruler Housing (Desktop) */}
            <div
              ref={trackRef}
              onPointerDown={(e) => {
                setDragging(true);
                e.currentTarget.setPointerCapture(e.pointerId);
                updateFromPointer(e.clientY);
                sanctumAudio.playVernierTick(activeYearIdx);
              }}
              onPointerMove={(e) => {
                if (!dragging) return;
                updateFromPointer(e.clientY);
              }}
              onPointerUp={() => setDragging(false)}
              className="relative hidden h-[340px] w-[74px] cursor-ns-resize select-none flex-col items-center justify-between rounded-[10px] border border-[#E2C275]/55 bg-gradient-to-b from-[#17140e] via-[#0c0d10] to-[#17140e] py-5 shadow-[0_18px_40px_rgba(0,0,0,0.88),inset_0_0_16px_rgba(226,194,117,0.12)] lg:flex"
              role="slider"
              aria-label="Timeline Vernier Chronometer"
              aria-valuemin={2025}
              aria-valuemax={2029}
              aria-valuenow={activeYear}
            >
              {/* Side engraved tick marks */}
              <div
                className="pointer-events-none absolute inset-y-4 left-1.5 w-2 opacity-60"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(to bottom, #E2C275 0px, #E2C275 1px, transparent 1px, transparent 8px)',
                }}
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-y-4 right-1.5 w-2 opacity-60"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(to bottom, #E2C275 0px, #E2C275 1px, transparent 1px, transparent 8px)',
                }}
                aria-hidden="true"
              />

              {/* Clickable Year Ticks */}
              {YEARS.map((yr, idx) => {
                const isCurrent = idx === activeYearIdx;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      sanctumAudio.playVernierTick(idx);
                      setProgress(idx / (YEARS.length - 1));
                    }}
                    className={`relative z-10 inline-flex min-h-[24px] min-w-[24px] items-center justify-center font-mono-tech text-[11px] font-semibold tracking-[0.14em] transition-all duration-150 ${
                      isCurrent
                        ? 'scale-110 text-[#fff0c2] drop-shadow-[0_0_8px_rgba(226,194,117,0.9)]'
                        : 'text-[#8c7e5d] hover:text-[#E2C275]'
                    }`}
                  >
                    {yr}
                  </button>
                );
              })}

              {/* Sliding Machined-Brass Vernier Collar */}
              <div
                className="pointer-events-none absolute right-[-6px] left-[-6px] h-[42px] -translate-y-1/2 rounded-[6px] border-2 border-[#E2C275] bg-gradient-to-b from-[#E2C275]/28 via-[#12100b]/55 to-[#E2C275]/28 shadow-[0_0_24px_rgba(226,194,117,0.45),inset_0_1px_0_rgba(255,245,214,0.65)] transition-[top] duration-150 ease-out"
                style={{ top: `${10 + progress * 80}%` }}
                aria-hidden="true"
              >
                <span className="absolute top-1/2 -left-2 h-2 w-2 -translate-y-1/2 rotate-45 bg-[#E2C275]" />
                <span className="absolute top-1/2 -right-2 h-2 w-2 -translate-y-1/2 rotate-45 bg-[#E2C275]" />
              </div>
            </div>
          </div>

          {/* Right Folio — Academic Foundation */}
          <FolioPlate
            side="right"
            eyebrow="02 // ACADEMIC FOUNDATION"
            dateRange="AUG 2025 — JUN 2029"
            elCode="EL +04M"
            title={PORTFOLIO_DATA.education.degree}
            subtitle={PORTFOLIO_DATA.education.institution}
            bullets={PORTFOLIO_DATA.education.bullets}
            crest={<AcademicCrest />}
            active={academicActive}
            open={openSide === 'right'}
            onToggle={() => setOpenSide(openSide === 'right' ? null : 'right')}
            dossierNote="Four-year B.E. CSE undergraduate program in Bengaluru covering systems fundamentals, software engineering, and artificial intelligence."
          />
        </div>

        {/* Bottom Architectural Coordinate Readout */}
        <div className="mt-12 flex items-center justify-center">
          <div className="inline-flex items-center gap-3 rounded-full border border-[#E2C275]/25 bg-[#0d0e12]/90 px-5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#c7b384]">
            <span>BLR // 12.97° N • 77.59° E</span>
            <span className="text-[#E2C275]/50">|</span>
            <span className="text-[#f4dfaa]">YEAR {activeYear}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
