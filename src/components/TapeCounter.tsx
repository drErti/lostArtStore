import { useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

const ITEM = 1.2; // em — height of one digit on the counter wheel
const LH = 0.85; // em — the mockup’s line-height for the big stats

/**
 * Tape-counter numbers: each digit is a wheel that rolls a full turn and stops on its value,
 * right-most wheel first. Non-digits (€, +, separators) stay put.
 */
export function TapeCounter({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();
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
        return (
          <span
            key={i}
            aria-hidden="true"
            className="relative inline-block overflow-hidden align-top"
            style={{ padding: '.08em 0', margin: '-.08em 0' }}
          >
            <span style={{ visibility: 'hidden' }}>{c}</span>
            <motion.span
              className="absolute left-0 flex flex-col items-center"
              style={{ top: `${0.08 - (ITEM - LH) / 2}em`, width: '100%' }}
              initial={{ y: `-${d * ITEM}em` }}
              animate={inView ? { y: `-${(d + 10) * ITEM}em` } : undefined}
              transition={{ duration: 1.3 + order * 0.18, ease: [0.25, 0.1, 0.1, 1], delay: 0.1 + order * 0.05 }}
            >
              {Array.from({ length: 20 }, (_, n) => (
                <span key={n} style={{ height: `${ITEM}em`, lineHeight: `${ITEM}em` }}>
                  {n % 10}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}
