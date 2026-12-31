import { useState } from 'react';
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

interface SquareKeyDef {
  label: string;
  tag?: string;
}

interface WideKeyDef {
  label: string;
  icon: LucideIcon;
}

const DECK_1_ROWS: SquareKeyDef[][] = [
  [
    { label: 'Python', tag: 'BOLO DUKAAN · OPERO 2.0' },
    { label: 'C' },
    { label: 'Java' },
    { label: 'JavaScript', tag: 'BOLO DUKAAN · SABHA' },
    { label: 'Kotlin', tag: 'THIRD EYE PRO MAX' },
  ],
  [
    { label: 'Android', tag: 'THIRD EYE PRO MAX' },
    { label: 'Three.js', tag: 'BOLO DUKAAN · SABHA' },
    { label: 'PyQt6', tag: 'OPERO 2.0' },
    { label: 'WebRTC', tag: 'SABHA' },
    { label: 'TensorFlow Lite', tag: 'THIRD EYE PRO MAX' },
    { label: 'Playwright', tag: 'OPERO 2.0' },
  ],
];

const DECK_2_ROWS: SquareKeyDef[][] = [
  [
    { label: 'Google Gemini', tag: 'BOLO DUKAAN · OPERO 2.0' },
    { label: 'Sarvam AI', tag: 'BOLO DUKAAN' },
    { label: 'AssemblyAI', tag: 'OPERO 2.0' },
    { label: 'Git & GitHub' },
    { label: 'Docker' },
  ],
  [
    { label: 'Ollama' },
    { label: 'Antigravity' },
    { label: 'Claude Code' },
    { label: 'Blender' },
    { label: 'FFmpeg' },
    { label: 'Canva' },
  ],
];

const DECK_3_ROWS: WideKeyDef[][] = [
  [
    { label: 'AI-Powered Product Development', icon: Sparkles },
    { label: 'Rapid Prototyping', icon: Flame },
    { label: 'AI Model & API Integration', icon: BrainCircuit },
    { label: 'Workflow Automation', icon: Workflow },
    { label: 'Computer Vision & Voice Apps', icon: Eye },
  ],
  [
    { label: 'Problem Solving', icon: Wrench },
    { label: 'Product Thinking', icon: Lightbulb },
    { label: 'Independent Project Building', icon: Rocket },
    { label: 'Technical Research', icon: Search },
    { label: 'Hackathon Collaboration', icon: Users },
  ],
];

const MARQUEE_ITEMS = [
  'PYTHON',
  'THREE.JS',
  'GOOGLE GEMINI',
  'TENSORFLOW LITE',
  'KOTLIN',
  'WEBGL',
  'PYQT6',
  'WEBRTC',
  'DOCKER',
  'BLENDER',
  'SARVAM AI',
  'PLAYWRIGHT',
  'ASSEMBLYAI',
  'ANDROID',
  'OLLAMA',
  'FFMPEG',
];

