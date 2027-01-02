import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUp, Check, ExternalLink } from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';
import { GithubIcon, LinkedinIcon, XIcon } from './BrandIcons';
import { soundEngine, sanctumAudio } from '../lib/sound';

const INTENTS = ['HACKATHON', 'INTERNSHIP', 'COLLABORATION', 'JUST SAY HI'] as const;
type IntentType = (typeof INTENTS)[number];

/** Format current Bengaluru (Asia/Kolkata) clock cleanly as "12:29 AM IST" */
function formatIST(date: Date): string {
  try {
    const t = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
    return `${t.toUpperCase()} IST`;
  } catch {
    return 'IST';
  }
}

/** Custom gold PDF document emblem matching the reference Command Deck */
function GoldPdfIcon({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M5 2.5H17.5L23.5 8.5V27.5C23.5 28.6 22.6 29.5 21.5 29.5H5C3.9 29.5 3 28.6 3 27.5V4.5C3 3.4 3.9 2.5 5 2.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M17 2.5V9H23.5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <text
        x="13.2"
        y="22"
        textAnchor="middle"
        fill="currentColor"
        fontSize="7.4"
        fontWeight="700"
        fontFamily="JetBrains Mono, monospace"
        letterSpacing="0.4"
      >
        PDF
      </text>
    </svg>
  );
}

/** Subtle machined corner rivet */
function Rivet({ className }: { className: string }) {
  return (
    <span
      className={`pointer-events-none absolute h-1.5 w-1.5 rounded-full border border-[#E2C275]/35 bg-[#1b1a16] shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] ${className}`}
      aria-hidden="true"
    />
  );
}

/** Sculpted 3D mechanical keycap reusing the Skills section anatomy (antique gold + matte obsidian) */
function CommandKeycap({
  className = '',
  children,
  onClick,
  href,
  ariaLabel,
  tall = false,
}: {
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  ariaLabel?: string;
  tall?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const [active, setActive] = useState(false);
  const pressed = hovered || active;

  const style: React.CSSProperties = {
    transform: pressed ? 'translateY(6px)' : 'translateY(0px)',
    borderColor: pressed ? 'rgba(226,194,117,0.9)' : 'rgba(226,194,117,0.22)',
    background: pressed
      ? 'linear-gradient(180deg, #2d261a 0%, #14120e 100%)'
      : 'linear-gradient(180deg, #232220 0%, #121216 100%)',
    boxShadow: pressed
      ? '0 2px 0 #1b150c, 0 3px 0 #050507, 0 0 26px rgba(226,194,117,0.52), inset 0 1px 1px rgba(247,221,160,0.48)'
      : '0 8px 0 #09090b, 0 10px 0 #040406, 0 14px 22px rgba(0,0,0,0.88), inset 0 1px 1px rgba(255,255,255,0.12)',
  };

  const innerClasses = `relative flex w-full flex-col items-center justify-center rounded-[10px] border px-3 text-center transition-[transform,box-shadow,border-color,background] duration-[95ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
    tall ? 'h-[112px] sm:h-[120px]' : 'h-[98px] sm:h-[108px]'
  }`;

  const handlers = {
    onMouseEnter: () => {
      setHovered(true);
      soundEngine.thock();
    },
    onMouseLeave: () => {
      setHovered(false);
      setActive(false);
    },
    onMouseDown: () => {
      setActive(true);
      soundEngine.thock();
      navigator.vibrate?.(10);
    },
    onMouseUp: () => setActive(false),
    onPointerDown: () => {
      setActive(true);
      navigator.vibrate?.(10);
    },
    onPointerUp: () => setActive(false),
    onPointerCancel: () => setActive(false),
  };

  return (
    <div
      className={`relative rounded-[13px] bg-[#050507] p-[4px] pb-[11px] transition-shadow duration-150 ${
        pressed
          ? 'shadow-[0_0_28px_rgba(226,194,117,0.42),inset_0_2px_8px_rgba(0,0,0,0.95)]'
          : 'shadow-[inset_0_2px_8px_rgba(0,0,0,0.96)]'
      } ${className}`}
    >
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          aria-label={ariaLabel}
          data-cursor="OPEN"
          onClick={() => soundEngine.thock()}
          className={innerClasses}
          style={style}
          {...handlers}
        >
          {children}
        </a>
      ) : (
        <button
          type="button"
          aria-label={ariaLabel}
          data-cursor="COPY"
          onClick={() => {
            soundEngine.thock();
            onClick?.();
          }}
          className={innerClasses}
          style={style}
          {...handlers}
        >
          {children}
        </button>
      )}

      {/* Warm gold switch LED slot peeking out right beneath each keycap */}
      <span
        className={`pointer-events-none absolute right-5 bottom-[3px] left-5 h-[2.5px] rounded-full transition-all duration-100 ${
          pressed
            ? 'bg-[#ffe5a3] opacity-100 shadow-[0_0_14px_3px_rgba(226,194,117,0.9)]'
            : 'bg-[#E2C275]/55 opacity-60 shadow-[0_0_6px_rgba(226,194,117,0.35)]'
        }`}
        aria-hidden="true"
      />
    </div>
  );
}

