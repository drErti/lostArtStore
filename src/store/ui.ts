import { create } from 'zustand';

export interface Toast {
  id: number;
  text: string;
  tone?: 'default' | 'pink';
}

export interface Flight {
  id: number;
  from: { x: number; y: number; size: number };
  label: string;
  kind: 'lp' | 'cd';
}

interface UIState {
  cartOpen: boolean;
  menuOpen: boolean;
  searchOpen: boolean;
  notifySlug: string | null;
  toasts: Toast[];
  flights: Flight[];
  /** Increments when a flight lands — the cart button spins its icon. */
  cartBump: number;
  setCartOpen: (v: boolean) => void;
  setMenuOpen: (v: boolean) => void;
  setSearchOpen: (v: boolean) => void;
  openNotify: (slug: string | null) => void;
  toast: (text: string, tone?: Toast['tone']) => void;
  dismissToast: (id: number) => void;
  launch: (f: Omit<Flight, 'id'>) => void;
  land: (id: number) => void;
}

let seq = 0;

export const useUI = create<UIState>()((set, get) => ({
  cartOpen: false,
  menuOpen: false,
  searchOpen: false,
  notifySlug: null,
  toasts: [],
  flights: [],
  cartBump: 0,
  setCartOpen: (cartOpen) => set({ cartOpen }),
  setMenuOpen: (menuOpen) => set({ menuOpen }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  openNotify: (notifySlug) => set({ notifySlug }),
  toast: (text, tone = 'default') => {
    const id = ++seq;
    set({ toasts: [...get().toasts.slice(-2), { id, text, tone }] });
    window.setTimeout(() => get().dismissToast(id), 3800);
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
  launch: (f) => set({ flights: [...get().flights, { ...f, id: ++seq }] }),
  land: (id) => set({ flights: get().flights.filter((f) => f.id !== id), cartBump: get().cartBump + 1 }),
}));

/** Cart buttons register here so flying discs know where to land (desktop pill or mobile icon). */
export const cartTargets = new Set<HTMLElement>();
export function cartTargetPoint(): { x: number; y: number } {
  for (const el of cartTargets) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return { x: r.left + Math.min(r.width, 44) / 2 + 4, y: r.top + r.height / 2 };
  }
  return { x: window.innerWidth - 60, y: 40 };
}
