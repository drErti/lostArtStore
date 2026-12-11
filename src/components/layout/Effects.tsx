import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { cartTargetPoint, useUI, type Flight } from '../../store/ui';
import { useSettings } from '../../store/settings';
import { useFinePointer } from '../../lib/motion';
import { scrollToTop } from '../../lib/scroll';
import { tick } from '../../lib/sound';

/* ------------------------------------------------------------- Grain */

export function Grain() {
  const grain = useSettings((s) => s.grain);
  return grain ? <div className="grain" aria-hidden="true" /> : null;
}

/* -------------------------------------------------- Fly to cart (arc) */

function FlyingDisc({ flight }: { flight: Flight }) {
  const land = useUI((s) => s.land);
  const to = useMemo(() => cartTargetPoint(), []);
  const { from } = flight;
  const peak = Math.min(from.y, to.y) - Math.max(90, Math.abs(from.x - to.x) * 0.18);
  const half = from.size / 2;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[90]"
      style={{ width: from.size, height: from.size }}
      initial={{ x: from.x - half, y: from.y - half, scale: 1, rotate: 0, opacity: 1 }}
      animate={{
        x: [from.x - half, (from.x + to.x) / 2 - half, to.x - half],
        y: [from.y - half, peak - half, to.y - half],
        scale: [1, 0.75, 0.22],
        rotate: [0, 420, 900],
        opacity: [1, 1, 0.9],
      }}
      transition={{ duration: 0.85, ease: [0.45, 0, 0.25, 1], times: [0, 0.45, 1] }}
      onAnimationComplete={() => {
        tick();
        land(flight.id);
      }}
    >
      <div
        className={flight.kind === 'cd' ? 'disc cd absolute inset-0' : 'disc lp absolute inset-0'}
        style={{ '--lbl': flight.label } as CSSProperties}
      />
    </motion.div>
  );
}

export function FlyToCart() {
  const flights = useUI((s) => s.flights);
  return (
    <>
      {flights.map((f) => (
        <FlyingDisc key={f.id} flight={f} />
      ))}
    </>
  );
}

/* --------------------------------------------- Scroll progress record */

export function ScrollProgress() {
  const { t } = useTranslation();
  const { scrollYProgress } = useScroll();
  const reduced = useReducedMotion();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });
  const dashOffset = useTransform(progress, (p) => 1 - p);
  const armRotate = useTransform(progress, [0, 1], [-30, 2]);
  const visible = useTransform(scrollYProgress, [0, 0.04], [0, 1]);
  const spin = useSettings((s) => s.spin);
  const rot = useMotionValue(0);
  useAnimationFrame((_, delta) => {
    if (!spin || reduced) return;
    rot.set((rot.get() + delta * 0.09) % 360);
  });
  return (
    <motion.button
      type="button"
      onClick={() => scrollToTop()}
      aria-label={t('progress.top')}
      title={t('progress.top')}
      className="fixed bottom-5 right-5 z-[45] h-14 w-14 cursor-pointer rounded-full border-0 bg-transparent p-0 md:bottom-7 md:right-7 md:h-16 md:w-16"
      style={{ opacity: visible, pointerEvents: 'auto' }}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full overflow-visible" aria-hidden="true">
        <motion.g style={{ rotate: rot, transformBox: 'view-box', transformOrigin: '32px 32px' }}>
          <circle cx="32" cy="32" r="30" fill="#0b0b0a" stroke="#000" />
          {[26, 22, 18].map((r) => (
            <circle key={r} cx="32" cy="32" r={r} fill="none" stroke="#1d1c1a" strokeWidth="1.2" />
          ))}
          <circle cx="32" cy="32" r="10" fill="#2B5630" />
          <circle cx="32" cy="32" r="1.6" fill="#3BB34E" />
          <rect x="27" y="29" width="10" height="1.6" rx=".8" fill="#E9E3D6" opacity=".7" />
        </motion.g>
        {/* groove ring fills as you scroll */}
        <circle cx="32" cy="32" r="24" fill="none" stroke="rgba(242,237,227,.14)" strokeWidth="2.4" />
        <motion.circle
          cx="32"
          cy="32"
          r="24"
          fill="none"
          stroke="var(--pink)"
          strokeWidth="2.4"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1 1"
          style={{ strokeDashoffset: dashOffset, rotate: -90, transformBox: 'view-box', transformOrigin: '32px 32px' }}
        />
        {/* mini tonearm moving inward */}
        <motion.g style={{ rotate: armRotate, transformBox: 'view-box', transformOrigin: '60px 6px' }}>
          <circle cx="60" cy="6" r="3.4" fill="#24211d" stroke="#4d4840" strokeWidth=".6" />
          <path
            d="M60 6 L59 24 Q58.6 28 55 31 L46 37"
            fill="none"
            stroke="#CFC8BA"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <rect x="42" y="35" width="6" height="4" rx=".8" transform="rotate(-36 45 37)" fill="#E9E3D6" />
        </motion.g>
      </svg>
    </motion.button>
  );
}

