import type { SVGProps } from 'react';

export function SkillBrandIcon({ name, className = 'h-8 w-8' }: { name: string; className?: string }) {
  const props: SVGProps<SVGSVGElement> = {
    viewBox: '0 0 32 32',
    fill: 'none',
    className,
    'aria-hidden': true,
  };

  switch (name) {
    case 'Python':
      return (
        <svg {...props}>
          <path d="M16 4c-5.5 0-5 2.4-5 2.4V9h5.2v1.2H8.8S5 9.8 5 15.2s3.3 5.2 3.3 5.2h2V18s-.1-3.3 3.2-3.3h5.4s3-.05 3-2.9V6.9S22.3 4 16 4Zm-2.7 1.7a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z" fill="currentColor" />
          <path d="M16 28c5.5 0 5-2.4 5-2.4V23h-5.2v-1.2h7.4s3.8.4 3.8-5-3.3-5.2-3.3-5.2h-2V14s.1 3.3-3.2 3.3h-5.4s-3 .05-3 2.9v4.9S9.7 28 16 28Zm2.7-1.7a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z" fill="currentColor" opacity="0.82" />
        </svg>
      );
    case 'C':
      return (
        <svg {...props}>
          <path d="M16 3 27 9.4v13.2L16 29 5 22.6V9.4L16 3Z" stroke="currentColor" strokeWidth="2.2" fill="currentColor" fillOpacity="0.16" />
          <path d="M20.5 12.2A5.5 5.5 0 1 0 20.5 19.8" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case 'Java':
      return (
        <svg {...props}>
          <path d="M12.5 22.5c2 .8 6.5.8 8.5 0M10.5 18.5c2.8 1.2 8.2 1.2 11 0M9 26c4.5 1.4 10.5 1.4 14 0" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M15.5 5c2.2 2.4-2.2 3.8 0 6.5M19 6.5c1.6 1.8-1.6 3 0 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M22.5 17h1.5a2.2 2.2 0 0 1 0 4.4h-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'JavaScript':
      return (
        <svg {...props}>
          <rect x="4" y="4" width="24" height="24" rx="3.5" fill="currentColor" />
          <text x="16.5" y="23.5" textAnchor="middle" fill="#121317" fontSize="13.5" fontWeight="900" fontFamily="monospace">
            JS
          </text>
        </svg>
      );
    case 'Kotlin':
      return (
        <svg {...props}>
          <path d="M5 5h22L16 16l11 11H5V5Z" fill="currentColor" />
        </svg>
      );
    case 'Android':
      return (
        <svg {...props}>
          <path d="M11 8.5 9.2 5.6M21 8.5l1.8-2.9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M9 14a7 7 0 0 1 14 0H9Z" fill="currentColor" />
          <circle cx="13" cy="11.5" r="1" fill="#121317" />
          <circle cx="19" cy="11.5" r="1" fill="#121317" />
          <rect x="9" y="15.5" width="14" height="8.5" rx="2" fill="currentColor" />
          <rect x="5.5" y="15.5" width="2.4" height="7" rx="1.2" fill="currentColor" />
          <rect x="24.1" y="15.5" width="2.4" height="7" rx="1.2" fill="currentColor" />
          <rect x="12" y="24" width="2.5" height="4" rx="1.2" fill="currentColor" />
          <rect x="17.5" y="24" width="2.5" height="4" rx="1.2" fill="currentColor" />
        </svg>
      );
    case 'Three.js':
      return (
        <svg {...props}>
          <path d="M6 6 26 11.5 11.5 26 6 6Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M16 8.8 18.8 18.8 8.8 16 16 8.8Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M16 8.8 13.4 12.6M18.8 18.8 13.4 12.6M8.8 16 13.4 12.6" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );
    case 'PyQt6':
      return (
        <svg {...props}>
          <rect x="4" y="6" width="24" height="20" rx="3.5" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.12" />
          <text x="16" y="20.5" textAnchor="middle" fill="currentColor" fontSize="11.5" fontWeight="800" fontFamily="monospace">
            PQ
          </text>
        </svg>
      );
    case 'WebRTC':
      return (
        <svg {...props}>
          <circle cx="16" cy="10" r="4.2" fill="currentColor" opacity="0.9" />
          <circle cx="10.2" cy="14.5" r="4.2" fill="currentColor" opacity="0.72" />
          <circle cx="21.8" cy="14.5" r="4.2" fill="currentColor" opacity="0.72" />
          <circle cx="12.2" cy="21" r="4.2" fill="currentColor" opacity="0.58" />
          <circle cx="19.8" cy="21" r="4.2" fill="currentColor" opacity="0.58" />
          <circle cx="16" cy="16.2" r="3" fill="#14151a" />
        </svg>
      );
    case 'TensorFlow Lite':
      return (
        <svg {...props}>
          <path d="M15.2 4 5 9.8v4.7l6.2-3.5v13.5l4 2.3V4Zm1.6 0v22.8l4-2.3v-6.6l3.2 1.8v-4.2l-3.2-1.8V11l6.2 3.5V9.8L16.8 4Z" fill="currentColor" />
        </svg>
      );
    case 'Playwright':
      return (
        <svg {...props}>
          <path d="M4.5 9.5C7 8 10 7.5 13 8.5v7.5c0 4-3 6.5-5.5 7-2.5-.5-4.5-3.2-4.5-7V11c0-.8.6-1.2 1.5-1.5Z" stroke="currentColor" strokeWidth="1.9" fill="currentColor" fillOpacity="0.16" />
          <path d="M14.5 9.5c4-1.5 9.5-1.2 13 1v6.2c0 5-3.6 8.3-7.5 9.3-3.4-1-6.5-4.3-6.5-9.3v-5.7c0-.8.4-1.3 1-1.5Z" fill="currentColor" />
          <path d="M17.5 14.5h2M22 14.5h2M18 19.5c1.8 1.5 4.2 1.5 5.8 0" stroke="#14151a" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'Google Gemini':
      return (
        <svg {...props}>
          <path d="M16 3c0 7.2 5.8 13 13 13-7.2 0-13 5.8-13 13 0-7.2-5.8-13-13-13 7.2 0 13-5.8 13-13Z" fill="currentColor" />
        </svg>
      );
    case 'Sarvam AI':
      return (
        <svg {...props}>
          {[6, 10, 14, 18, 22, 26].map((x, i) => {
            const heights = [6, 14, 20, 22, 12, 6];
            const h = heights[i];
            return <rect key={x} x={x - 1.1} y={16 - h / 2} width="2.2" height={h} rx="1.1" fill="currentColor" />;
          })}
        </svg>
      );
    case 'AssemblyAI':
      return (
        <svg {...props}>
          <path d="M6.5 25 14.2 6h3.6L25.5 25h-4.6l-4.9-13.2L11.1 25H6.5Z" fill="currentColor" />
        </svg>
      );
    case 'Git & GitHub':
      return (
        <svg {...props}>
          <path
            d="M16 4C9.4 4 4 9.4 4 16c0 5.3 3.4 9.8 8.2 11.4.6.1.8-.3.8-.6v-2.1c-3.3.7-4-1.6-4-1.6-.6-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.4 11.4 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 28 16c0-6.6-5.4-12-12-12Z"
            fill="currentColor"
          />
        </svg>
      );
    case 'Docker':
      return (
        <svg {...props}>
          <rect x="6" y="13" width="3.5" height="3.2" fill="currentColor" />
          <rect x="10.2" y="13" width="3.5" height="3.2" fill="currentColor" />
          <rect x="14.4" y="13" width="3.5" height="3.2" fill="currentColor" />
          <rect x="10.2" y="9" width="3.5" height="3.2" fill="currentColor" />
          <rect x="14.4" y="9" width="3.5" height="3.2" fill="currentColor" />
          <rect x="18.6" y="13" width="3.5" height="3.2" fill="currentColor" />
          <path d="M4 17.5h20.5c1.8 0 3.2-1.2 3.5-2.5-.8-.5-2.3-.5-3.2.2-.8 6.5-5.6 9.8-11.8 9.8-5.5 0-9-3.2-9-7.5Z" fill="currentColor" />
        </svg>
      );
    case 'Ollama':
      return (
        <svg {...props}>
          <path d="M11 8.5c0-2 1.1-3.5 1.8-3.5s1.2 1.2 1.2 2.7h4c0-1.5.5-2.7 1.2-2.7s1.8 1.5 1.8 3.5c0 1.4.4 2.4 1.3 3.6 1 1.4 1.7 3.4 1.7 6.4 0 4.2-2.5 7.5-8 7.5s-8-3.3-8-7.5c0-3 .7-5 1.7-6.4.9-1.2 1.3-2.2 1.3-3.6Z" stroke="currentColor" strokeWidth="1.9" fill="currentColor" fillOpacity="0.14" />
          <circle cx="13.2" cy="14.5" r="1.2" fill="currentColor" />
          <circle cx="18.8" cy="14.5" r="1.2" fill="currentColor" />
          <ellipse cx="16" cy="19" rx="2.4" ry="1.8" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case 'Antigravity':
      return (
        <svg {...props}>
          <path d="M6 26 16 6l10 20c-3.2-2.5-6.6-4-10-4s-6.8 1.5-10 4Z" fill="currentColor" />
          <path d="M16 14 11.5 23M16 14l4.5 9" stroke="#14151a" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'Claude Code':
      return (
        <svg {...props}>
          <text x="16" y="21.5" textAnchor="middle" fill="currentColor" fontSize="16" fontWeight="900" fontFamily="system-ui, sans-serif">
            AI
          </text>
          <path d="M6 25h20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
    case 'Blender':
      return (
        <svg {...props}>
          <path d="M7 18.5h6M9.5 11.5l7.5 1.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="18.5" cy="19" r="6.5" stroke="currentColor" strokeWidth="2.2" fill="currentColor" fillOpacity="0.15" />
          <circle cx="18.5" cy="19" r="2.6" fill="currentColor" />
        </svg>
      );
    case 'FFmpeg':
      return (
        <svg {...props}>
          <path d="M6 8h10l-10 10h10L26 8v10L16 24h10" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'Canva':
      return (
        <svg {...props}>
          <circle cx="16" cy="16" r="11" fill="currentColor" />
          <text x="16" y="21.5" textAnchor="middle" fill="#121317" fontSize="15" fontWeight="800" fontStyle="italic" fontFamily="Georgia, serif">
            C
          </text>
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <rect x="6" y="6" width="20" height="20" rx="4" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
  }
}
