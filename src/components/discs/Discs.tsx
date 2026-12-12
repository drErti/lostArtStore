import { useLayoutEffect, useRef, type CSSProperties, type Ref } from 'react';
import { paintGrooves } from '../../lib/grooves';
import { cn } from '../../lib/motion';

/**
 * Grooves for a disc, drawn once at this element's size and then only transformed.
 * `rings` leaves the centre clear so a CSS label shows through.
 */
export function GrooveCanvas({ variant }: { variant: 'vinyl' | 'rings' }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    let last = 0;
    const draw = () => {
      const size = parent.clientWidth;
      if (size < 8 || Math.abs(size - last) < 4) return;
      last = size;
      paintGrooves(canvas, size, variant);
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(parent);
    return () => ro.disconnect();
  }, [variant]);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />;
}

type Lbl = CSSProperties & { '--lbl'?: string };

/** The big hero/footer record: grooves + dark rings. Put the logo label on top.
 *  `flat` drops its shadow — use it for a turning record and put <RecordShadow> underneath. */
export function Vinyl({ className, style, flat }: { className?: string; style?: CSSProperties; flat?: boolean }) {
  return (
    <div className={cn('vinyl has-grooves', flat && 'flat', className)} style={style} aria-hidden="true">
      <GrooveCanvas variant="vinyl" />
    </div>
  );
}

/** The still shadow under a turning record (default: the hero record's shadow). */
export function RecordShadow({ shadow }: { shadow?: string }) {
  return <div className="record-shadow" style={shadow ? { boxShadow: shadow } : undefined} aria-hidden="true" />;
}

/** Product-page record: coloured label in CSS, grooves in a cached bitmap. */
export function Grooves({ lbl = '#2B5630', className }: { lbl?: string; className?: string }) {
  return (
    <div className={cn('grooves has-grooves', className)} style={{ '--lbl': lbl } as Lbl}>
      <GrooveCanvas variant="rings" />
    </div>
  );
}

/** Record with a coloured centre label (crate cards). */
export function DiscLP({
  lbl = '#2B5630',
  className,
  style,
}: {
  lbl?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={cn('disc lp has-grooves', className)} style={{ ...style, '--lbl': lbl } as Lbl} aria-hidden="true">
      <GrooveCanvas variant="rings" />
    </div>
  );
}

/** Iridescent compact disc. */
export function DiscCD({ className, style }: { className?: string; style?: CSSProperties }) {
  return <div className={cn('disc cd', className)} style={style} aria-hidden="true" />;
}

/** Conic light reflection. Rotate it to follow a light source. */
export function Sheen({
  className,
  style,
  sheenRef,
}: {
  className?: string;
  style?: CSSProperties;
  sheenRef?: Ref<HTMLDivElement>;
}) {
  return <div ref={sheenRef} className={cn('sheen', className)} style={style} aria-hidden="true" />;
}

/** Logo label for the big records (31.5% inset, 37% wide — mockup values). */
export function RecordLabel({ spinRef }: { spinRef?: Ref<HTMLImageElement> }) {
  return (
    <img
      ref={spinRef}
      src="/logo.svg"
      alt=""
      width={134}
      height={134}
      className="absolute left-[31.5%] top-[31.5%] h-[37%] w-[37%] rounded-full"
      draggable={false}
    />
  );
}

/** A record with the logo label, spinning slowly when spin is on. */
export function LogoRecord({
  className,
  shadow,
  spinClass = 'spinner-slow',
}: {
  className?: string;
  shadow?: string;
  spinClass?: string;
}) {
  return (
    <div className={cn('relative', className)} aria-hidden="true">
      <RecordShadow shadow={shadow} />
      <div className={cn('absolute inset-0', spinClass)}>
        <Vinyl flat />
        <RecordLabel />
      </div>
    </div>
  );
}

/** Tiny spinning record used as the marquee separator. */
export function TickDot() {
  return <span className="tick-dot spinner-fast" aria-hidden="true" />;
}

/** Compact cassette with spinning reels. */
export function Cassette({ className, accent = 'var(--pink)' }: { className?: string; accent?: string }) {
  const reel = (cx: number) => (
    <g className="reel" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
      <circle cx={cx} cy="27" r="6.5" fill="#F2EDE3" />
      <circle cx={cx} cy="27" r="2.4" fill="#0D0C0A" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <rect
          key={a}
          x={cx - 0.7}
          y="21.2"
          width="1.4"
          height="2.6"
          fill="#0D0C0A"
          transform={`rotate(${a} ${cx} 27)`}
        />
      ))}
    </g>
  );
  return (
    <svg viewBox="0 0 80 50" className={className} aria-hidden="true">
      <rect x="1" y="1" width="78" height="48" rx="4" fill="#1d1c1a" stroke="#2f2c27" />
      <rect x="7" y="6" width="66" height="30" rx="2" fill="#E9E3D6" />
      <rect x="7" y="6" width="66" height="6" fill={accent} />
      <rect x="18" y="20" width="44" height="14" rx="7" fill="#0D0C0A" />
      {reel(27)}
      {reel(53)}
      <path d="M20 49 L24 40 H56 L60 49" fill="#161514" />
    </svg>
  );
}

/** DVD / Blu-ray case with a disc tucked inside. */
export function FilmCase({ className }: { className?: string }) {
  return (
    <div className={cn('relative aspect-[5/7]', className)} aria-hidden="true">
      <div className="media-spin absolute left-[38%] top-[18%] aspect-square w-[78%]">
        <div className="disc cd absolute inset-0" />
      </div>
      <div className="absolute inset-0 rounded-[3px] bg-[#141311] shadow-[0_12px_30px_rgba(0,0,0,.6)] ring-1 ring-[#2a2723]">
        <div className="absolute inset-y-0 left-0 w-[12%] rounded-l-[3px] bg-[#22201c]" />
        <div className="absolute left-[18%] right-[8%] top-[6%] h-[9%] bg-pink" />
        <div className="absolute bottom-[8%] left-[18%] right-[8%] top-[20%] bg-[#1E1B17]" />
      </div>
    </div>
  );
}

/** Book / magazine / programme. */
export function Book({ className }: { className?: string }) {
  return (
    <div className={cn('relative aspect-[3/4]', className)} aria-hidden="true">
      <div className="absolute inset-0 rounded-r-[3px] bg-[#E9E3D6] shadow-[0_12px_30px_rgba(0,0,0,.6)]">
        <div className="absolute inset-y-0 left-0 w-[10%] bg-[#cfc8ba]" />
        <div className="absolute left-[20%] right-[12%] top-[14%] h-[14%] bg-pink" />
        <div className="absolute left-[20%] right-[30%] top-[36%] h-[4%] bg-[#0D0C0A]" />
        <div className="absolute left-[20%] right-[45%] top-[44%] h-[4%] bg-[#0D0C0A]" />
      </div>
    </div>
  );
}
