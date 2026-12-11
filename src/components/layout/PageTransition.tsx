import { useEffect, type ReactNode } from 'react';
import { animate, motion, useMotionValue, usePresence, useReducedMotion, useTransform } from 'framer-motion';

const POINTS = 56;
const COVER_MS = 0.28;
const OPEN_MS = 0.3;

const circle = (cx: number, cy: number, r: number) => {
  const out: string[] = [];
  for (let i = 0; i < POINTS; i++) {
    const a = (i / POINTS) * Math.PI * 2;
    out.push(`${(cx + Math.cos(a) * r).toFixed(1)}px ${(cy + Math.sin(a) * r).toFixed(1)}px`);
  }
  return out.join(',');
};

/**
 * Page transition: a black record grows from the centre of the screen (clip-path circle),
 * covers the page, then its spindle hole opens onto the new page (evenodd clip-path ring).
 * Total ≤ 600ms. Reduced motion: a short fade.
 */
function RecordWipe({ skipEnter }: { skipEnter: boolean }) {
  const [isPresent, safeToRemove] = usePresence();
  const reduced = useReducedMotion() ?? false;
  // outer: radius of the record (0 → max) · hole: radius of the spindle hole (0 → max)
  const outer = useMotionValue(skipEnter ? 0 : 1);
  const hole = useMotionValue(0);
  const fade = useMotionValue(reduced && !skipEnter ? 1 : 0);
  const rotate = useMotionValue(0);

  const clipPath = useTransform([outer, hole], ([o, h]) => {
    if (typeof window === 'undefined') return 'none';
    const w = window.innerWidth;
    const hgt = window.innerHeight;
    const max = Math.hypot(w, hgt) / 2 + 4;
    const cx = w / 2;
    const cy = hgt / 2;
    const ro = (o as number) * max;
    const rh = (h as number) * max;
    if (ro <= 0.5) return `circle(0px at ${cx}px ${cy}px)`;
    if (rh <= 0.5) return `circle(${ro}px at ${cx}px ${cy}px)`;
    return `polygon(evenodd, ${circle(cx, cy, ro)}, ${circle(cx, cy, rh)})`;
  });

  // Entering a new page: the hole opens.
  useEffect(() => {
    if (skipEnter) return;
    if (reduced) {
      const a = animate(fade, 0, { duration: 0.18 });
      return () => a.stop();
    }
    const a = animate(hole, 1, { duration: OPEN_MS, ease: [0.5, 0, 0.2, 1] });
    const r = animate(rotate, 50, { duration: OPEN_MS, ease: 'easeOut' });
    return () => {
      a.stop();
      r.stop();
    };
  }, [skipEnter, reduced, fade, hole, rotate]);

  // Leaving: the record grows and covers the page, then the route swaps.
  useEffect(() => {
    if (isPresent) return;
    if (reduced) {
      fade.set(0);
      outer.set(1);
      hole.set(0);
      const a = animate(fade, 1, { duration: 0.14, onComplete: () => safeToRemove?.() });
      return () => a.stop();
    }
    hole.set(0);
    outer.set(0);
    rotate.set(-60);
    const a = animate(outer, 1, { duration: COVER_MS, ease: [0.6, 0, 0.4, 1], onComplete: () => safeToRemove?.() });
    const r = animate(rotate, 0, { duration: COVER_MS, ease: 'easeOut' });
    return () => {
      a.stop();
      r.stop();
    };
  }, [isPresent, reduced, safeToRemove, outer, hole, fade, rotate]);

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[95]"
      style={reduced ? { opacity: fade, background: '#0D0C0A' } : { clipPath, WebkitClipPath: clipPath }}
    >
      {!reduced && (
        <motion.div
          className="absolute left-1/2 top-1/2 h-[150vmax] w-[150vmax]"
          style={{ x: '-50%', y: '-50%', rotate }}
        >
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                'radial-gradient(circle, #0D0C0A 0 0.4%, #3BB34E 0.4% 0.6%, transparent 0.6% 9.4%, #090908 9.4% 10%, transparent 10% 96%), repeating-radial-gradient(circle, #161514 0 2px, #0b0b0a 2px 3px, #1d1c1a 3px 4px)',
            }}
          />
          <img
            src="/logo.svg"
            alt=""
            className="absolute left-1/2 top-1/2 h-[18.4%] w-[18.4%] -translate-x-1/2 -translate-y-1/2 rounded-full"
          />
          <span className="absolute left-1/2 top-1/2 h-[0.8%] w-[0.8%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0D0C0A] shadow-[0_0_0_2px_#CFC8BA]" />
        </motion.div>
      )}
    </motion.div>
  );
}

/** `skipEnter` is true for the very first page of the visit (the intro plays instead). */
export function PageShell({ children, skipEnter }: { children: ReactNode; skipEnter: boolean }) {
  return (
    <div>
      {children}
      <RecordWipe skipEnter={skipEnter} />
    </div>
  );
}
