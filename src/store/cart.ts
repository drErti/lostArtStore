import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Every piece in the shop is a single copy, so a cart line is just a slug. */
export interface CartLine {
  slug: string;
  addedAt: number;
}

interface CartState {
  lines: CartLine[];
  add: (slug: string) => boolean;
  remove: (slug: string) => void;
  clear: () => void;
  has: (slug: string) => boolean;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      add: (slug) => {
        if (get().lines.some((l) => l.slug === slug)) return false;
        set({ lines: [...get().lines, { slug, addedAt: Date.now() }] });
        return true;
      },
      remove: (slug) => set({ lines: get().lines.filter((l) => l.slug !== slug) }),
      clear: () => set({ lines: [] }),
      has: (slug) => get().lines.some((l) => l.slug === slug),
    }),
    { name: 'las-cart', version: 1 },
  ),
);
