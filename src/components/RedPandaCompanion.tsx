import { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../lib/sound';

type PandaMood = 'idle' | 'alert' | 'walk' | 'snooze' | 'happy' | 'shy' | 'annoyed' | 'angry';
type EdgeSide = 'bottom' | 'right' | 'top' | 'left';

const SIZE = 96;
const MARGIN = 10;
const TOP_SAFE = 68;

const HAPPY_LINES = ['boop!', 'heehee!', 'hi!', 'yay!'];
const SHY_LINES = ['*peek*', 'ooh!', 'nice!'];
const WAKE_LINES = ['oh, hi!', 'awake!', 'back?'];
const ANNOYED_LINES = ['hey!', 'stop!', 'grr…'];
const ANGRY_LINES = ['GRRR!!', 'BACK OFF!', 'RAWWR!'];

const SECTION_CUES: Record<string, string[]> = {
  home: ['double-click him!', 'shake the cursor!', 'welcome!'],
  morph: ['scroll slow!', 'watch the P split!'],
  about: ['play with the hand!', 'hover the 3D orb!'],
  projects: ['click a card to zoom!', 'scatter the stream!'],
  skills: ['light up the hex grid!', 'move cursor here!'],
  journey: ['RNSIT · B.E. CSE!', 'HiDevs Intern!'],
  achievements: ['Best Use of BAND!', 'Top 10 × 3!'],
  contact: ['say hi to Pavan!', 'scroll down to loop!'],
};

function getSectionCue(): string {
  const ids = ['contact', 'achievements', 'journey', 'skills', 'projects', 'about', 'morph', 'home'];
  for (const id of ids) {
    const el = document.getElementById(id);
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.top <= window.innerHeight * 0.45 && r.bottom >= 80) {
        const list = SECTION_CUES[id];
        if (list) return pick(list);
      }
    }
  }
  return pick(HAPPY_LINES);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Smooth closed perimeter track around the 4 outer edges of the viewport. */
function samplePerimeter(t: number, vw: number, vh: number): { x: number; y: number; side: EdgeSide; angle: number } {
  const u = ((t % 1) + 1) % 1;
  const minX = MARGIN + SIZE * 0.5;
  const maxX = Math.max(minX + 10, vw - MARGIN - SIZE * 0.5);
  const minY = TOP_SAFE + SIZE * 0.5;
  const maxY = Math.max(minY + 10, vh - MARGIN - SIZE * 0.5);

  if (u < 0.3) {
    const f = u / 0.3;
    return { x: minX + (maxX - minX) * f, y: maxY, side: 'bottom', angle: 0 };
  }
  if (u < 0.5) {
    const f = (u - 0.3) / 0.2;
    return { x: maxX, y: maxY - (maxY - minY) * f, side: 'right', angle: -90 };
  }
  if (u < 0.8) {
    const f = (u - 0.5) / 0.3;
    return { x: maxX - (maxX - minX) * f, y: minY, side: 'top', angle: 180 };
  }
  const f = (u - 0.8) / 0.2;
  return { x: minX, y: minY + (maxY - minY) * f, side: 'left', angle: 90 };
}

function closestPerimeterT(cx: number, cy: number, vw: number, vh: number): number {
  const dBottom = Math.abs(vh - cy);
  const dTop = Math.abs(cy - TOP_SAFE);
  const dLeft = Math.abs(cx);
  const dRight = Math.abs(vw - cx);
  const minD = Math.min(dBottom, dTop, dLeft, dRight);

  const fx = Math.max(0, Math.min(1, cx / Math.max(1, vw)));
  const fy = Math.max(0, Math.min(1, (cy - TOP_SAFE) / Math.max(1, vh - TOP_SAFE)));

  if (minD === dBottom) return fx * 0.3;
  if (minD === dRight) return 0.3 + (1 - fy) * 0.2;
  if (minD === dTop) return 0.5 + (1 - fx) * 0.3;
  return 0.8 + fy * 0.2;
}

function shortestDeltaT(from: number, to: number): number {
  let d = to - from;
  while (d > 0.5) d -= 1;
  while (d < -0.5) d += 1;
  return d;
}

function lerpAngle(current: number, target: number, factor: number): number {
  let diff = ((target - current + 540) % 360) - 180;
  return current + diff * factor;
}

