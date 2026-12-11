import { Fragment, useRef } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { TickDot } from '../../components/discs/Discs';

const wrap = (min: number, max: number, v: number) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

/** 38s per loop on desktop (mockup), 30s on mobile. Speeds up with scroll; scratches backwards on scroll-up. */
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
  const reduced = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [-1500, 0, 1500], [-5, 0, 5], { clamp: false });
  const dir = useRef(1);
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduced) return;
    const f = factor.get();
    // scrolling up → the band scratches backwards for a moment, then eases back
    const target = f < -0.15 ? -1 : 1;
    dir.current += (target - dir.current) * Math.min(1, delta / (target < 0 ? 120 : 420));
    const base = (50 / seconds) * (delta / 1000);
    baseX.set(baseX.get() - dir.current * base * (1 + Math.abs(f)));
  });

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
    <motion.div className={`flex w-max ${className}`} style={reduced ? undefined : { x }}>
      {group(false)}
      {group(true)}
    </motion.div>
  );
}

export function Marquee() {
  const { t } = useTranslation();
  const items = t('marquee.items', { returnObjects: true }) as string[];
  const mobileItems = t('marquee.mobileItems', { returnObjects: true }) as string[];
  return (
    <div className="overflow-hidden py-7 md:py-11">
      <div className="mx-[-30px] rotate-[-3deg] overflow-hidden bg-pink py-3 text-night md:mx-[-40px] md:rotate-[-2deg] md:py-[18px]">
        <div className="display text-[30px] font-black leading-none md:hidden">
          <Track items={mobileItems} seconds={30} className="" gap="gap-[22px] pr-[22px]" />
        </div>
        <div className="display hidden text-[44px] font-black leading-none tracking-[.02em] md:block">
          <Track items={items} seconds={38} className="" gap="gap-9 pr-9" />
        </div>
      </div>
    </div>
  );
}
