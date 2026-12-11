import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { Product } from '../data/products';
import type { ImageEntry } from '../lib/images';
import { useFocusTrap } from '../lib/useFocusTrap';
import { ArrowIcon, CloseIcon, MinusIcon, PlusIcon } from './Icons';
import { CoverPlaceholder } from './Cover';

export interface LightboxSlide {
  key: string;
  label: string;
  alt: string;
  image: ImageEntry | undefined;
}

const MIN = 1;
const MAX = 4;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Full-resolution photo viewer: scroll / pinch / double-click to zoom, drag to pan,
 * swipe or ← → to browse, Esc to close. Focus is trapped while open.
 */
export function Lightbox({
  product,
  slides,
  index,
  onIndex,
  onClose,
}: {
  product: Product;
  slides: LightboxSlide[];
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const open = index !== null;
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useFocusTrap(ref, open, onClose);

  const count = slides.length;
  const go = useCallback(
    (dir: 1 | -1) => {
      if (index === null || count < 2) return;
      onIndex((index + dir + count) % count);
    },
    [index, count, onIndex],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, go]);

  const slide = index !== null ? slides[index] : undefined;

  return createPortal(
    <AnimatePresence>
      {open && slide && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label={t('lightbox.label')}
          className="fixed inset-0 z-[90] flex flex-col bg-[rgba(8,8,7,.96)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.1 : 0.25 }}
          data-lenis-prevent
        >
          <div className="flex items-center justify-between gap-4 px-5 py-4 md:px-8">
            <p className="m-0 text-[11px] uppercase tracking-e14 text-stone md:text-[12px]" aria-live="polite">
              <span className="text-cream">{slide.label}</span>
              {count > 1 && (
                <span>
                  {' '}
                  · {index! + 1} / {count}
                </span>
              )}
            </p>
            <button type="button" className="icon-btn" onClick={onClose} aria-label={t('common.close')} data-autofocus>
              <CloseIcon />
            </button>
          </div>

          <ZoomStage key={slide.key} slide={slide} product={product} onSwipe={go} canSwipe={count > 1} />

          <div className="flex flex-wrap items-center justify-between gap-4 px-5 pb-5 pt-3 md:px-8">
            <p className="m-0 hidden text-[11px] uppercase tracking-e12 text-ash md:block">{t('lightbox.hint')}</p>
            {count > 1 && (
              <div className="flex gap-2.5">
                <button type="button" className="icon-btn" onClick={() => go(-1)} aria-label={t('lightbox.prev')}>
                  <ArrowIcon className="rotate-180" />
                </button>
                <button type="button" className="icon-btn" onClick={() => go(1)} aria-label={t('lightbox.next')}>
                  <ArrowIcon />
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function ZoomStage({
  slide,
  product,
  onSwipe,
  canSwipe,
}: {
  slide: LightboxSlide;
  product: Product;
  onSwipe: (dir: 1 | -1) => void;
  canSwipe: boolean;
}) {
  const { t } = useTranslation();
  const stageRef = useRef<HTMLDivElement>(null);
  const scale = useMotionValue(1);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [zoomed, setZoomed] = useState(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{
    dist: number;
    scale: number;
    startX: number;
    startY: number;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);

  const bounds = useCallback((s: number) => {
    const r = stageRef.current?.getBoundingClientRect();
    if (!r) return { bx: 0, by: 0 };
    return { bx: ((s - 1) * r.width) / 2, by: ((s - 1) * r.height) / 2 };
  }, []);

  const setZoom = useCallback(
    (next: number, smooth = true) => {
      const s = clamp(next, MIN, MAX);
      const { bx, by } = bounds(s);
      const nx = clamp(x.get(), -bx, bx);
      const ny = clamp(y.get(), -by, by);
      if (smooth) {
        animate(scale, s, { duration: 0.25 });
        animate(x, s === 1 ? 0 : nx, { duration: 0.25 });
        animate(y, s === 1 ? 0 : ny, { duration: 0.25 });
      } else {
        scale.set(s);
        x.set(s === 1 ? 0 : nx);
        y.set(s === 1 ? 0 : ny);
      }
      setZoomed(s > 1.01);
    },
    [bounds, scale, x, y],
  );

  const onWheel = (e: WheelEvent) => {
    setZoom(scale.get() * (e.deltaY < 0 ? 1.15 : 1 / 1.15), false);
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    gesture.current = {
      dist: pts.length === 2 ? Math.hypot(pts[0]!.x - pts[1]!.x, pts[0]!.y - pts[1]!.y) : 0,
      scale: scale.get(),
      startX: e.clientX,
      startY: e.clientY,
      x: x.get(),
      y: y.get(),
      moved: false,
    };
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    const pts = [...pointers.current.values()];
    if (pts.length === 2 && g.dist > 0) {
      const d = Math.hypot(pts[0]!.x - pts[1]!.x, pts[0]!.y - pts[1]!.y);
      setZoom(g.scale * (d / g.dist), false);
      g.moved = true;
      return;
    }
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    if (Math.abs(dx) + Math.abs(dy) > 4) g.moved = true;
    if (scale.get() > 1.01) {
      const { bx, by } = bounds(scale.get());
      x.set(clamp(g.x + dx, -bx, bx));
      y.set(clamp(g.y + dy, -by, by));
    } else if (canSwipe) {
      x.set(dx * 0.6);
    }
  };

  const onPointerUp = (e: ReactPointerEvent) => {
    const g = gesture.current;
    pointers.current.delete(e.pointerId);
    if (!g) return;
    if (pointers.current.size === 0) {
      const dx = e.clientX - g.startX;
      if (scale.get() <= 1.01) {
        if (canSwipe && Math.abs(dx) > 70) onSwipe(dx < 0 ? 1 : -1);
        animate(x, 0, { duration: 0.25 });
      }
      gesture.current = null;
    } else {
      // one finger left after a pinch: restart the pan from here
      const [rest] = [...pointers.current.values()];
      if (rest)
        gesture.current = { ...g, startX: rest.x, startY: rest.y, x: x.get(), y: y.get(), scale: scale.get(), dist: 0 };
    }
  };

  const src = slide.image?.original;
  return (
    <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 md:px-16">
      <div
        ref={stageRef}
        className="relative flex h-full max-h-[min(100%,1200px)] w-full max-w-[min(100%,1200px)] touch-none select-none items-center justify-center overflow-hidden"
        style={{ cursor: zoomed ? 'grab' : 'zoom-in' }}
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={() => setZoom(scale.get() > 1.01 ? 1 : 2.2)}
      >
        <motion.div className="flex h-full w-full items-center justify-center" style={{ scale, x, y }}>
          {src ? (
            <img
              src={src}
              alt={slide.alt}
              width={slide.image?.width}
              height={slide.image?.height}
              className="max-h-full max-w-full object-contain shadow-deeper"
              draggable={false}
            />
          ) : (
            <div className="aspect-square h-auto max-h-full w-full max-w-[min(100%,72vh)]">
              <CoverPlaceholder product={product} label={slide.label} />
            </div>
          )}
        </motion.div>
      </div>
      <div className="absolute bottom-3 right-5 flex gap-2 md:right-8">
        <button
          type="button"
          className="icon-btn bg-night/80"
          onClick={() => setZoom(scale.get() / 1.5)}
          aria-label={t('lightbox.zoomOut')}
        >
          <MinusIcon size={16} />
        </button>
        <button
          type="button"
          className="icon-btn bg-night/80"
          onClick={() => setZoom(scale.get() * 1.5)}
          aria-label={t('lightbox.zoomIn')}
        >
          <PlusIcon size={16} />
        </button>
      </div>
    </div>
  );
}