/**
 * Upgraded 3D-Shaded Articulated Baby Red Panda on a Lush Mini Grass Base:
 * - While you actively move your cursor, he stays calmly in place and just tracks you with his eyes!
 * - Once your cursor rests for ~2.4s, he wakes up and smoothly walks along the perimeter edge to meet you.
 * - After arriving and resting ~3.5s, he curls up and snoozes on his cozy grass bed.
 * - Rich volumetric 3D shading, soft fur highlights, whiskers, swaying grass blades & tiny blossoms.
 */
export function RedPandaCompanion() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState(false);
  const [mood, setMood] = useState<PandaMood>('idle');
  const [facing, setFacing] = useState<1 | -1>(1);
  const [speech, setSpeech] = useState('');
  const [blink, setBlink] = useState(false);
  const [pupil, setPupil] = useState({ x: 0, y: 0 });
  const [phase, setPhase] = useState(0);
  const [edgeAngle, setEdgeAngle] = useState(0);

  const sRef = useRef({
    t: 0.24,
    targetT: 0.24,
    angle: 0,
    mood: 'idle' as PandaMood,
    pokes: 0,
    lastPokeAt: 0,
    moodUntil: 0,
    lastCursorMoveAt: performance.now(),
    cursorX: 0,
    cursorY: 0,
    anchorX: -999,
    anchorY: -999,
    lastCueAt: 0,
    settledForTravel: false,
    arrivedAt: performance.now(),
    phase: 0,
    facing: 1 as 1 | -1,
    lastTurnAt: 0,
    lastBlinkAt: 0,
  });

  const say = (text: string, ms = 1600) => {
    setSpeech(text);
    window.setTimeout(() => setSpeech((c) => (c === text ? '' : c)), ms);
  };

  useEffect(() => {
    if (hidden) return;
    const s = sRef.current;

    const onMove = (e: MouseEvent) => {
      s.cursorX = e.clientX;
      s.cursorY = e.clientY;
      const now = performance.now();
      s.lastCursorMoveAt = now;

      // Immediately wake up with a cute reaction if user moves while panda is sleeping!
      if (s.mood === 'snooze') {
        s.mood = 'alert';
        setMood('alert');
        s.moodUntil = now + 520;
        s.arrivedAt = now;
        say(pick(WAKE_LINES), 1300);
      }

      if (s.mood === 'angry') return;

      // Pixel-space anchor lock (220px):
      // Small wiggles (left/right/up/down in the same spot) NEVER force the panda to move!
      const distFromAnchor = Math.hypot(e.clientX - s.anchorX, e.clientY - s.anchorY);
      if (s.anchorX > -500 && distFromAnchor < 220) return;

      s.anchorX = e.clientX;
      s.anchorY = e.clientY;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const normX = e.clientX / Math.max(1, vw);
      // Clean Left / Right half mapping with wide neutral zone (0.40..0.60)
      if (normX > 0.4 && normX < 0.6) return;

      const nextT =
        normX <= 0.4
          ? closestPerimeterT(Math.min(e.clientX, vw * 0.25), e.clientY, vw, vh)
          : closestPerimeterT(Math.max(e.clientX, vw * 0.75), e.clientY, vw, vh);

      if (Math.abs(shortestDeltaT(s.targetT, nextT)) > 0.08) {
        s.targetT = nextT;
      }
    };

    const onScroll = () => {
      s.lastCursorMoveAt = performance.now();
      if (s.mood !== 'angry') {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const ratio = Math.min(1, Math.max(0, window.scrollY / max));
        // Subtle companion glide down the right/bottom perimeter while scrolling
        if (performance.now() - s.lastCursorMoveAt < 200) {
          s.targetT = closestPerimeterT(s.cursorX || window.innerWidth * 0.85, s.cursorY || (ratio * window.innerHeight), window.innerWidth, window.innerHeight);
        }
      }
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    let raf = 0;
    let lastNow = performance.now();
    let frameCount = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      frameCount++;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const idleMs = now - s.lastCursorMoveAt;

      const speedMult =
        s.mood === 'angry' ? 3.8 : s.mood === 'happy' ? 2.5 : s.mood === 'walk' ? 1.85 : 0.85;
      s.phase += dt * 4.2 * speedMult;

      // Natural blinking
      if (now - s.lastBlinkAt > 3200 && s.mood !== 'snooze' && s.mood !== 'angry') {
        s.lastBlinkAt = now;
        setBlink(true);
        window.setTimeout(() => setBlink(false), 145);
      }

      // Cool down pokes
      if (s.pokes > 0 && now - s.lastPokeAt > 4800 && s.mood !== 'angry') {
        s.pokes = Math.max(0, s.pokes - 1);
        s.lastPokeAt = now;
      }

      // === CALM, SLOW-MEDIUM PERIMETER FOLLOW + SMART SECTION CUES ===
      if (s.mood === 'happy' || s.mood === 'shy' || s.mood === 'annoyed' || s.mood === 'alert') {
        if (now > s.moodUntil) {
          s.mood = 'idle';
          setMood('idle');
          s.arrivedAt = now;
        }
      } else if (s.mood === 'angry') {
        if (now > s.moodUntil) {
          s.pokes = 0;
          s.targetT = (s.t + 0.34) % 1;
          s.mood = 'walk';
          setMood('walk');
          say('*huff*', 1300);
        }
      } else {
        const deltaT = shortestDeltaT(s.t, s.targetT);
        const absDelta = Math.abs(deltaT);

        if (absDelta > 0.022) {
          // ~35% slower smooth strolling speed — calm, graceful, never zooms!
          const pace = Math.min(absDelta, Math.max(0.028, absDelta * 0.65) * dt);
          s.t = ((s.t + Math.sign(deltaT) * pace) % 1 + 1) % 1;

          const desiredFacing: 1 | -1 = deltaT >= 0 ? 1 : -1;
          if (desiredFacing !== s.facing && absDelta > 0.06 && now - s.lastTurnAt > 650) {
            s.facing = desiredFacing;
            s.lastTurnAt = now;
            setFacing(s.facing);
          }

          if (s.mood !== 'walk') {
            s.mood = 'walk';
            setMood('walk');
          }
        } else {
          if (s.mood === 'walk') {
            s.arrivedAt = now;
            const roll = Math.random();
            if (now - s.lastCueAt > 7500 && roll < 0.55) {
              s.lastCueAt = now;
              s.mood = 'happy';
              setMood('happy');
              s.moodUntil = now + 1300;
              say(getSectionCue(), 2200);
            } else if (roll < 0.78) {
              s.mood = 'shy';
              setMood('shy');
              s.moodUntil = now + 1200;
              say(pick(SHY_LINES), 1500);
            } else {
              s.mood = 'idle';
              setMood('idle');
            }
          } else if (s.mood === 'idle') {
            // Sleep calmly ONLY after cursor has stayed still for 4.2s
            if (idleMs > 4200 && now - s.arrivedAt > 2500) {
              s.mood = 'snooze';
              setMood('snooze');
            }
          }
        }
      }

      const pos = samplePerimeter(s.t, vw, vh);
      // Keep the panda clear of the Hero CTA buttons (Explore Projects / Contact) only
      let drawX = pos.x;
      let drawY = pos.y;
      if (window.scrollY < vh * 0.85) {
        const heroBtns = document.querySelectorAll<HTMLElement>('#home button');
        const half = SIZE * 0.5;
        for (const btn of heroBtns) {
          const r = btn.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          const overlapsX = drawX + half > r.left - 8 && drawX - half < r.right + 8;
          const overlapsY = drawY + half > r.top - 8 && drawY - half < r.bottom + 8;
          if (overlapsX && overlapsY) {
            drawY = r.top - half - 10;
          }
        }
      }
      // Butter-smooth corner rotation instead of abrupt snapping!
      s.angle = lerpAngle(s.angle, pos.angle, 0.14);

      if (rootRef.current) {
        rootRef.current.style.transform = `translate3d(${drawX - SIZE / 2}px, ${drawY - SIZE / 2}px, 0)`;
      }

      if (frameCount % 2 === 0) {
        setPhase(s.phase);
        setEdgeAngle(s.angle);
        const dx = s.cursorX - pos.x;
        const dy = s.cursorY - pos.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        setPupil({
          x: Math.max(-2.4, Math.min(2.4, (dx / d) * 2.4)) * s.facing,
          y: Math.max(-2.0, Math.min(2.0, (dy / d) * 2.0)),
        });
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [hidden]);

  const handlePoke = (e: React.MouseEvent) => {
    e.stopPropagation();
    const s = sRef.current;
    const now = performance.now();
    s.pokes += 1;
    s.lastPokeAt = now;
    s.lastCursorMoveAt = now;
    s.settledForTravel = true;

    if (s.pokes <= 2) {
      s.mood = 'happy';
      setMood('happy');
      s.moodUntil = now + 1350;
      say(pick(HAPPY_LINES), 1300);
      soundEngine.ping(680, 0.07, 0.03);
      if (window.scrollY < window.innerHeight * 0.45) {
        window.dispatchEvent(new CustomEvent('pavan:scatter-portrait'));
      }
    } else if (s.pokes <= 4) {
      s.mood = 'annoyed';
      setMood('annoyed');
      s.moodUntil = now + 1400;
      say(pick(ANNOYED_LINES), 1300);
      soundEngine.ping(340, 0.08, 0.03);
    } else if (s.pokes <= 6) {
      s.mood = 'angry';
      setMood('angry');
      s.moodUntil = now + 2100;
      say(pick(ANGRY_LINES), 1900);
      soundEngine.boom();
    } else {
      s.pokes = 0;
      s.targetT = (s.t + 0.34) % 1;
      s.mood = 'walk';
      setMood('walk');
      say('hmph!', 1200);
    }
  };

  // === SMOOTH 3D-LIKE ARTICULATED KINEMATICS ===
  const isWalking = mood === 'walk';
  const isSnooze = mood === 'snooze';
  const isAlert = mood === 'alert';
  const isShy = mood === 'shy';
  const isAngry = mood === 'angry';
  const isAnnoyed = mood === 'annoyed';
  const isHappy = mood === 'happy';

  const walkSwing = isWalking ? Math.sin(phase) * 22 : 0;
  const bodyBob = isWalking
    ? Math.abs(Math.sin(phase)) * -4.2
    : isHappy
    ? Math.abs(Math.sin(phase)) * -10
    : isAlert
    ? -4
    : isAngry
    ? Math.sin(phase * 3) * 2.2
    : isSnooze
    ? Math.sin(phase * 0.45) * 1.1
    : Math.sin(phase * 0.75) * 1.6;

  const tailWag = isAngry
    ? Math.sin(phase * 2.2) * 24
    : isHappy
    ? Math.sin(phase * 1.7) * 20
    : isSnooze
    ? -20 + Math.sin(phase * 0.38) * 3.5
    : Math.sin(phase * 0.65) * 13;

  const grassSway = Math.sin(phase * 0.55) * 3;
  const earTwitch = isAngry ? -15 : isAnnoyed ? -9 : isAlert ? 6 : Math.sin(phase * 0.85) * 3.5;

  const armWave = isHappy
    ? -42 + Math.sin(phase * 2.1) * 24
    : isAngry
    ? -50 + Math.sin(phase * 3.0) * 18
    : isSnooze
    ? 16
    : isWalking
    ? -walkSwing * 0.65
    : Math.sin(phase * 0.55) * 5;

  return (
    <>
      {/* Discrete corner toggle */}
      <button
        onClick={() => setHidden((h) => !h)}
        aria-label={hidden ? 'Show Red Panda companion' : 'Hide Red Panda companion'}
        className="fixed bottom-4 left-4 z-40 flex h-8 items-center gap-1.5 rounded-full border border-white/15 bg-black/70 px-3 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-white/75 backdrop-blur-md transition hover:border-[#84cc16] hover:text-[#bef264]"
      >
        <span>{hidden ? '🐾' : isSnooze ? '💤' : isAngry ? '💢' : '🌿'}</span>
        <span className="hidden sm:inline">{hidden ? 'Wake Panda' : isSnooze ? 'Snoozing' : mood}</span>
      </button>

      {/* Perimeter-Tracked 3D-Shaded Baby Red Panda + Cozy Grass Base */}
      {!hidden && (
        <div
          ref={rootRef}
          onClick={handlePoke}
          data-cursor={isAngry ? 'RUN' : 'PET'}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handlePoke(e as unknown as React.MouseEvent);
          }}
          aria-label="Interactive animated Baby Red Panda on a grass base along screen edge"
          className="fixed top-0 left-0 z-30 cursor-pointer select-none focus:outline-none"
          style={{ width: SIZE, height: SIZE }}
        >
          {speech && (
            <div
              className={`pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono-tech text-[9px] font-semibold backdrop-blur-md ${
                isAngry
                  ? 'border-red-500/80 bg-red-950/90 text-red-200'
                  : 'border-[#a3e635]/60 bg-black/85 text-[#e4f9b0]'
              }`}
            >
              {speech}
            </div>
          )}

          {isSnooze && (
            <span className="pointer-events-none absolute -top-2 right-2 animate-bounce font-mono-tech text-[11px] font-bold text-[#68e8ff]">
              zZ
            </span>
          )}
          {isAlert && (
            <span className="pointer-events-none absolute -top-2 right-2 font-mono-tech text-xs font-bold text-[#d2ff00]">
              !
            </span>
          )}
          {isAngry && (
            <span className="pointer-events-none absolute -top-2 right-1 animate-ping text-xs">💢</span>
          )}
          {isHappy && (
            <span className="pointer-events-none absolute -top-2 right-1 animate-bounce text-xs text-[#ff6b8b]">♥</span>
          )}
          {isShy && (
            <span className="pointer-events-none absolute -top-2 right-1 animate-pulse text-xs text-[#fde047]">✦</span>
          )}

          <svg
            viewBox="-54 -56 108 108"
            className="h-full w-full overflow-visible"
            style={{
              transform: `rotate(${edgeAngle}deg)`,
              filter: isAngry
                ? 'drop-shadow(0 0 14px rgba(239,68,68,0.85))'
                : 'drop-shadow(0 8px 16px rgba(0,0,0,0.82))',
              transition: 'filter 0.25s ease',
            }}
          >
            <defs>
              {/* Soft 3D moss/grass mound gradients */}
              <radialGradient id="rp-soil" cx="50%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#65a30d" />
                <stop offset="52%" stopColor="#3f6212" />
                <stop offset="100%" stopColor="#1a2e05" />
              </radialGradient>
              <linearGradient id="rp-dirt" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#5c3a21" />
                <stop offset="100%" stopColor="#26160a" />
              </linearGradient>

              {/* Plush 3D red-panda fur shading */}
              <radialGradient id="rp-fur3d" cx="38%" cy="26%" r="76%">
                <stop offset="0%" stopColor="#ffaa55" />
                <stop offset="38%" stopColor="#eb6b20" />
                <stop offset="76%" stopColor="#b33d0c" />
                <stop offset="100%" stopColor="#611b04" />
              </radialGradient>
              <radialGradient id="rp-belly3d" cx="46%" cy="28%" r="70%">
                <stop offset="0%" stopColor="#704229" />
                <stop offset="55%" stopColor="#3d2013" />
                <stop offset="100%" stopColor="#1a0c06" />
              </radialGradient>
              <linearGradient id="rp-tail3d" x1="0%" y1="0%" x2="100%" y2="20%">
                <stop offset="0%" stopColor="#f07e2d" />
                <stop offset="22%" stopColor="#6e290b" />
                <stop offset="48%" stopColor="#ff943b" />
                <stop offset="74%" stopColor="#592008" />
                <stop offset="100%" stopColor="#c94f14" />
              </linearGradient>
              <radialGradient id="rp-eye-gloss" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#3b2316" />
                <stop offset="100%" stopColor="#090503" />
              </radialGradient>
            </defs>

            {/* === LUSH MINI GRASS BASE (cozy grounded island!) === */}
            <g transform="translate(0, 39)">
              {/* Soft earth underside */}
              <ellipse cx="0" cy="4" rx="33" ry="7.5" fill="url(#rp-dirt)" />
              {/* Mossy grass top cushion */}
              <ellipse cx="0" cy="1" rx="35" ry="7.2" fill="url(#rp-soil)" stroke="#1e3807" strokeWidth="0.9" />
              {/* Ground contact shadow under panda */}
              <ellipse cx="0" cy="0.5" rx={isSnooze ? 21 : 17} ry="4.2" fill="#0d1a03" opacity="0.58" />

              {/* Swaying grass blades around back/sides */}
              <g transform={`rotate(${grassSway * 0.45})`}>
                <path d="M -27 1 Q -32 -7 -29 -13 Q -25 -6 -24 1 Z" fill="#65a30d" />
                <path d="M -22 2 Q -25 -8 -20 -15 Q -18 -6 -19 2 Z" fill="#84cc16" />
                <path d="M 22 2 Q 24 -7 28 -12 Q 27 -5 25 2 Z" fill="#65a30d" />
                <path d="M 27 1 Q 33 -6 32 -13 Q 27 -5 24 1 Z" fill="#84cc16" />
              </g>
              <g transform={`rotate(${-grassSway * 0.35})`}>
                <path d="M -14 3 Q -17 -3 -13 -8 Q -11 -2 -11 3 Z" fill="#a3e635" opacity="0.9" />
                <path d="M 15 3 Q 18 -3 14 -8 Q 12 -2 12 3 Z" fill="#a3e635" opacity="0.9" />
                {/* Tiny blossom specks */}
                <circle cx="-24" cy="2.5" r="2" fill="#fef08a" />
                <circle cx="-24" cy="2.5" r="0.8" fill="#f97316" />
                <circle cx="25" cy="3" r="1.8" fill="#e0f2fe" />
                <circle cx="25" cy="3" r="0.7" fill="#38bdf8" />
              </g>
            </g>

            {/* === PANDA CHARACTER GROUP === */}
            <g transform={`scale(${facing}, 1) translate(0, ${bodyBob})`}>
              {/* === FLUFFY 3D STRIPED TAIL === */}
              <g transform={`translate(-14, 17) rotate(${tailWag})`}>
                <path
                  d="M 0 0 C -19 -5 -33 7 -30 20 C -27 29 -13 29 -3 18 C 3 12 4 4 0 0 Z"
                  fill="url(#rp-tail3d)"
                  stroke="#3b1404"
                  strokeWidth="1"
                />
                <path d="M -9 2 Q -12 10 -6 15" stroke="#3d1504" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.6" />
                <path d="M -19 6 Q -22 15 -14 21" stroke="#3d1504" strokeWidth="3.6" fill="none" strokeLinecap="round" opacity="0.65" />
                <path d="M -27 12 Q -28 19 -22 24" stroke="#2d0e03" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.72" />
                {/* Soft sunlit rim highlight along top curve */}
                <path d="M -4 0 C -16 -3 -26 4 -27 12" stroke="#ffd8a8" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.38" />
              </g>

              {/* === BACK LEG === */}
              <g transform={`translate(-10, 26) rotate(${-walkSwing})`}>
                <rect x="-5.8" y="-2" width="11.6" height="16.5" rx="5.8" fill="#2c150c" />
                <ellipse cx="1.2" cy="14" rx="6.6" ry="3.8" fill="#180b06" />
              </g>

              {/* === BACK ARM === */}
              <g transform={`translate(-13, 10) rotate(${walkSwing * 0.7})`}>
                <rect x="-4.8" y="-2" width="9.6" height="15.5" rx="4.8" fill="#3a1c10" />
                <circle cx="0" cy="13.5" r="4.8" fill="#1e0e07" />
              </g>

              {/* === PLUSH 3D CHUBBY BODY === */}
              <ellipse
                cx="0"
                cy="18"
                rx={isSnooze ? 18.5 : 16.5}
                ry={isSnooze ? 12.5 : 14.5}
                fill="url(#rp-belly3d)"
              />
              {/* Warm chestnut shoulder fluff wrap */}
              <path
                d="M -15 11 Q 0 19 15 11 Q 14 2 0 1 Q -14 2 -15 11 Z"
                fill="url(#rp-fur3d)"
                opacity="0.75"
              />
              {/* Soft 3D rim light */}
              <ellipse cx="-5" cy="15" rx="6" ry="3.5" fill="#ffb878" opacity="0.16" />

              {/* === FRONT LEG === */}
              <g transform={`translate(9, 26) rotate(${walkSwing})`}>
                <rect x="-5.8" y="-2" width="11.6" height="16.5" rx="5.8" fill="#381b10" />
                <ellipse cx="2" cy="14" rx="6.8" ry="3.8" fill="#180b06" />
              </g>

              {/* === FRONT ARM === */}
              <g transform={`translate(13.5, 10) rotate(${armWave})`}>
                <rect x="-4.8" y="-2" width="9.6" height="15.5" rx="4.8" fill="#4d2616" />
                <circle cx="0" cy="13.5" r="5" fill="#211008" />
                {(isHappy || isAngry || isAlert) && (
                  <>
                    <circle cx="0" cy="14.2" r="2.2" fill="#f3a696" opacity="0.92" />
                    <circle cx="-2.1" cy="11.8" r="0.9" fill="#f3a696" opacity="0.85" />
                    <circle cx="0" cy="11.2" r="0.9" fill="#f3a696" opacity="0.85" />
                    <circle cx="2.1" cy="11.8" r="0.9" fill="#f3a696" opacity="0.85" />
                  </>
                )}
              </g>

              {/* === 3D SCULPTED HEAD === */}
              <g transform={`translate(0, ${isSnooze ? 8 : -2}) rotate(${isSnooze ? 15 : isAnnoyed ? -6 : isAlert ? 4 : Math.sin(phase * 0.5) * 2.5})`}>
                {/* Left Ear */}
                <g transform={`translate(-15.5, -18) rotate(${-22 + earTwitch})`}>
                  <ellipse cx="0" cy="0" rx="9" ry="10" fill="#fbf3e8" />
                  <ellipse cx="0.6" cy="1.4" rx="6.5" ry="7.4" fill="url(#rp-fur3d)" />
                  <ellipse cx="1.2" cy="2.6" rx="3.4" ry="4.2" fill="#f5c0b5" opacity="0.55" />
                </g>
                {/* Right Ear */}
                <g transform={`translate(15.5, -18) rotate(${22 - earTwitch})`}>
                  <ellipse cx="0" cy="0" rx="9" ry="10" fill="#fbf3e8" />
                  <ellipse cx="-0.6" cy="1.4" rx="6.5" ry="7.4" fill="url(#rp-fur3d)" />
                  <ellipse cx="-1.2" cy="2.6" rx="3.4" ry="4.2" fill="#f5c0b5" opacity="0.55" />
                </g>

                {/* Head Sphere */}
                <ellipse cx="0" cy="-2" rx="23" ry="19.8" fill="url(#rp-fur3d)" stroke="#4f1b06" strokeWidth="0.9" />
                {/* Top sunlit crown highlight for real 3D plush volume */}
                <ellipse cx="-5" cy="-14" rx="10" ry="4.5" fill="#ffd9ad" opacity="0.34" />

                {/* Fluffy cream cheek patches */}
                <ellipse cx="-14.5" cy="4.2" rx="8" ry="6.2" fill="#fdf6ec" />
                <ellipse cx="14.5" cy="4.2" rx="8" ry="6.2" fill="#fdf6ec" />
                {/* Subtle whiskers */}
                <path d="M -18 5 L -25 3.5 M -18 7.5 L -25 8.5" stroke="#ffffff" strokeWidth="0.85" strokeLinecap="round" opacity="0.65" />
                <path d="M 18 5 L 25 3.5 M 18 7.5 L 25 8.5" stroke="#ffffff" strokeWidth="0.85" strokeLinecap="round" opacity="0.65" />

                {/* Cream Muzzle */}
                <ellipse cx="0" cy="5.8" rx="9.8" ry="7.5" fill="#fff9f0" />

                {/* Cream Eyebrow Spots */}
                <ellipse cx="-8.8" cy="-9.8" rx="4" ry="2.3" fill="#fff9f0" transform={`rotate(${isAngry ? 25 : -14} -8.8 -9.8)`} />
                <ellipse cx="8.8" cy="-9.8" rx="4" ry="2.3" fill="#fff9f0" transform={`rotate(${isAngry ? -25 : 14} 8.8 -9.8)`} />

                {/* Soft rosy blush on every cute expression! */}
                {(isHappy || isAngry || isAlert || isShy || mood === 'idle') && (
                  <>
                    <ellipse
                      cx="-14.5"
                      cy="6.2"
                      rx="4.3"
                      ry="2.2"
                      fill={isAngry ? '#ef4444' : '#fb7185'}
                      opacity={isShy ? 0.78 : isHappy || isAngry ? 0.56 : 0.28}
                    />
                    <ellipse
                      cx="14.5"
                      cy="6.2"
                      rx="4.3"
                      ry="2.2"
                      fill={isAngry ? '#ef4444' : '#fb7185'}
                      opacity={isShy ? 0.78 : isHappy || isAngry ? 0.56 : 0.28}
                    />
                  </>
                )}

                {/* Expressive Glossy 3D Eyes */}
                {isSnooze || blink ? (
                  <>
                    <path d="M -12.5 -1 Q -8.8 3.2 -5 -1" stroke="#241109" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                    <path d="M 5 -1 Q 8.8 3.2 12.5 -1" stroke="#241109" strokeWidth="2.4" fill="none" strokeLinecap="round" />
                  </>
                ) : isHappy ? (
                  <>
                    <path d="M -12.5 0 Q -8.8 -5.4 -5 0" stroke="#241109" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                    <path d="M 5 0 Q 8.8 -5.4 12.5 0" stroke="#241109" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                  </>
                ) : (
                  <>
                    <circle cx="-8.8" cy="-2" r="4.9" fill="url(#rp-eye-gloss)" />
                    <circle cx="8.8" cy="-2" r="4.9" fill="url(#rp-eye-gloss)" />
                    <circle cx={-8.8 + pupil.x * 0.48} cy={-2.2 + pupil.y * 0.48} r="2.1" fill="#ffffff" />
                    <circle cx={8.8 + pupil.x * 0.48} cy={-2.2 + pupil.y * 0.48} r="2.1" fill="#ffffff" />
                    <circle cx={-10.2 + pupil.x * 0.18} cy={-0.3} r="0.9" fill="#ffffff" opacity="0.72" />
                    <circle cx={7.4 + pupil.x * 0.18} cy={-0.3} r="0.9" fill="#ffffff" opacity="0.72" />
                  </>
                )}

                {/* Angry / Annoyed brows */}
                {(isAngry || isAnnoyed) && (
                  <>
                    <path d={isAngry ? 'M -14 -6.8 L -4.5 -2.5' : 'M -13.5 -5.8 L -5 -4'} stroke="#2b1105" strokeWidth="2.6" strokeLinecap="round" />
                    <path d={isAngry ? 'M 14 -6.8 L 4.5 -2.5' : 'M 13.5 -5.8 L 5 -4'} stroke="#2b1105" strokeWidth="2.6" strokeLinecap="round" />
                  </>
                )}

                {/* Glossy 3D Nose */}
                <ellipse cx="0" cy="3.6" rx="3.5" ry="2.4" fill="#180c07" />
                <ellipse cx="-1" cy="2.8" rx="1.15" ry="0.65" fill="#ffffff" opacity="0.72" />

                {/* Morphing Mouth */}
                {isAngry ? (
                  <path d="M -5 10.2 Q 0 5.5 5 10.2 Z" fill="#2b0f0a" />
                ) : isAnnoyed ? (
                  <path d="M -4.5 9.2 L 4.5 8.5" stroke="#2b1206" strokeWidth="1.9" strokeLinecap="round" />
                ) : isShy ? (
                  <path d="M -4.5 8.4 Q -2 6.8 0 8.6 Q 2 10.4 4.5 8.4" stroke="#2b1206" strokeWidth="1.7" fill="none" strokeLinecap="round" />
                ) : isHappy ? (
                  <path d="M -5.2 7.2 Q 0 13.8 5.2 7.2 Z" fill="#f07178" stroke="#2b1206" strokeWidth="1.3" />
                ) : isAlert ? (
                  <circle cx="0" cy="9.2" r="2.2" fill="#e06666" stroke="#2b1206" strokeWidth="1.2" />
                ) : (
                  <path d="M -4.2 7.5 Q 0 11.2 4.2 7.5" stroke="#2b1206" strokeWidth="1.8" fill="none" strokeLinecap="round" />
                )}
              </g>
            </g>
          </svg>
        </div>
      )}
    </>
  );
}
