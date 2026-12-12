import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useMotionPrefs } from '../lib/motion';

const ITEM = 1.2; // em — height of one digit on the counter wheel
const LH = 0.85; // em — the mockup’s line-height for the big stats

/**
 * Tape-counter numbers: each digit is a wheel that rolls a full turn and stops on its value,
 * right-most wheel first. Non-digits (€, +, separators) stay put.
 * The wheels always rest on the right digit; the roll is a CSS transform transition (compositor only).
 */
export function TapeCounter({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { reduced } = useMotionPrefs();
  const [rolled, setRolled] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (reduced || !el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        setRolled(true);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  const chars = value.split('');
  const digitCount = chars.filter((c) => /\d/.test(c)).length;
  let digitIndex = 0;

  return (
    <span ref={ref} className={`whitespace-nowrap ${className ?? ''}`} aria-label={value} role="text">
      {chars.map((c, i) => {
        if (!/\d/.test(c) || reduced) {
          return (
            <span key={i} aria-hidden="true">
              {c}
            </span>
          );
        }
        const d = Number(c);
        const order = digitCount - 1 - digitIndex++;
        // one full turn: from digit d in the first 0–9 run to digit d in the second
        const stop = rolled ? d + 10 : d;
        const wheel: CSSProperties = {
          top: `${0.08 - (ITEM - LH) / 2}em`,
          width: '100%',
          transform: `translateY(-${stop * ITEM}em)`,
          transition: rolled
            ? `transform ${(1.3 + order * 0.18).toFixed(2)}s cubic-bezier(0.25, 0.1, 0.1, 1) ${(0.1 + order * 0.05).toFixed(2)}s`
            : 'none',
        };
        return (
          <span
            key={i}
            aria-hidden="true"
            className="relative inline-block overflow-hidden align-top"
            style={{ padding: '.08em 0', margin: '-.08em 0' }}
          >
            <span style={{ visibility: 'hidden' }}>{c}</span>
            <span className="absolute left-0 flex flex-col items-center" style={wheel}>
              {Array.from({ length: 20 }, (_, n) => (
                <span key={n} style={{ height: `${ITEM}em`, lineHeight: `${ITEM}em` }}>
                  {n % 10}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