/* ---------------------------------------------------- Custom cursor */

type CursorMode = 'default' | 'play' | 'dig';

export function Cursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const enabled = fine && !reduced;
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 900, damping: 50, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 900, damping: 50, mass: 0.4 });
  const [mode, setMode] = useState<CursorMode>('default');
  const [shown, setShown] = useState(false);
  const [down, setDown] = useState(false);
  const spin = useSettings((s) => s.spin);
  const modeRef = useRef<CursorMode>('default');

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-cursor');
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x.set(e.clientX);
      y.set(e.clientY);
      setShown(true);
    };
    const over = (e: MouseEvent) => {
      const el = e.target as Element | null;
      let next: CursorMode = 'default';
      if (el?.closest?.('input, textarea, select')) next = 'default';
      else if (el?.closest?.('[data-cursor="dig"]')) next = 'dig';
      else if (el?.closest?.('a, button, [role="button"], label[for]')) next = 'play';
      if (next !== modeRef.current) {
        modeRef.current = next;
        setMode(next);
      }
    };
    const leave = () => setShown(false);
    const pd = () => setDown(true);
    const pu = () => setDown(false);
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('mouseover', over, { passive: true });
    document.documentElement.addEventListener('mouseleave', leave);
    window.addEventListener('pointerdown', pd);
    window.addEventListener('pointerup', pu);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('mouseover', over);
      document.documentElement.removeEventListener('mouseleave', leave);
      window.removeEventListener('pointerdown', pd);
      window.removeEventListener('pointerup', pu);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  const big = mode !== 'default';
  const size = big ? 76 : 22;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100]"
      style={{ x: sx, y: sy, opacity: shown ? 1 : 0 }}
    >
      <motion.div
        className="relative -translate-x-1/2 -translate-y-1/2"
        animate={{ width: size, height: size, scale: down ? 0.85 : 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      >
        <div
          className={spin ? 'spinner absolute inset-0 rounded-full' : 'absolute inset-0 rounded-full'}
          style={{
            background: big
              ? 'radial-gradient(circle, #0D0C0A 0 4%, var(--pink) 4% 36%, #090908 36% 38%, transparent 38%), repeating-radial-gradient(circle, #171615 0 2px, #0b0b0a 2px 3px)'
              : 'radial-gradient(circle, var(--pink) 0 18%, #0D0C0A 19% 100%)',
            boxShadow: '0 0 0 1px rgba(242,237,227,.35), 0 8px 24px rgba(0,0,0,.5)',
            animationDuration: big ? '2.4s' : '7s',
          }}
        />
        {big && (
          <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] font-bold tracking-e14 text-night">
            {mode === 'dig' ? 'DIG' : 'PLAY'}
          </span>
        )}
      </motion.div>
    </motion.div>
  );
}
