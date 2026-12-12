import { Fragment, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { TickDot } from '../../components/discs/Discs';
import { useMediaQuery, useMotionPrefs } from '../../lib/motion';
import { onScroll } from '../../lib/scroll';

/**
 * 38s per loop on desktop (mockup), 30s on mobile. A Web Animation (runs on the compositor);
 * scrolling only changes its playback rate — faster with scroll speed, backwards for a moment on scroll-up.
 * Paused while off screen.
 */
function Track({
  items,
  seconds,
  className,
  gap,
}: {
  items: string[];
  seconds: number;
  className: string;
  gap: string;
}) {
  const { reduced } = useMotionPrefs();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (reduced || !el || !el.animate) return;
    const anim = el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }], {
      duration: seconds * 1000,
      iterations: Infinity,
    });
    let rate = 1;
    let target = 1;
    let raf = 0;
    let visible = true;
    const settle = () => {
      // ease the rate toward its target, then back to normal speed; the loop stops once it's there
      rate += (target - rate) * (target < 0 ? 0.25 : 0.12);
      target += (1 - target) * 0.08;
      if (Math.abs(rate - 1) < 0.01 && Math.abs(target - 1) < 0.01) {
        rate = target = 1;
        raf = 0;
      } else raf = requestAnimationFrame(settle);
      anim.updatePlaybackRate(rate);
    };
    const off = onScroll((_, dy) => {
      if (!visible || dy === 0) return;
      const boost = Math.min(5, Math.abs(dy) / 12);
      target = dy < -2 ? -1 - boost * 0.5 : 1 + boost;
      if (!raf) raf = requestAnimationFrame(settle);
    });
    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      el.classList.toggle('is-off', !visible);
      if (visible) anim.play();
      else anim.pause();
    });
    io.observe(el);
    return () => {
      off();
      io.disconnect();
      cancelAnimationFrame(raf);
      anim.cancel();
    };
  }, [reduced, seconds]);

  const group = (hidden: boolean) => (
    <div className={`flex items-center whitespace-nowrap ${gap}`} aria-hidden={hidden || undefined}>
      {items.map((it) => (
        <Fragment key={it}>
          <span>{it}</span>
          <TickDot />
        </Fragment>
      ))}
    </div>
  );

  return (
    <div ref={ref} className={`marquee-track flex w-max ${className}`}>
      {group(false)}
      {group(true)}
    </div>
  );
}

export function Marquee() {
  const { t } = useTranslation();
  const desktop = useMediaQuery('(min-width: 641px)');
  const items = t('marquee.items', { returnObjects: true }) as string[];
  const mobileItems = t('marquee.mobileItems', { returnObjects: true }) as string[];
  return (
    <div className="overflow-hidden py-7 md:py-11">
      <div className="mx-[-30px] rotate-[-3deg] overflow-hidden bg-pink py-3 text-night md:mx-[-40px] md:rotate-[-2deg] md:py-[18px]">
        {desktop ? (
          <div className="display text-[44px] font-black leading-none tracking-[.02em]">
            <Track items={items} seconds={38} className="" gap="gap-9 pr-9" />
          </div>
        ) : (
          <div className="display text-[30px] font-black leading-none">
            <Track items={mobileItems} seconds={30} className="" gap="gap-[22px] pr-[22px]" />
          </div>
        )}
      </div>
    </div>
  );
}
