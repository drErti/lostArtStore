import { useEffect, useRef } from 'react';
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useCart } from '../../store/cart';
import { cartTargets, useUI } from '../../store/ui';
import { FlipCounter } from '../FlipCounter';
import { BagIcon } from '../Icons';
import { cn } from '../../lib/motion';

/** Count shown in the header: pieces still flying toward the cart are not counted yet. */
export function useShownCount() {
  const lines = useCart((s) => s.lines.length);
  const flying = useUI((s) => s.flights.length);
  return Math.max(0, lines - flying);
}

/**
 * Cart button. `variant="pill"` is the desktop cream pill (“Cart (0)”),
 * `variant="round"` the 44px mobile icon button.
 */
export function CartButton({ variant }: { variant: 'pill' | 'round' }) {
  const { t } = useTranslation();
  const count = useShownCount();
  const bump = useUI((s) => s.cartBump);
  const setCartOpen = useUI((s) => s.setCartOpen);
  const ref = useRef<HTMLButtonElement>(null);
  const icon = useAnimationControls();
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    cartTargets.add(el);
    return () => {
      cartTargets.delete(el);
    };
  }, []);

  useEffect(() => {
    if (!bump || reduced) return;
    void icon.start({ rotate: [0, 360], scale: [1, 1.25, 1], transition: { duration: 0.5, ease: [0.2, 0.8, 0.2, 1] } });
  }, [bump, icon, reduced]);

  const label = t('nav.cartAria', { count });
  return (
    <button
      ref={ref}
      type="button"
      onClick={() => setCartOpen(true)}
      aria-label={label}
      aria-haspopup="dialog"
      className={cn(
        'flex cursor-pointer items-center border-0 bg-cream text-night no-underline transition-transform hover:text-night',
        variant === 'pill'
          ? 'h-11 gap-2.5 rounded-[22px] px-[18px] text-[12px] font-bold uppercase tracking-e12'
          : 'h-11 w-11 justify-center rounded-full',
      )}
    >
      <motion.span animate={icon} className="flex" style={{ originX: 0.5, originY: 0.55 }}>
        <BagIcon size={variant === 'pill' ? 16 : 18} />
      </motion.span>
      {variant === 'pill' && (
        <span aria-hidden="true" className="flex items-center">
          {t('nav.cart')}&nbsp;(
          <FlipCounter value={count} />)
        </span>
      )}
    </button>
  );
}
