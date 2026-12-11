import type Lenis from 'lenis';

/** Shared Lenis instance (null when smooth scroll is off, e.g. reduced motion). */
let lenis: Lenis | null = null;
const listeners = new Set<(l: Lenis | null) => void>();

export const getLenis = () => lenis;
export function setLenis(l: Lenis | null) {
  lenis = l;
  listeners.forEach((fn) => fn(l));
}
export function onLenis(fn: (l: Lenis | null) => void) {
  listeners.add(fn);
  fn(lenis);
  return () => listeners.delete(fn);
}

/** Keep GSAP ScrollTrigger in step with Lenis (whichever Lenis instance is current). */
export function syncScrollTrigger(update: () => void): () => void {
  let unsub: (() => void) | undefined;
  const off = onLenis((l) => {
    unsub?.();
    unsub = l ? l.on('scroll', update) : undefined;
  });
  return () => {
    off();
    unsub?.();
  };
}

let locks = 0;
/** Stop page scrolling while a drawer / dialog is open. Returns the unlock function. */
export function lockScroll(): () => void {
  locks += 1;
  if (locks === 1) {
    lenis?.stop();
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--scrollbar-gap', `${gap}px`);
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = `${gap}px`;
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks -= 1;
    if (locks === 0) {
      lenis?.start();
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }
  };
}

export function scrollToTop(immediate = false) {
  if (lenis) lenis.scrollTo(0, { immediate, duration: 1.1 });
  else window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' });
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.1 });
  else el.scrollIntoView({ behavior: 'smooth' });
}
