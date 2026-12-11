import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useSettings } from '../store/settings';

export const ease = [0.2, 0.8, 0.2, 1] as const;

/** reduced: OS asks for less motion. spin: rotation allowed (user toggle AND not reduced). */
export function useMotionPrefs() {
  const reduced = useReducedMotion() ?? false;
  const spinSetting = useSettings((s) => s.spin);
  return { reduced, spin: spinSetting && !reduced };
}

const query = (q: string) => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(q) : null);

export function useMediaQuery(q: string): boolean {
  const [match, setMatch] = useState(() => query(q)?.matches ?? false);
  useEffect(() => {
    const mq = query(q);
    if (!mq) return;
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return match;
}

/** True on mouse/trackpad devices (custom cursor, 3D tilt, hover-only effects). */
export const useFinePointer = () => useMediaQuery('(hover: hover) and (pointer: fine)');

export const cn = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');
