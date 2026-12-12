import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { cartTargetPoint, useUI, type Flight } from '../../store/ui';
import { useSettings } from '../../store/settings';
import { cn, useFinePointer, useMotionPrefs } from '../../lib/motion';
import { onScroll, scrollToTop } from '../../lib/scroll';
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

/**
 * Bottom-right record: its groove ring fills and the mini tonearm moves inward as you scroll.
 * The record turns with a CSS animation; scroll only updates two attributes, once per frame at most.
 */
export function ScrollProgress() {
  const { t } = useTranslation();
  const { reduced } = useMotionPrefs();
  const btnRef = useRef<HTMLButtonElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const armRef = useRef<SVGGElement>(null);

  useEffect(() => {
    let max = 1;
    let target = 0;
    let current = 0;
    let raf = 0;
    const measure = () => {
      max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };
    const apply = (p: number) => {
      ringRef.current?.style.setProperty('stroke-dashoffset', (1 - p).toFixed(4));
      armRef.current?.style.setProperty('transform', `rotate(${(-30 + 32 * p).toFixed(2)}deg)`);
    };
    const step = () => {
      current += (target - current) * 0.2;
      if (Math.abs(target - current) < 0.001) current = target;
      apply(current);
      raf = current === target ? 0 : requestAnimationFrame(step);
    };
    const update = (y: number) => {
      target = Math.min(1, Math.max(0, y / max));
      btnRef.current?.classList.toggle('is-shown', target > 0.04);
      if (reduced) apply((current = target));
      else if (!raf) raf = requestAnimationFrame(step);
    };
    measure();
    update(window.scrollY);
    const ro = new ResizeObserver(() => {
      measure();
      update(window.scrollY);
    });
    ro.observe(document.body);
    const off = onScroll((y) => update(y));
    return () => {
      off();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={() => scrollToTop()}
      aria-label={t('progress.top')}
      title={t('progress.top')}
      className="progress-record fixed bottom-5 right-5 z-[45] h-14 w-14 cursor-pointer rounded-full border-0 bg-transparent p-0 md:bottom-7 md:right-7 md:h-16 md:w-16"
    >
      <span className="spinner-4 absolute inset-0" aria-hidden="true">
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <circle cx="32" cy="32" r="30" fill="#0b0b0a" stroke="#000" />
          {[26, 22, 18].map((r) => (
            <circle key={r} cx="32" cy="32" r={r} fill="none" stroke="#1d1c1a" strokeWidth="1.2" />
          ))}
          <circle cx="32" cy="32" r="10" fill="#2B5630" />
          <circle cx="32" cy="32" r="1.6" fill="#3BB34E" />
          <rect x="27" y="29" width="10" height="1.6" rx=".8" fill="#E9E3D6" opacity=".7" />
        </svg>
      </span>
      <svg viewBox="0 0 64 64" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        {/* groove ring fills as you scroll */}
        <circle cx="32" cy="32" r="24" fill="none" stroke="rgba(242,237,227,.14)" strokeWidth="2.4" />
        <circle
          ref={ringRef}
          cx="32"
          cy="32"
          r="24"
          fill="none"
          stroke="var(--pink)"
          strokeWidth="2.4"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1 1"
          style={{
            strokeDashoffset: 1,
            transform: 'rotate(-90deg)',
            transformBox: 'view-box',
            transformOrigin: '32px 32px',
          }}
        />
        {/* mini tonearm moving inward */}
        <g ref={armRef} style={{ transform: 'rotate(-30deg)', transformBox: 'view-box', transformOrigin: '60px 6px' }}>
          <circle cx="60" cy="6" r="3.4" fill="#24211d" stroke="#4d4840" strokeWidth=".6" />
          <path
            d="M60 6 L59 24 Q58.6 28 55 31 L46 37"
            fill="none"
            stroke="#CFC8BA"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <rect x="42" y="35" width="6" height="4" rx=".8" transform="rotate(-36 45 37)" fill="#E9E3D6" />
        </g>
      </svg>
    </button>
  );
}

/* ---------------------------------------------------- Custom cursor */

type CursorMode = 'default' | 'play' | 'dig';

/** Follows the mouse 1:1 (transform written straight from pointermove — no spring lag); grows over links. */
export function Cursor() {
  const fine = useFinePointer();
  const { reduced } = useMotionPrefs();
  const enabled = fine && !reduced;
  const posRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<CursorMode>('default');
  const spin = useSettings((s) => s.spin);

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add('has-cursor');
    let current: CursorMode = 'default';
    let x = 0;
    let y = 0;
    let queued = false;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const el = posRef.current;
        if (!el) return;
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        el.classList.add('is-shown');
      });
    };
    const over = (e: MouseEvent) => {
      const el = e.target as Element | null;
      let next: CursorMode = 'default';
      if (el?.closest?.('input, textarea, select')) next = 'default';
      else if (el?.closest?.('[data-cursor="dig"]')) next = 'dig';
      else if (el?.closest?.('a, button, [role="button"], label[for]')) next = 'play';
      if (next !== current) {
        current = next;
        setMode(next);
      }
    };
    const leave = () => posRef.current?.classList.remove('is-shown');
    const pd = () => dotRef.current?.classList.add('is-down');
    const pu = () => dotRef.current?.classList.remove('is-down');
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('mouseover', over, { passive: true });
    root.addEventListener('mouseleave', leave);
    window.addEventListener('pointerdown', pd);
    window.addEventListener('pointerup', pu);
    return () => {
      root.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('mouseover', over);
      root.removeEventListener('mouseleave', leave);
      window.removeEventListener('pointerdown', pd);
      window.removeEventListener('pointerup', pu);
    };
  }, [enabled]);

  if (!enabled) return null;
  const big = mode !== 'default';
  return (
    <div ref={posRef} aria-hidden="true" className="cursor-pos pointer-events-none fixed left-0 top-0 z-[100]">
      <div ref={dotRef} className={cn('cursor-dot relative', big && 'is-big')}>
        <div
          className={spin ? 'spinner absolute inset-0 rounded-full' : 'absolute inset-0 rounded-full'}
          style={
            {
              background: big
                ? 'radial-gradient(circle, #0D0C0A 0 4%, var(--pink) 4% 36%, #090908 36% 38%, transparent 38%), repeating-radial-gradient(circle, #171615 0 2px, #0b0b0a 2px 3px)'
                : 'radial-gradient(circle, var(--pink) 0 18%, #0D0C0A 19% 100%)',
              boxShadow: big
                ? '0 0 0 1px rgba(242,237,227,.35), 0 8px 24px rgba(0,0,0,.5)'
                : '0 0 0 3.4px rgba(242,237,227,.35), 0 27px 80px rgba(0,0,0,.5)',
              animationDuration: big ? '2.4s' : '7s',
            } as CSSProperties
          }
        />
        {big && (
          <span className="absolute inset-0 flex items-center justify-center font-mono text-[11px] font-bold tracking-e14 text-night">
            {mode === 'dig' ? 'DIG' : 'PLAY'}
          </span>
        )}
      </div>
    </div>
  );
}
