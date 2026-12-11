import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useReducedMotion } from 'framer-motion';
import type { Product } from '../data/products';
import { useCart } from '../store/cart';
import { useUI } from '../store/ui';
import { tick } from './sound';

/**
 * Adds a piece to the cart and launches a small disc from `origin`
 * (the product image) to the cart button.
 */
export function useAddToCart() {
  const { t } = useTranslation();
  const reduced = useReducedMotion() ?? false;
  return useCallback(
    (product: Product, origin?: HTMLElement | null) => {
      const ui = useUI.getState();
      if (!useCart.getState().add(product.slug)) {
        ui.toast(t('cart.already', { title: product.title }));
        return;
      }
      ui.toast(t('cart.added', { title: product.title }), 'pink');
      if (reduced || !origin) {
        tick();
        useUI.setState((s) => ({ cartBump: s.cartBump + 1 }));
        return;
      }
      const r = origin.getBoundingClientRect();
      const size = Math.max(36, Math.min(r.width * 0.45, 120));
      ui.launch({
        from: { x: r.left + r.width / 2, y: r.top + r.height / 2, size },
        label: product.label ?? '#2B5630',
        kind: product.disc === 'cd' || product.disc === 'case' ? 'cd' : 'lp',
      });
    },
    [t, reduced],
  );
}
