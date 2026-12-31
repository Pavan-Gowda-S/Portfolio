import { useRef, useState } from 'react';
import { sanctumAudio } from '../audio/SanctumAudioEngine';
import {
  BrainCircuit,
  Eye,
  Flame,
  Lightbulb,
  Rocket,
  Search,
  Sparkles,
  Users,
  Workflow,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { SkillBrandIcon } from './SkillBrandIcons';
import { soundEngine } from '../lib/sound';
import { useInViewport } from '../perf/useInViewport';

interface KeyDef {
  label: string;
  tag?: string;
}

interface WideDef {
  label: string;
  icon: LucideIcon;
}

const DECK_1: KeyDef[] = [
  { label: 'Python', tag: 'BOLO DUKAAN · OPERO 2.0' },
  { label: 'C' },
  { label: 'Java' },
  { label: 'JavaScript', tag: 'BOLO DUKAAN · SABHA' },
  { label: 'Kotlin', tag: 'THIRD EYE PRO MAX' },
  { label: 'Android', tag: 'THIRD EYE PRO MAX' },
  { label: 'Three.js', tag: 'BOLO DUKAAN · SABHA' },
  { label: 'PyQt6', tag: 'OPERO 2.0' },
  { label: 'WebRTC', tag: 'SABHA' },
  { label: 'TensorFlow Lite', tag: 'THIRD EYE PRO MAX' },
  { label: 'Playwright', tag: 'OPERO 2.0' },
];

const DECK_2: KeyDef[] = [
  { label: 'Google Gemini', tag: 'BOLO DUKAAN · OPERO 2.0' },
  { label: 'Sarvam AI', tag: 'BOLO DUKAAN' },
  { label: 'AssemblyAI', tag: 'OPERO 2.0' },
  { label: 'Git & GitHub' },
  { label: 'Docker' },
  { label: 'Ollama' },
  { label: 'Antigravity' },
  { label: 'Claude Code' },
  { label: 'Blender' },
  { label: 'FFmpeg' },
  { label: 'Canva' },
];

const DECK_3: WideDef[] = [
  { label: 'AI-Powered Product Dev', icon: Sparkles },
  { label: 'Rapid Prototyping', icon: Flame },
  { label: 'AI Model & API Integration', icon: BrainCircuit },
  { label: 'Workflow Automation', icon: Workflow },
  { label: 'Computer Vision & Voice', icon: Eye },
  { label: 'Problem Solving', icon: Wrench },
  { label: 'Product Thinking', icon: Lightbulb },
  { label: 'Independent Building', icon: Rocket },
  { label: 'Technical Research', icon: Search },
  { label: 'Hackathon Collaboration', icon: Users },
];

/** Reusable recessed front-lip marquee running ONLY that keyboard deck's own skills (pauses offscreen!) */
function DeckMarquee({
  items,
  reverse = false,
  active = true,
}: {
  items: string[];
  reverse?: boolean;
  active?: boolean;
}) {
  const repeated = [...items, ...items, ...items];
  return (
    <div
      className="group border-t border-white/[0.09] bg-[#08090c] py-3 shadow-[inset_0_3px_10px_rgba(0,0,0,0.95)]"
      style={{
        maskImage:
          'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
      }}
    >
      <div
        className="animate-marquee-left flex w-max gap-8 font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#dbe0ec]/85 group-hover:[animation-play-state:paused]"
        style={{
          ...(reverse ? { animationDirection: 'reverse' } : {}),
          animationPlayState: active ? 'running' : 'paused',
        }}
      >
        {repeated.map((item, i) => (
          <span key={`${item}-${i}`} className="flex items-center gap-8 whitespace-nowrap">
            <span className="text-[#E2C275]">◆</span>
            <span className={i % 3 === 0 ? 'text-[#F7DDA0]' : ''}>{item}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Clean dotted antique-gold arrow callout pointing directly to each 3D keyboard tray */
function DeckCallout({
  code,
  title,
  subtitle,
  elevation,
  align = 'left',
}: {
  code: string;
  title: string;
  subtitle: string;
  elevation: string;
  align?: 'left' | 'right';
}) {
  const isRight = align === 'right';
  return (
    <div
      className={`mb-5 flex flex-wrap items-center justify-between gap-4 px-1 ${
        isRight ? 'flex-row-reverse' : ''
      }`}
    >
      <div className={`flex items-center gap-4 ${isRight ? 'flex-row-reverse text-right' : ''}`}>
        {/* Dotted SVG leader arrow */}
        <svg
          width="66"
          height="24"
          viewBox="0 0 66 24"
          fill="none"
          className={`hidden shrink-0 text-[#E2C275] sm:block ${isRight ? 'scale-x-[-1]' : ''}`}
          aria-hidden="true"
        >
          <circle cx="5" cy="12" r="3.5" fill="#E2C275" />
          <circle cx="15" cy="12" r="2.2" fill="#E2C275" fillOpacity="0.65" />
          <line
            x1="22"
            y1="12"
            x2="58"
            y2="12"
            stroke="#E2C275"
            strokeWidth="2"
            strokeDasharray="4 4"
          />
          <path
            d="M52 6l7 6-7 6"
            stroke="#F7DDA0"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div>
          <div className="font-mono-tech text-sm font-bold uppercase tracking-[0.18em] text-[#F7DDA0] sm:text-base">
            {code} // {title}
          </div>
          <p className="mt-0.5 text-sm text-[#bcc4d6]">{subtitle}</p>
        </div>
      </div>

      <span className="shrink-0 rounded-md border border-[#E2C275]/40 bg-[#0d0e12] px-3 py-1 font-mono-tech text-xs font-semibold tracking-[0.16em] text-[#E2C275]">
        {elevation}
      </span>
    </div>
  );
}

/** MASSIVE razor-sharp 3D sculpted square PBT keycap (42px gold brand SVG + big bold label!) */
function BigSquareKeycap({
  item,
  locked,
  onToggleLock,
}: {
  item: KeyDef;
  locked: boolean;
  onToggleLock: (label: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const pressed = hovered || locked;

  return (
    <div
      className={`relative rounded-[14px] bg-[#050507] p-[4px] pb-[13px] transition-shadow duration-100 ${
        pressed
          ? 'shadow-[0_0_32px_rgba(226,194,117,0.62),inset_0_3px_8px_rgba(0,0,0,0.95)]'
          : 'shadow-[inset_0_3px_8px_rgba(0,0,0,0.95)]'
      }`}
    >
      <button
        type="button"
        onMouseEnter={() => {
          setHovered(true);
          soundEngine.thock();
        }}
        onMouseLeave={() => setHovered(false)}
        onPointerDown={() => {
          setHovered(true);
          soundEngine.thock();
          if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
            navigator.vibrate?.(10);
          }
        }}
        onPointerUp={() => setHovered(false)}
        onPointerCancel={() => setHovered(false)}
        onClick={() => {
          sanctumAudio.playKeyLock();
          onToggleLock(item.label);
        }}
        aria-pressed={locked}
        className="relative flex min-h-[96px] w-full flex-col items-center justify-center rounded-[11px] border px-2 transition-[transform,box-shadow,border-color,background] duration-[90ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-[126px] sm:w-[140px]"
        style={{
          transform: pressed ? 'translateY(9px)' : 'translateY(0px)',
          borderColor: pressed ? 'rgba(247,221,160,0.95)' : 'rgba(255,255,255,0.16)',
          background: pressed
            ? 'linear-gradient(180deg, #352d1f 0%, #19150f 100%)'
            : 'linear-gradient(180deg, #272a34 0%, #15171e 100%)',
          boxShadow: pressed
            ? '0 2px 0 #1f190e, 0 4px 0 #050507, 0 0 26px rgba(226,194,117,0.6), inset 0 1.5px 1px rgba(247,221,160,0.5)'
            : '0 11px 0 #0a0b0e, 0 13px 0 #030305, 0 18px 26px rgba(0,0,0,0.88), inset 0 1.5px 1px rgba(255,255,255,0.2)',
        }}
      >
        {/* BIG razor-sharp vector antique-gold brand logo */}
        <SkillBrandIcon
          name={item.label}
          className={`h-[44px] w-[44px] transition-all duration-100 ${
            pressed
              ? 'text-[#FFE8A8] drop-shadow-[0_0_12px_rgba(247,221,160,0.85)]'
              : 'text-[#F0CF82]'
          }`}
        />

        {/* BIG high-contrast readable skill name */}
        <span
          className={`mt-2.5 text-center font-display text-[14px] leading-tight font-bold tracking-tight transition-colors duration-100 sm:text-[15px] ${
            pressed ? 'text-[#FFF4D4]' : 'text-[#F3F5FA]'
          }`}
        >
          {item.label}
        </span>

        {locked && item.tag && (
          <span className="mt-1 max-w-full truncate font-mono-tech text-[8.5px] uppercase tracking-wider text-[#E2C275]">
            {item.tag.split(' · ')[0]}
          </span>
        )}
      </button>

      {/* Warm gold LED bar peeking directly under every keycap */}
      <span
        className={`pointer-events-none absolute right-6 bottom-[3px] left-6 h-[3px] rounded-full transition-all duration-100 ${
          pressed
            ? 'bg-[#FFE6A3] opacity-100 shadow-[0_0_14px_4px_rgba(226,194,117,0.9)]'
            : 'bg-[#E2C275]/60 opacity-60 shadow-[0_0_7px_rgba(226,194,117,0.4)]'
        }`}
        aria-hidden="true"
      />
    </div>
  );
}

/** BIG sculpted wide modifier/spacebar 3D keycap for Deck 03 */
function BigWideKeycap({
  item,
  locked,
  onToggleLock,
}: {
  item: WideDef;
  locked: boolean;
  onToggleLock: (label: string) => void;
}) {
  const Icon = item.icon;
  const [hovered, setHovered] = useState(false);
  const pressed = hovered || locked;

  return (
    <div
      className={`relative flex-1 basis-[215px] rounded-[13px] bg-[#050507] p-[4px] pb-[12px] transition-shadow duration-100 ${
        pressed
          ? 'shadow-[0_0_28px_rgba(226,194,117,0.58),inset_0_3px_8px_rgba(0,0,0,0.95)]'
          : 'shadow-[inset_0_3px_8px_rgba(0,0,0,0.95)]'
      }`}
    >
      <button
        type="button"
        onMouseEnter={() => {
          setHovered(true);
          soundEngine.thock();
        }}
        onMouseLeave={() => setHovered(false)}
        onClick={() => {
          soundEngine.thock();
          onToggleLock(item.label);
        }}
        aria-pressed={locked}
        className="flex min-h-[68px] w-full items-center justify-center gap-3 rounded-[10px] border px-4 py-3 text-center transition-[transform,box-shadow,border-color,background] duration-[90ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: pressed ? 'translateY(8px)' : 'translateY(0px)',
          borderColor: pressed ? 'rgba(247,221,160,0.95)' : 'rgba(255,255,255,0.16)',
          background: pressed
            ? 'linear-gradient(180deg, #352d1f 0%, #19150f 100%)'
            : 'linear-gradient(180deg, #272a34 0%, #15171e 100%)',
          boxShadow: pressed
            ? '0 2px 0 #1f190e, 0 4px 0 #050507, 0 0 24px rgba(226,194,117,0.55), inset 0 1.5px 1px rgba(247,221,160,0.5)'
            : '0 10px 0 #0a0b0e, 0 12px 0 #030305, 0 16px 24px rgba(0,0,0,0.88), inset 0 1.5px 1px rgba(255,255,255,0.2)',
        }}
      >
        <Icon
          className={`h-5 w-5 shrink-0 transition-colors duration-100 ${
            pressed ? 'text-[#FFE8A8]' : 'text-[#E2C275]'
          }`}
        />
        <span
          className={`font-display text-[14.5px] leading-snug font-semibold ${
            pressed ? 'text-[#FFF4D4]' : 'text-[#F3F5FA]'
          }`}
        >
          {item.label}
        </span>
      </button>

      <span
        className={`pointer-events-none absolute right-10 bottom-[3px] left-10 h-[3px] rounded-full transition-all duration-100 ${
          pressed
            ? 'bg-[#FFE6A3] opacity-100 shadow-[0_0_14px_4px_rgba(226,194,117,0.9)]'
            : 'bg-[#E2C275]/60 opacity-60 shadow-[0_0_7px_rgba(226,194,117,0.4)]'
        }`}
        aria-hidden="true"
      />
    </div>
  );
}

export function SkillsKeyboard3D() {
  const sectionRef = useRef<HTMLElement>(null);
  const isActive = useInViewport(sectionRef, { rootMargin: '150px 0px' });
  const [lockedKey, setLockedKey] = useState<string | null>(null);

  const toggleLock = (label: string) => {
    setLockedKey((prev) => (prev === label ? null : label));
  };

  const allKeys = [...DECK_1, ...DECK_2];
  const lockedDef = lockedKey ? allKeys.find((k) => k.label === lockedKey) : null;

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="relative overflow-hidden border-t border-white/[0.06] bg-[#040508] py-24 sm:py-28"
      aria-label="Stack and Capabilities large sculpted 3D mechanical keyboard"
    >
      {/* Subtle warm radial back-glow */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-[720px] w-[1180px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-50"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(200,169,107,0.11) 0%, rgba(110,88,46,0.04) 48%, transparent 74%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1260px] px-4 sm:px-8">
        {/* Heading */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <div className="font-mono-tech text-xs uppercase tracking-[0.26em] text-[#C8A96B] sm:text-sm">
              ◆ 04 // STACK &amp; CAPABILITIES
            </div>
            <h2 className="mt-2 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl xl:text-[3.5rem]">
              Tools I{' '}
              <span className="font-serif-accent font-normal italic text-[#E2C275]">build</span>{' '}
              with.
            </h2>
          </div>
          <p className="font-mono-tech text-xs uppercase tracking-[0.16em] text-[#b8c0d4]">
            ← Hover to press any key · Click to lock →
          </p>
        </div>

        {/* Locked-Key Readout Banner */}
        {lockedKey && (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => setLockedKey(null)}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#E2C275]/65 bg-[#0d0e12]/90 px-5 py-1.5 font-mono-tech text-xs uppercase tracking-[0.16em] text-[#F7DDA0] shadow-[0_0_24px_rgba(226,194,117,0.28)]"
            >
              <span className="h-2 w-2 rounded-full bg-[#E2C275]" />
              <span>
                LOCKED: <strong>{lockedKey}</strong>
                {lockedDef?.tag ? ` — USED IN ${lockedDef.tag}` : ''}
              </span>
              <span className="text-white/55">×</span>
            </button>
          </div>
        )}

        {/* === DECK 01: LANGUAGES & FRAMEWORKS (Full width = HUGE crystal-clear keys!) === */}
        <div className="mt-12" style={{ perspective: '1200px' }}>
          <DeckCallout
            code="01"
            title="LANGUAGES & FRAMEWORKS"
            subtitle="Core runtimes, languages & engines"
            elevation="EL +08m"
            align="left"
          />
          <div
            className="overflow-hidden rounded-3xl border border-white/[0.12] bg-[#101115]"
            style={{
              transform: 'rotateX(7deg)',
              transformOrigin: 'center top',
              boxShadow:
                '0 18px 0 #090a0d, 0 21px 0 #030305, 0 34px 60px rgba(0,0,0,0.88), inset 0 1.5px 0 rgba(255,255,255,0.14)',
            }}
          >
            <div className="p-4 sm:p-6">
              <div className="grid grid-cols-3 gap-2.5 rounded-2xl bg-[#060608] p-3 shadow-[inset_0_4px_14px_rgba(0,0,0,0.95)] sm:flex sm:flex-wrap sm:justify-center sm:gap-3.5 sm:p-5">
                {DECK_1.map((key) => (
                  <BigSquareKeycap
                    key={key.label}
                    item={key}
                    locked={lockedKey === key.label}
                    onToggleLock={toggleLock}
                  />
                ))}
              </div>
            </div>
            <DeckMarquee items={DECK_1.map((k) => k.label)} active={isActive} />
          </div>
        </div>

        {/* === DECK 02: AI, DEV & CREATIVE TOOLS (Full width = HUGE crystal-clear keys!) === */}
        <div className="mt-16" style={{ perspective: '1200px' }}>
          <DeckCallout
            code="02"
            title="AI, DEV & CREATIVE TOOLS"
            subtitle="APIs, deployment, automation & media"
            elevation="EL +06m"
            align="right"
          />
          <div
            className="overflow-hidden rounded-3xl border border-white/[0.12] bg-[#101115]"
            style={{
              transform: 'rotateX(7deg)',
              transformOrigin: 'center top',
              boxShadow:
                '0 18px 0 #090a0d, 0 21px 0 #030305, 0 34px 60px rgba(0,0,0,0.88), inset 0 1.5px 0 rgba(255,255,255,0.14)',
            }}
          >
            <div className="p-4 sm:p-6">
              <div className="grid grid-cols-3 gap-2.5 rounded-2xl bg-[#060608] p-3 shadow-[inset_0_4px_14px_rgba(0,0,0,0.95)] sm:flex sm:flex-wrap sm:justify-center sm:gap-3.5 sm:p-5">
                {DECK_2.map((key) => (
                  <BigSquareKeycap
                    key={key.label}
                    item={key}
                    locked={lockedKey === key.label}
                    onToggleLock={toggleLock}
                  />
                ))}
              </div>
            </div>
            <DeckMarquee items={DECK_2.map((k) => k.label)} reverse active={isActive} />
          </div>
        </div>

        {/* === DECK 03: CORE & APPROACH + INTEGRATED MARQUEE FRONT LIP === */}
        <div className="mt-16" style={{ perspective: '1200px' }}>
          <DeckCallout
            code="03"
            title="CORE & APPROACH"
            subtitle="Engineering methodology & product philosophy"
            elevation="EL +02m"
            align="left"
          />
          <div
            className="overflow-hidden rounded-3xl border border-white/[0.12] bg-[#101115]"
            style={{
              transform: 'rotateX(6deg)',
              transformOrigin: 'center top',
              boxShadow:
                '0 18px 0 #090a0d, 0 21px 0 #030305, 0 34px 60px rgba(0,0,0,0.88), inset 0 1.5px 0 rgba(255,255,255,0.14)',
            }}
          >
            <div className="p-4 sm:p-6">
              <div className="grid grid-cols-2 gap-2.5 rounded-2xl bg-[#060608] p-3 shadow-[inset_0_4px_14px_rgba(0,0,0,0.95)] sm:flex sm:flex-wrap sm:gap-3.5 sm:p-5">
                {DECK_3.map((key) => (
                  <BigWideKeycap
                    key={key.label}
                    item={key}
                    locked={lockedKey === key.label}
                    onToggleLock={toggleLock}
                  />
                ))}
              </div>
            </div>

            {/* Integrated recessed ticker marquee strip running ONLY Deck 03 core approaches */}
            <DeckMarquee items={DECK_3.map((k) => k.label)} active={isActive} />
          </div>
        </div>
      </div>
    </section>
  );
}