/** Tall sculpted square 3D PBT keycap for Decks 01 & 02 */
function SquareKeycap({
  item,
  locked,
  onToggleLock,
}: {
  item: SquareKeyDef;
  locked: boolean;
  onToggleLock: (label: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const pressed = hovered || locked;

  return (
    <div className="relative flex flex-col items-center">
      {/* Deep recessed socket well */}
      <div
        className={`relative rounded-[10px] bg-[#050507] p-[3px] pb-[10px] transition-shadow duration-100 ${
          pressed
            ? 'shadow-[0_0_26px_rgba(226,194,117,0.58),inset_0_2px_6px_rgba(0,0,0,0.95)]'
            : 'shadow-[inset_0_2px_6px_rgba(0,0,0,0.95)]'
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
          className="relative flex h-[78px] w-[72px] flex-col items-center justify-center rounded-[8px] border px-1 transition-[transform,box-shadow,border-color,background] duration-[90ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-[82px] sm:w-[78px]"
          style={{
            transform: pressed ? 'translateY(7px)' : 'translateY(0px)',
            borderColor: pressed ? 'rgba(226,194,117,0.88)' : 'rgba(255,255,255,0.13)',
            background: pressed
              ? 'linear-gradient(180deg, #2d271c 0%, #171511 100%)'
              : 'linear-gradient(180deg, #23252d 0%, #15171d 100%)',
            boxShadow: pressed
              ? '0 2px 0 #1f190e, 0 3px 0 #050507, 0 0 22px rgba(226,194,117,0.55), inset 0 1px 1px rgba(247,221,160,0.45)'
              : '0 9px 0 #0a0b0e, 0 11px 0 #040406, 0 14px 20px rgba(0,0,0,0.85), inset 0 1px 1px rgba(255,255,255,0.16)',
          }}
        >
          {/* Large centered antique-gold brand SVG icon */}
          <SkillBrandIcon
            name={item.label}
            className={`h-[30px] w-[30px] transition-all duration-100 ${
              pressed
                ? 'text-[#F7DDA0] drop-shadow-[0_0_8px_rgba(226,194,117,0.75)]'
                : 'text-[#E2C275]'
            }`}
          />

          {/* Label stacked cleanly below icon */}
          <span
            className={`mt-1.5 text-center font-mono-tech text-[9.5px] leading-tight font-medium tracking-tight transition-colors duration-100 ${
              pressed ? 'text-[#F7DDA0]' : 'text-[#d8dce6]'
            }`}
          >
            {item.label}
          </span>

          {/* Tiny micro-badge visible on locked active key */}
          {locked && item.tag && (
            <span className="mt-0.5 max-w-full truncate font-mono-tech text-[6.5px] uppercase tracking-wider text-[#E2C275]/90">
              {item.tag.split(' · ')[0]}
            </span>
          )}
        </button>

        {/* Warm gold LED slot peeking out right beneath each keycap */}
        <span
          className={`pointer-events-none absolute right-4 bottom-[2px] left-4 h-[2.5px] rounded-full transition-all duration-100 ${
            pressed
              ? 'bg-[#ffe49e] opacity-100 shadow-[0_0_12px_3px_rgba(226,194,117,0.85)]'
              : 'bg-[#E2C275]/55 opacity-55 shadow-[0_0_6px_rgba(226,194,117,0.35)]'
          }`}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

/** Wide sculpted modifier/spacebar 3D keycap for Deck 03 */
function WideKeycap({
  item,
  locked,
  onToggleLock,
}: {
  item: WideKeyDef;
  locked: boolean;
  onToggleLock: (label: string) => void;
}) {
  const Icon = item.icon;
  const [hovered, setHovered] = useState(false);
  const pressed = hovered || locked;

  return (
    <div
      className={`relative flex-1 basis-[175px] rounded-[10px] bg-[#050507] p-[3px] pb-[10px] transition-shadow duration-100 ${
        pressed
          ? 'shadow-[0_0_24px_rgba(226,194,117,0.52),inset_0_2px_6px_rgba(0,0,0,0.95)]'
          : 'shadow-[inset_0_2px_6px_rgba(0,0,0,0.95)]'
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
        className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[8px] border px-3 py-2 text-center transition-[transform,box-shadow,border-color,background] duration-[90ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: pressed ? 'translateY(7px)' : 'translateY(0px)',
          borderColor: pressed ? 'rgba(226,194,117,0.88)' : 'rgba(255,255,255,0.13)',
          background: pressed
            ? 'linear-gradient(180deg, #2d271c 0%, #171511 100%)'
            : 'linear-gradient(180deg, #23252d 0%, #15171d 100%)',
          boxShadow: pressed
            ? '0 2px 0 #1f190e, 0 3px 0 #050507, 0 0 20px rgba(226,194,117,0.5), inset 0 1px 1px rgba(247,221,160,0.45)'
            : '0 9px 0 #0a0b0e, 0 11px 0 #040406, 0 14px 20px rgba(0,0,0,0.85), inset 0 1px 1px rgba(255,255,255,0.16)',
        }}
      >
        <Icon
          className={`h-4 w-4 shrink-0 transition-colors duration-100 ${
            pressed ? 'text-[#F7DDA0]' : 'text-[#E2C275]'
          }`}
        />
        <span
          className={`font-mono-tech text-[11px] leading-tight font-medium ${
            pressed ? 'text-[#F7DDA0]' : 'text-[#e2e6f0]'
          }`}
        >
          {item.label}
        </span>
      </button>

      {/* Warm gold LED slot peeking out beneath wide key */}
      <span
        className={`pointer-events-none absolute right-8 bottom-[2px] left-8 h-[2.5px] rounded-full transition-all duration-100 ${
          pressed
            ? 'bg-[#ffe49e] opacity-100 shadow-[0_0_12px_3px_rgba(226,194,117,0.85)]'
            : 'bg-[#E2C275]/55 opacity-55 shadow-[0_0_6px_rgba(226,194,117,0.35)]'
        }`}
        aria-hidden="true"
      />
    </div>
  );
}

/** Header placed cleanly ABOVE each angled 3D obsidian tray */
function DeckTitleBar({
  code,
  title,
  subtitle,
  elevation,
}: {
  code: string;
  title: string;
  subtitle: string;
  elevation: string;
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-4 px-1">
      <div>
        <div className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
          {code} // {title}
        </div>
        <p className="mt-0.5 text-[11px] text-[#9aa2b6]">{subtitle}</p>
      </div>
      <span className="shrink-0 font-mono-tech text-[10px] tracking-[0.16em] text-[#E2C275]/85">
        {elevation}
      </span>
    </div>
  );
}

export function SkillsKeyboardSection() {
  const [lockedKey, setLockedKey] = useState<string | null>(null);

  const toggleLock = (label: string) => {
    setLockedKey((prev) => (prev === label ? null : label));
  };

  return (
    <section
      id="skills"
      className="relative overflow-hidden border-t border-white/[0.06] bg-[#040508] py-24 sm:py-28"
      aria-label="Stack and Capabilities 3D machined obsidian mechanical keyboard"
    >
      {/* Subtle warm radial glow behind the 3 keyboard trays */}
      <div
        className="pointer-events-none absolute top-[54%] left-1/2 h-[560px] w-[1080px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-50"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(200,169,107,0.12) 0%, rgba(110,88,46,0.04) 48%, transparent 74%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1180px] px-4 sm:px-8">
        {/* Section Heading + Top-Right Helper Caption */}
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
          <div>
            <div className="font-mono-tech text-xs uppercase tracking-[0.26em] text-[#C8A96B]">
              ◆ 04 // STACK &amp; CAPABILITIES
            </div>
            <h2 className="mt-2 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Tools I{' '}
              <span className="font-serif-accent font-normal italic text-[#E2C275]">build</span>{' '}
              with.
            </h2>
          </div>
          <p className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#9aa2b6]">
            ← Hover over any key to press down · 3D mechanical switch physics · Click to lock selection →
          </p>
        </div>

        {/* === TOP ROW: DECK 01 & DECK 02 (Tight angled 3D machined obsidian trays) === */}
        <div
          className="mt-10 grid grid-cols-1 gap-8 xl:grid-cols-2"
          style={{ perspective: '1200px' }}
        >
          {/* DECK 01: LANGUAGES & FRAMEWORKS */}
          <div>
            <DeckTitleBar
              code="01"
              title="LANGUAGES & FRAMEWORKS"
              subtitle="Core runtimes, languages & engines"
              elevation="EL +08m"
            />
            <div
              className="rounded-2xl border border-white/[0.11] bg-[#101115] p-3.5 sm:p-4"
              style={{
                transform: 'rotateX(12deg)',
                transformOrigin: 'center top',
                boxShadow:
                  '0 14px 0 #090a0d, 0 16px 0 #030305, 0 28px 50px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.12)',
              }}
            >
              <div className="space-y-2.5 rounded-xl bg-[#060608] p-2.5 shadow-[inset_0_3px_10px_rgba(0,0,0,0.95)]">
                {DECK_1_ROWS.map((row, rIdx) => (
                  <div
                    key={rIdx}
                    className={`flex flex-wrap justify-center gap-2 ${
                      rIdx === 0 ? 'sm:px-6' : ''
                    }`}
                  >
                    {row.map((key) => (
                      <SquareKeycap
                        key={key.label}
                        item={key}
                        locked={lockedKey === key.label}
                        onToggleLock={toggleLock}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* DECK 02: AI, DEV & CREATIVE TOOLS */}
          <div>
            <DeckTitleBar
              code="02"
              title="AI, DEV & CREATIVE TOOLS"
              subtitle="APIs, deployment, automation & media"
              elevation="EL +06m"
            />
            <div
              className="rounded-2xl border border-white/[0.11] bg-[#101115] p-3.5 sm:p-4"
              style={{
                transform: 'rotateX(12deg)',
                transformOrigin: 'center top',
                boxShadow:
                  '0 14px 0 #090a0d, 0 16px 0 #030305, 0 28px 50px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,255,255,0.12)',
              }}
            >
              <div className="space-y-2.5 rounded-xl bg-[#060608] p-2.5 shadow-[inset_0_3px_10px_rgba(0,0,0,0.95)]">
                {DECK_2_ROWS.map((row, rIdx) => (
                  <div
                    key={rIdx}
                    className={`flex flex-wrap justify-center gap-2 ${
                      rIdx === 0 ? 'sm:px-6' : ''
                    }`}
                  >
                    {row.map((key) => (
                      <SquareKeycap
                        key={key.label}
                        item={key}
                        locked={lockedKey === key.label}
                        onToggleLock={toggleLock}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* === BOTTOM FULL-WIDTH DECK 03: CORE & APPROACH + INTEGRATED MARQUEE BEZEL === */}
        <div className="mt-10" style={{ perspective: '1200px' }}>
          <DeckTitleBar
            code="03"
            title="CORE & APPROACH"
            subtitle="Engineering methodology & product philosophy"
            elevation="EL +02m"
          />
          <div
            className="overflow-hidden rounded-2xl border border-white/[0.11] bg-[#101115]"
            style={{
              transform: 'rotateX(9deg)',
              transformOrigin: 'center top',
              boxShadow:
                '0 14px 0 #090a0d, 0 16px 0 #030305, 0 30px 55px rgba(0,0,0,0.88), inset 0 1px 0 rgba(255,255,255,0.12)',
            }}
          >
            <div className="p-3.5 pb-3 sm:p-4 sm:pb-3.5">
              <div className="space-y-2.5 rounded-xl bg-[#060608] p-2.5 shadow-[inset_0_3px_10px_rgba(0,0,0,0.95)]">
                {DECK_3_ROWS.map((row, rIdx) => (
                  <div key={rIdx} className="flex flex-wrap gap-2.5">
                    {row.map((key) => (
                      <WideKeycap
                        key={key.label}
                        item={key}
                        locked={lockedKey === key.label}
                        onToggleLock={toggleLock}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Integrated recessed ticker marquee strip built directly into the front lip of Deck 03 */}
            <div
              className="group border-t border-white/[0.08] bg-[#08090c] py-2.5 shadow-[inset_0_2px_8px_rgba(0,0,0,0.95)]"
              style={{
                maskImage:
                  'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)',
              }}
            >
              <div className="animate-marquee-left flex w-max gap-7 font-mono-tech text-[10.5px] uppercase tracking-[0.22em] text-[#cbd2e2]/75 group-hover:[animation-play-state:paused]">
                {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
                  <span key={`${item}-${i}`} className="flex items-center gap-7 whitespace-nowrap">
                    <span className="text-[#E2C275] shadow-[0_0_8px_rgba(226,194,117,0.6)]">◆</span>
                    <span className={i % 3 === 0 ? 'text-[#F7DDA0]' : ''}>{item}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
