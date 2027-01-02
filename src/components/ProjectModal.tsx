import { useEffect, useRef } from 'react';
import { ArrowUpRight, X, Layers, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { GithubIcon } from './BrandIcons';
import type { ProjectItem } from '../data/portfolio';
import { soundEngine } from '../lib/sound';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Idea #6: Deep "Zoom-In / Zoom-Out" portal modal when clicking any project.
 */
export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!project) return;
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    soundEngine.ping(580, 0.1, 0.04);

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 0);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => el.offsetParent !== null);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      openerRef.current?.focus();
      openerRef.current = null;
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/82 p-4 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} project details`}
      onClick={onClose}
    >
      {/* Expanding portal shockwave ring */}
      <div
        className="animate-portal-ring pointer-events-none absolute h-64 w-64 rounded-full border-2"
        style={{ borderColor: project.accent }}
      />

      <div
        ref={dialogRef}
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        className="animate-portal-dive notch-card relative max-h-[88vh] w-full max-w-3xl overflow-y-auto p-6 sm:p-9 shadow-[0_40px_120px_rgba(0,0,0,0.9)]"
        style={{ borderColor: `${project.accent}70` }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.22em]" style={{ color: project.accent }}>
              PROJECT {project.index} // DEEP DIVE
            </div>
            <h3 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {project.title}
            </h3>
            <p className="mt-1 font-serif-accent text-xl italic text-white/75">{project.tagline}</p>
          </div>

          <button
            ref={closeBtnRef}
            onClick={() => {
              soundEngine.ping(340, 0.06, 0.03);
              onClose();
            }}
            data-cursor="ZOOM"
            aria-label="Close project details"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white transition hover:border-[#d2ff00] hover:text-[#d2ff00]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-6 text-base leading-relaxed text-[#cfd4e2]">{project.description}</p>

        {project.context && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono-tech text-[11px] text-white/80">
            <Layers className="h-3.5 w-3.5" style={{ color: project.accent }} />
            {project.context}
          </div>
        )}

        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          <div className="rounded-sm border border-white/10 bg-white/[0.03] p-4">
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#ff6a2b]">
              The Problem
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#c6cbd9]">{project.problem}</p>
          </div>
          <div className="rounded-sm border border-white/10 bg-white/[0.03] p-4">
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.2em]" style={{ color: project.accent }}>
              The Solution
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#c6cbd9]">{project.solution}</p>
          </div>
        </div>

        {project.capabilities && (
          <div className="mt-6">
            <div className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#8b93a7]">
              Documented Capabilities
            </div>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {project.capabilities.map((cap) => (
                <li key={cap} className="flex items-start gap-2 text-sm text-[#dbe0ec]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: project.accent }} />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6">
          <div className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#8b93a7]">
            Technologies Used
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono-tech text-[11px] text-white/90"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-start gap-2 rounded-sm border border-amber-400/25 bg-amber-400/[0.06] px-3.5 py-2.5 text-xs text-amber-200/90">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            <strong className="font-semibold">Role / Contribution:</strong> {project.roleNote}
          </span>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href={project.github}
            target="_blank"
            rel="noreferrer"
            data-cursor="OPEN"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-[#d2ff00]"
          >
            <GithubIcon className="h-4 w-4" />
            GitHub Repository
          </a>
          {project.liveDemo && (
            <a
              href={project.liveDemo}
              target="_blank"
              rel="noreferrer"
              data-cursor="LIVE"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-[#d2ff00] hover:text-[#d2ff00]"
            >
              Live Demo
              <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
