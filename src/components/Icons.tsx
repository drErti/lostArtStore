/* Icons from the mockup (24×24 strokes). All decorative: aria-hidden. */
type P = { size?: number; className?: string };
const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'aria-hidden': true as const,
});

export const SearchIcon = ({ size = 18, className }: P) => (
  <svg {...base(size)} strokeWidth={2} strokeLinecap="round" className={className}>
    <circle cx="11" cy="11" r="7" />
    <line x1="16.5" y1="16.5" x2="21" y2="21" />
  </svg>
);

export const BagIcon = ({ size = 16, className }: P) => (
  <svg {...base(size)} strokeWidth={2} strokeLinejoin="round" className={className}>
    <path d="M5 8h14l-1.2 12H6.2L5 8z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
);

export const MenuIcon = ({ size = 18, className }: P) => (
  <svg {...base(size)} strokeWidth={2} strokeLinecap="round" className={className}>
    <line x1="4" y1="7" x2="20" y2="7" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="17" x2="20" y2="17" />
  </svg>
);

export const CloseIcon = ({ size = 18, className }: P) => (
  <svg {...base(size)} strokeWidth={2} strokeLinecap="round" className={className}>
    <line x1="6" y1="6" x2="18" y2="18" />
    <line x1="18" y1="6" x2="6" y2="18" />
  </svg>
);

export const ArrowIcon = ({ size = 16, className, strokeWidth = 2 }: P & { strokeWidth?: number }) => (
  <svg {...base(size)} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="4" y1="12" x2="19" y2="12" />
    <polyline points="13 6 19 12 13 18" />
  </svg>
);

export const BellIcon = ({ size = 16, className }: P) => (
  <svg {...base(size)} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z" />
    <path d="M10 20a2 2 0 0 0 4 0" />
  </svg>
);

export const PlusIcon = ({ size = 18, className }: P) => (
  <svg {...base(size)} strokeWidth={2.4} strokeLinecap="round" className={className}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

export const InstagramIcon = ({ size = 16, className }: P) => (
  <svg {...base(size)} strokeWidth={2} className={className}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" />
  </svg>
);

export const WhatsAppIcon = ({ size = 16, className }: P) => (
  <svg {...base(size)} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z" />
    <path d="M9 9.5c.3 1.9 1.6 3.6 3.6 4.6l1.1-.9 1.9.8-.3 1.6c-3.6.2-7-3.2-6.8-6.8l1.6-.3.8 1.9z" />
  </svg>
);

export const SoundIcon = ({ size = 18, className, on }: P & { on: boolean }) => (
  <svg {...base(size)} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
    {on ? (
      <>
        <path d="M15.5 9a4 4 0 0 1 0 6" />
        <path d="M18 6.5a7.5 7.5 0 0 1 0 11" />
      </>
    ) : (
      <>
        <line x1="16" y1="9.5" x2="21" y2="14.5" />
        <line x1="21" y1="9.5" x2="16" y2="14.5" />
      </>
    )}
  </svg>
);

export const MinusIcon = ({ size = 18, className }: P) => (
  <svg {...base(size)} strokeWidth={2.4} strokeLinecap="round" className={className}>
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
