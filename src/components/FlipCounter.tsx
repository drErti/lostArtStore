import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/** Mechanical flip counter: each digit flips over when it changes. */
export function FlipCounter({ value, className }: { value: number; className?: string }) {
  const reduced = useReducedMotion();
  const digits = String(value).split('');
  return (
    <span className={className} style={{ display: 'inline-flex', perspective: 200 }}>
      {digits.map((d, i) => (
        <span key={digits.length - i} style={{ position: 'relative', display: 'inline-block', minWidth: '0.62em' }}>
          {reduced ? (
            d
          ) : (
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={d}
                style={{ display: 'inline-block', transformOrigin: '50% 50%', backfaceVisibility: 'hidden' }}
                initial={{ rotateX: -90, y: '-30%', opacity: 0 }}
                animate={{ rotateX: 0, y: '0%', opacity: 1 }}
                exit={{ rotateX: 90, y: '30%', opacity: 0 }}
                transition={{ duration: 0.32, ease: [0.3, 1.4, 0.5, 1] }}
              >
                {d}
              </motion.span>
            </AnimatePresence>
          )}
        </span>
      ))}
    </span>
  );
}
