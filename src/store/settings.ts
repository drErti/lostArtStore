import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Lang } from '../lib/i18nText';

export const ACCENTS = ['#E0468A', '#3BB34E', '#F2A33A'] as const;
export type Accent = (typeof ACCENTS)[number];

interface SettingsState {
  lang: Lang;
  accent: Accent;
  spin: boolean;
  grain: boolean;
  sound: boolean;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  setAccent: (accent: Accent) => void;
  setSpin: (spin: boolean) => void;
  setGrain: (grain: boolean) => void;
  setSound: (sound: boolean) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set, get) => ({
      lang: 'sq',
      accent: '#E0468A',
      spin: true,
      grain: true,
      sound: false,
      setLang: (lang) => set({ lang }),
      toggleLang: () => set({ lang: get().lang === 'sq' ? 'en' : 'sq' }),
      setAccent: (accent) => set({ accent }),
      setSpin: (spin) => set({ spin }),
      setGrain: (grain) => set({ grain }),
      setSound: (sound) => set({ sound }),
    }),
    { name: 'las-settings', version: 1 },
  ),
);

const hexToRgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

/** Mirror settings onto <html>: accent variable, spin/grain flags and lang. */
export function applySettingsToDocument(s: Pick<SettingsState, 'accent' | 'spin' | 'grain' | 'lang'>) {
  const root = document.documentElement;
  root.style.setProperty('--pink', s.accent);
  root.style.setProperty('--pink-rgb', hexToRgb(s.accent));
  root.classList.toggle('spin-on', s.spin);
  root.classList.toggle('grain-on', s.grain);
  root.lang = s.lang;
}