export function ContactCommandSection({ onReturnTop }: { onReturnTop: () => void }) {
  const sectionRef = useRef<HTMLElement>(null);
  const wordmarkLightRef = useRef<HTMLDivElement>(null);

  const [intent, setIntent] = useState<IntentType>('HACKATHON');
  const [sender, setSender] = useState('');
  const [brief, setBrief] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [istTime, setIstTime] = useState(() => formatIST(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => setIstTime(formatIST(new Date())), 15000);
    return () => window.clearInterval(id);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_DATA.contact.email);
    } catch {
      // Fallback for restricted clipboard contexts
      const el = document.createElement('textarea');
      el.value = PORTFOLIO_DATA.contact.email;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    sanctumAudio.playCopySuccess();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !sender.trim() || !brief.trim()) return;
    const emailMatch = sender.trim().match(/[^\s@]+@[^\s@]+\.[^\s@]+/);
    if (!emailMatch) {
      setSubmitError('Please include a valid email address.');
      return;
    }
    const accessKey =
      (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined) ||
      '60772300-b923-43e2-89ce-2ac0e8be780e';
    if (!accessKey) {
      setSubmitError('Form delivery is not configured yet. Please email directly.');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `[PAVAN.DEV] ${intent} inquiry`,
          intent,
          name: sender.trim(),
          email: emailMatch[0],
          message: brief.trim(),
        }),
      });
      const data = (await res.json().catch(() => null)) as { success?: boolean; message?: string } | null;
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Unable to send right now. Please try again or email directly.');
      }
      sanctumAudio.playDispatchTransmit();
      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to send right now. Please try again or email directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Shadow-until-lit warm-gold cursor spotlight across monumental PAVAN.DEV wordmark
  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const host = sectionRef.current;
    const lit = wordmarkLightRef.current;
    if (!host || !lit) return;
    const rect = host.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    lit.style.opacity = '1';
    lit.style.webkitMaskImage = `radial-gradient(280px circle at ${x}px ${y}px, rgba(0,0,0,1) 0%, rgba(0,0,0,0.5) 45%, rgba(0,0,0,0) 100%)`;
    lit.style.maskImage = `radial-gradient(280px circle at ${x}px ${y}px, rgba(0,0,0,1) 0%, rgba(0,0,0,0.5) 45%, rgba(0,0,0,0) 100%)`;
  };

  const handlePointerLeave = () => {
    if (wordmarkLightRef.current) wordmarkLightRef.current.style.opacity = '0';
  };

  return (
    <footer
      ref={sectionRef}
      id="contact"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-hidden border-t border-[#E2C275]/18 bg-[#090a0d] pt-20 sm:pt-28"
    >
      {/* Subtle architectural dark-slate radial sheen */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(226,194,117,0.06), transparent 65%)',
        }}
        aria-hidden="true"
      />

      {/* === MONUMENTAL SHADOW-UNTIL-LIT `PAVAN.DEV` BACKGROUND WORDMARK === */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-10 flex select-none items-end justify-center overflow-hidden sm:bottom-11"
        aria-hidden="true"
      >
        {/* Base deep-shadow carved stone layer */}
        <span
          className="font-display text-[15vw] font-black leading-[0.82] tracking-[0.04em] text-[#111318] sm:text-[13.5vw]"
          style={{
            textShadow: '0 -1px 0 rgba(255,255,255,0.04), 0 4px 18px rgba(0,0,0,0.95)',
          }}
        >
          PAVAN.DEV
        </span>
      </div>
      {/* Cursor-tracked warm-gold illuminated overlay layer */}
      <div
        ref={wordmarkLightRef}
        className="pointer-events-none absolute inset-0 flex select-none items-end justify-center overflow-hidden pb-10 opacity-0 transition-opacity duration-300 will-change-[opacity,mask-image] sm:pb-11"
        aria-hidden="true"
      >
        <span
          className="font-display text-[15vw] font-black leading-[0.82] tracking-[0.04em] text-transparent bg-clip-text sm:text-[13.5vw]"
          style={{
            backgroundImage:
              'linear-gradient(180deg, #fff0c2 0%, #E2C275 50%, #7d5b20 100%)',
            filter: 'drop-shadow(0 0 24px rgba(226,194,117,0.35))',
          }}
        >
          PAVAN.DEV
        </span>
      </div>

      {/* === MAIN CONTENT === */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-16 sm:px-8 sm:pb-24">
        {/* 1. Section Header */}
        <div className="reveal-up text-center">
          <div className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.26em] text-[#E2C275]">
            <span className="text-[9px]">◆</span>
            <span>07 // CONTACT</span>
          </div>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl md:text-[54px]">
            Have an idea or opportunity?{' '}
            <span className="text-[#E2C275]">Let&apos;s connect.</span>
          </h2>
          <p className="mx-auto mt-3.5 max-w-xl text-sm text-[#95928a] sm:text-base">
            Open for Hackathons, collaborations, and internships.
          </p>
        </div>

        {/* 2. Dual Side-by-Side Consoles (Command Deck first on mobile) */}
        <div className="reveal-up mt-12 grid items-stretch gap-6 lg:grid-cols-2 lg:gap-7">
          {/* === LEFT CONSOLE (Desktop) / SECOND (Mobile): DIRECT DISPATCH === */}
          <div className="order-2 flex flex-col lg:order-1">
            <div className="relative flex flex-1 flex-col rounded-[14px] border border-[#E2C275]/28 bg-gradient-to-b from-[#111217] to-[#0b0c10] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(226,194,117,0.18)] sm:p-6">
              <Rivet className="top-3 left-3" />
              <Rivet className="top-3 right-3" />
              <Rivet className="bottom-3 left-3" />
              <Rivet className="bottom-3 right-3" />

              <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.2em] text-[#E2C275]">
                ◆ DIRECT DISPATCH // TRANSMIT INQUIRY
              </div>

              {/* Intent Selector Chips */}
              <div className="mt-4 flex flex-wrap gap-2">
                {INTENTS.map((item) => {
                  const selected = intent === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        soundEngine.thock();
                        setIntent(item);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono-tech text-[9.5px] uppercase tracking-[0.14em] transition-all duration-150 ${
                        selected
                          ? 'border-[#E2C275]/85 bg-[#E2C275]/15 text-[#f7e2a8] shadow-[0_0_16px_rgba(226,194,117,0.28)]'
                          : 'border-[#E2C275]/20 bg-[#0d0e12] text-[#a7a296] hover:border-[#E2C275]/45 hover:text-[#E2C275]'
                      }`}
                    >
                      <span className="text-[7px] text-[#E2C275]">◆</span>
                      {item}
                    </button>
                  );
                })}
              </div>

              {submitted ? (
                <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-[10px] border border-[#E2C275]/40 bg-[#0b0c10]/90 px-5 py-8 text-center shadow-[inset_0_0_30px_rgba(226,194,117,0.08)]">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E2C275]/75 bg-[#E2C275]/15 text-[#E2C275] shadow-[0_0_24px_rgba(226,194,117,0.35)]">
                    <Check className="h-5 w-5" />
                  </div>
                  <div className="mt-3.5 font-mono-tech text-xs font-semibold uppercase tracking-[0.22em] text-[#E2C275]">
                    TRANSMISSION RECEIVED ✓
                  </div>
                  <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#9e998e]">
                    Logged under <span className="text-[#f3deb0]">{intent}</span>. For the fastest reply, hit the email keycap on the Command Deck or send via mail directly.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.thock();
                      setSubmitted(false);
                      setSubmitError(null);
                      setSender('');
                      setBrief('');
                    }}
                    className="mt-4 inline-flex min-h-[24px] items-center font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#E2C275]/80 underline-offset-4 transition hover:text-[#fff0c2] hover:underline"
                  >
                    + Send Another Transmission
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-4 flex flex-1 flex-col gap-3">
                  <input type="hidden" name="intent" value={intent} />
                  <label htmlFor="contact-sender" className="sr-only">
                    Your name and email
                  </label>
                  <input
                    id="contact-sender"
                    name="sender"
                    type="text"
                    required
                    value={sender}
                    onChange={(e) => setSender(e.target.value)}
                    placeholder="YOUR NAME // EMAIL"
                    aria-label="Your name and email"
                    className="w-full rounded-[8px] border border-white/10 bg-[#08090c] px-4 py-2.5 font-mono-tech text-[11px] tracking-[0.12em] text-[#f2ead8] placeholder-[#68645b] outline-none transition focus:border-[#E2C275]/65 focus:shadow-[0_0_0_1px_rgba(226,194,117,0.22)]"
                  />
                  <label htmlFor="contact-message" className="sr-only">
                    Short brief
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={4}
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    placeholder="SHORT BRIEF // HOW CAN I HELP?"
                    aria-label="Short brief"
                    className="w-full flex-1 resize-none rounded-[8px] border border-white/10 bg-[#08090c] px-4 py-3 font-mono-tech text-[11px] leading-relaxed tracking-[0.12em] text-[#f2ead8] placeholder-[#68645b] outline-none transition focus:border-[#E2C275]/65 focus:shadow-[0_0_0_1px_rgba(226,194,117,0.22)]"
                  />
                  {submitError && (
                    <p
                      role="alert"
                      className="rounded-[8px] border border-red-400/35 bg-red-950/35 px-3 py-2 font-mono-tech text-[10px] leading-relaxed tracking-[0.08em] text-red-200"
                    >
                      {submitError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    data-cursor="SEND"
                    className="group mt-1 flex w-full items-center justify-center gap-2 rounded-[9px] border border-[#E2C275]/65 bg-gradient-to-b from-[#232018] to-[#12110d] px-5 py-3 font-mono-tech text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[#f4e4bd] shadow-[0_6px_18px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(247,221,160,0.35)] transition-all duration-150 hover:border-[#f7dda0] hover:shadow-[0_0_24px_rgba(226,194,117,0.35),inset_0_1px_0_rgba(255,240,194,0.5)] active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span>{submitting ? 'SENDING...' : 'SEND TRANSMISSION'}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#E2C275] transition-transform duration-150 group-hover:translate-x-1" />
                  </button>
                </form>
              )}
            </div>

            {/* Live Status Pill directly below left console */}
            <div className="mt-3.5 flex justify-center lg:justify-start">
              <div className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-[#E2C275]/25 bg-[#0c0d11]/90 px-4 py-1.5 font-mono-tech text-[9.5px] uppercase tracking-[0.16em] text-[#c2b89e] shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E2C275] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#E2C275]" />
                </span>
                <span>BENGALURU, IN</span>
                <span className="text-[#E2C275]/55">•</span>
                <span className="text-[#f0dca8]">{istTime}</span>
                <span className="text-[#E2C275]/55">•</span>
                <span>STATUS: OPEN FOR 2027 SPRINT</span>
              </div>
            </div>
          </div>

          {/* === RIGHT CONSOLE (Desktop) / FIRST (Mobile): 5-KEY 3D MECHANICAL COMMAND DECK === */}
          <div className="order-1 flex flex-col lg:order-2">
            <div className="relative flex flex-1 flex-col justify-between rounded-[14px] border border-[#E2C275]/28 bg-gradient-to-b from-[#131419] to-[#0a0b0f] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(226,194,117,0.16)] sm:p-6">
              <Rivet className="top-3 left-3" />
              <Rivet className="top-3 right-3" />
              <Rivet className="bottom-3 left-3" />
              <Rivet className="bottom-3 right-3" />

              <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.2em] text-[#E2C275]">
                ◆ THE COMMAND DECK // CONNECT DIRECTLY
              </div>

              {/* Recessed Macro-Pad Switch Tray */}
              <div className="mt-4 flex flex-1 flex-col justify-center gap-3.5 rounded-[12px] border border-white/[0.06] bg-[#07080b] p-3 shadow-[inset_0_4px_14px_rgba(0,0,0,0.92)]">
                {/* Top Row: 2U Email Copy Key + Resume PDF Key */}
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <CommandKeycap
                    tall
                    className="sm:col-span-2"
                    ariaLabel="Copy email address"
                    onClick={handleCopyEmail}
                  >
                    <span className="break-all font-display text-[17px] font-semibold tracking-tight text-[#f4dfaa] sm:text-[19px]">
                      {PORTFOLIO_DATA.contact.email}
                    </span>
                    <span className="mt-2 inline-flex flex-wrap items-center justify-center gap-1.5 font-mono-tech text-[8.8px] uppercase tracking-[0.14em] text-[#b8ab8b]">
                      {copied ? (
                        <span className="text-[#f7e2a8]">COPIED TO CLIPBOARD ✓</span>
                      ) : (
                        <>
                          <span>CLICK TO COPY //</span>
                          <a
                            href={`mailto:${PORTFOLIO_DATA.contact.email}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              soundEngine.thock();
                            }}
                            className="inline-flex min-h-[24px] items-center gap-0.5 text-[#E2C275] underline-offset-2 hover:text-[#fff1c9] hover:underline"
                          >
                            OPEN MAIL
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        </>
                      )}
                    </span>
                  </CommandKeycap>

                  <CommandKeycap
                    tall
                    href={PORTFOLIO_DATA.contact.resume}
                    ariaLabel="View resume PDF"
                  >
                    <GoldPdfIcon className="h-7 w-7 text-[#E2C275] drop-shadow-[0_0_8px_rgba(226,194,117,0.45)]" />
                    <span className="mt-1.5 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f3e1b4]">
                      VIEW RESUME
                    </span>
                    <span className="mt-0.5 font-mono-tech text-[7.6px] uppercase tracking-[0.12em] text-[#9b8f74]">
                      UPDATED 2027 // PDF
                    </span>
                  </CommandKeycap>
                </div>

                {/* Bottom Row: 3 Equal Square Social Keys */}
                <div className="grid grid-cols-3 gap-3.5">
                  <CommandKeycap
                    href={PORTFOLIO_DATA.contact.github}
                    ariaLabel="GitHub profile"
                  >
                    <GithubIcon className="h-7 w-7 text-[#E2C275] drop-shadow-[0_0_8px_rgba(226,194,117,0.4)]" />
                    <span className="mt-2 font-mono-tech text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#e7d6a8]">
                      GITHUB
                    </span>
                  </CommandKeycap>

                  <CommandKeycap
                    href={PORTFOLIO_DATA.contact.linkedin}
                    ariaLabel="LinkedIn profile"
                  >
                    <LinkedinIcon className="h-7 w-7 text-[#E2C275] drop-shadow-[0_0_8px_rgba(226,194,117,0.4)]" />
                    <span className="mt-2 font-mono-tech text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#e7d6a8]">
                      LINKEDIN
                    </span>
                  </CommandKeycap>

                  <CommandKeycap
                    href={PORTFOLIO_DATA.contact.x}
                    ariaLabel="X / Twitter profile"
                  >
                    <XIcon className="h-6 w-6 text-[#E2C275] drop-shadow-[0_0_8px_rgba(226,194,117,0.4)]" />
                    <span className="mt-2.5 font-mono-tech text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#e7d6a8]">
                      X / TWITTER
                    </span>
                  </CommandKeycap>
                </div>
              </div>
            </div>

            {/* Matching spacer height on desktop so both consoles stay visually aligned */}
            <div className="mt-3.5 hidden h-[30px] lg:block" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* === 4. ARCHITECTURAL 3-COLUMN FOOTER COLOPHON === */}
      <div className="relative z-10 border-t border-[#E2C275]/18 bg-[#07080b]/90 px-4 py-3.5 backdrop-blur-sm sm:px-8">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-2 text-center font-mono-tech text-[9.5px] uppercase tracking-[0.18em] text-[#8d877a] sm:grid-cols-3">
          <div className="sm:text-left">
            BLR, INDIA <span className="text-[#E2C275]/55">•</span>{' '}
            <span className="text-[#cfc2a3]">{istTime}</span>
          </div>
          <div>
            © 2027 PAVAN GOWDA S <span className="text-[#E2C275]/55">•</span> ENGINEERED TO BUILD
          </div>
          <div className="sm:text-right">
            <button
              type="button"
              onClick={() => {
                soundEngine.thock();
                onReturnTop();
              }}
              data-cursor="LOOP"
              className="inline-flex min-h-[24px] items-center gap-1.5 text-[#E2C275]/85 transition hover:text-[#fff1c9]"
            >
              <ArrowUp className="h-3 w-3" />
              <span>SCROLL ↓ OR JUMP TO TOP</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
