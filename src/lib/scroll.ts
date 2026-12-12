/**
 * Native scrolling only (no scroll-jacking) — the browser scrolls on its own thread, which is
 * what keeps the page smooth on phones. Everything that reacts to scroll subscribes here:
 * one passive listener, batched to at most one callback per frame.
 */

type ScrollFn = (y: number, dy: number) => void;
const subs = new Set<ScrollFn>();
let lastY = 0;
let queued = false;

function flush() {
  queued = false;
  const y = window.scrollY;
  const dy = y - lastY;
  lastY = y;
  subs.forEach((fn) => fn(y, dy));
}
function onWindowScroll() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(flush);
}

/** Call `fn(scrollY, delta)` at most once per frame while the page scrolls. Returns the unsubscribe. */
export function onScroll(fn: ScrollFn): () => void {
  if (subs.size === 0) {
    lastY = window.scrollY;
    window.addEventListener('scroll', onWindowScroll, { passive: true });
  }
  subs.add(fn);
  return () => {
    subs.delete(fn);
    if (subs.size === 0) window.removeEventListener('scroll', onWindowScroll);
  };
}

let locks = 0;
/** Stop page scrolling while a drawer / dialog is open. Returns the unlock function. */
export function lockScroll(): () => void {
  locks += 1;
  if (locks === 1) {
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
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }
  };
}

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

export function scrollToTop(immediate = false) {
  window.scrollTo({ top: 0, behavior: immediate || reducedMotion() ? 'auto' : 'smooth' });
}

export function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
}
