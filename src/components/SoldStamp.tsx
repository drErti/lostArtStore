import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { cn } from '../lib/motion';

/**
 * Mansalva “Sold!” stamp. Lands like a rubber stamp the first time it scrolls into view:
 * scale 1.6 → 1, a small rotation overshoot and a tiny ink-splash shake.
 */
export function SoldStamp({ size = 'card', className }: { size?: 'card' | 'product'; className?: string }) {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const cls = cn(
    'pointer-events-none absolute z-[2] font-hand leading-none text-pink',
    size === 'card'
      ? 'bottom-[6%] left-[4%] text-[34px] [text-shadow:0_2px_0_#0D0C0A] md:bottom-[8%] md:left-[6%] md:text-[54px] md:[text-shadow:0_3px_0_#0D0C0A]'
      : 'bottom-[7%] left-[6%] text-[64px] [text-shadow:0_4px_0_#0D0C0A] md:text-[96px]',
    className,
  );
  if (reduced) {
    return (
      <span className={cls} style={{ transform: 'rotate(-10deg)' }} aria-hidden="true">
        {t('common.soldStamp')}
      </span>
    );
  }
  return (
    <motion.span
      className={cls}
      aria-hidden="true"
      initial={{ scale: 1.6, rotate: -3, opacity: 0, x: 0 }}
      whileInView={{
        scale: [1.6, 0.92, 1.04, 1],
        rotate: [-3, -14, -8.5, -10],
        opacity: [0, 1, 1, 1],
        x: [0, -2, 1.5, 0],
      }}
      viewport={{ once: true, amount: 0.8 }}
      transition={{ duration: 0.55, times: [0, 0.45, 0.75, 1], ease: 'easeOut', delay: 0.15 }}
    >
      {t('common.soldStamp')}
    </motion.span>
  );
}
