import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { usePresence } from 'framer-motion';
import { GrooveCanvas } from '../discs/Discs';
import { useMotionPrefs } from '../../lib/motion';

const COVER_MS = 280;
const OPEN_MS = 320;
/** Layout size of the wipe record. It scales up to cover the screen, so the bitmap stays small. */
const DISC = 880;

const coverScale = (size: number) =>
  Math.max(1, Math.hypot(window.innerWidth, window.innerHeight) / Math.max(1, size));

/**
 * Page transition: a black record grows from the centre of the screen and covers the page,
 * then on the new page it spins on and fades away. Web Animations on transform/opacity only,
 * so it stays smooth even while the new page is being built. Reduced motion: a short fade.
 */
function RecordWipe({ skipEnter }: { skipEnter: boolean }) {
  const [isPresent, safeToRemove] = usePresence();
  const { reduced } = useMotionPrefs();
  const veilRef = useRef<HTMLDivElement>(null);
  const discRef = useRef<HTMLDivElement>(null);
  // The first page doesn't need a record sitting on top of it. Mount one only for a real transition.
  const active = !skipEnter || !isPresent;

  // Entering a new page: the record that covered it spins away.
  useLayoutEffect(() => {
    if (skipEnter || !active) return;
    const el = reduced ? veilRef.current : discRef.current;
    if (!el?.animate) return;
    const cover = coverScale(el.offsetWidth || DISC);
    const a = reduced
      ? el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'forwards' })
      : el.animate(
          [
            { transform: `scale(${cover}) rotate(0deg)`, opacity: 1 },
            { transform: `scale(${(cover * 1.12).toFixed(3)}) rotate(50deg)`, opacity: 0 },
          ],
          { duration: OPEN_MS, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' },
        );
    return () => a.cancel();
  }, [active, reduced, skipEnter]);

  // Leaving: the record grows and covers the page, then the route swaps.
  useLayoutEffect(() => {
    if (isPresent) return;
    const el = reduced ? veilRef.current : discRef.current;
    if (!el?.animate) {
      safeToRemove?.();
      return;
    }
    el.getAnimations().forEach((a) => a.cancel());
    const a = reduced
      ? el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140, fill: 'forwards' })
      : el.animate(
          [
            { transform: 'scale(0) rotate(-60deg)', opacity: 1 },
            { transform: `scale(${coverScale(el.offsetWidth || DISC)}) rotate(0deg)`, opacity: 1 },
          ],
          { duration: COVER_MS, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards' },
        );
    a.onfinish = () => safeToRemove?.();
    return () => {
      a.onfinish = null;
    };
  }, [isPresent, reduced, safeToRemove]);

  if (reduced) {
    return (
      <div
        ref={veilRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[95] bg-night"
        style={{ opacity: skipEnter ? 0 : 1 }}
      />
    );
  }
  if (!active) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[95] overflow-hidden">
      <div
        ref={discRef}
        className="absolute left-1/2 top-1/2 rounded-full"
        style={{ width: DISC, height: DISC, marginLeft: -DISC / 2, marginTop: -DISC / 2 }}
      >
        <div className="vinyl has-grooves absolute inset-0 overflow-hidden rounded-full">
          <GrooveCanvas variant="vinyl" />
        </div>
        <span className="absolute left-[40.6%] top-[40.6%] h-[18.8%] w-[18.8%] rounded-full bg-[#2B5630]" />
        <img
          src="/logo.svg"
          alt=""
          className="absolute left-1/2 top-1/2 h-[18.4%] w-[18.4%] -translate-x-1/2 -translate-y-1/2 rounded-full"
        />
        <span className="absolute left-1/2 top-1/2 h-[0.8%] w-[0.8%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0D0C0A] shadow-[0_0_0_2px_#CFC8BA]" />
      </div>
    </div>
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
