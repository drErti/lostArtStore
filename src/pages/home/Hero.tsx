import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  animate,
  motion,
  useAnimationFrame,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { HeadlineSegment } from '../../i18n';
import { Vinyl, RecordLabel, Sheen } from '../../components/discs/Discs';
import { Tonearm, ARM_ANGLE } from '../../components/discs/Tonearm';
import { ArrowIcon } from '../../components/Icons';
import { useFinePointer, useMotionPrefs, cn } from '../../lib/motion';
import { crackle, needleDrop } from '../../lib/sound';
import { scrollToId, syncScrollTrigger } from '../../lib/scroll';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const SEEN_KEY = 'las-intro-seen';
const introSeen = () => {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return true;
  }
};
const markIntroSeen = () => {
  try {
    sessionStorage.setItem(SEEN_KEY, '1');
  } catch {
    /* private mode */
  }
};

const EASE = [0.2, 0.8, 0.2, 1] as const;
const NORMAL_SPEED = 360 / 18; // mockup: 18s per turn

export function Hero() {
  const { t } = useTranslation();
  const { reduced, spin } = useMotionPrefs();
  const fine = useFinePointer();
  const [fullIntro] = useState(() => !reduced && !introSeen());
  const sectionRef = useRef<HTMLElement>(null);
  const recordRef = useRef<HTMLDivElement>(null);

  // --- record spin (JS so the intro can spin it up from standstill) ---
  const rotation = useMotionValue(0);
  const speed = useRef(fullIntro ? 0 : NORMAL_SPEED);
  const targetSpeed = useRef(fullIntro ? 0 : NORMAL_SPEED);
  useAnimationFrame((_, delta) => {
    if (!spin) return;
    speed.current += (targetSpeed.current - speed.current) * Math.min(1, delta / 700);
    rotation.set((rotation.get() + (speed.current * delta) / 1000) % 360);
  });

  // --- tonearm: intro angle + scroll angle ---
  const introAngle = useMotionValue<number>(reduced ? ARM_ANGLE.mockup : fullIntro ? ARM_ANGLE.rest : ARM_ANGLE.leadIn);
  const scrollAngle = useMotionValue(0);
  const lift = useMotionValue(fullIntro ? 1 : 0);
  const armAngle = useTransform([introAngle, scrollAngle], ([a, s]) => (a as number) + (s as number));
  const armTransform = useTransform(armAngle, (a) => `rotate(${a}deg)`);
  const shadowOpacity = useTransform(lift, (l) => 0.4 * l);
  const shadowTransform = useTransform(lift, (l) => `translate(${1.8 * l}px, ${2.6 * l}px)`);
  const armRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGGElement>(null);
  useEffect(() => {
    const unsubs = [
      armTransform.on('change', (v) => armRef.current?.style.setProperty('transform', v)),
      shadowOpacity.on('change', (v) => shadowRef.current?.style.setProperty('opacity', String(v))),
      shadowTransform.on('change', (v) => shadowRef.current?.style.setProperty('transform', v)),
    ];
    armRef.current?.style.setProperty('transform', armTransform.get());
    return () => unsubs.forEach((u) => u());
  }, [armTransform, shadowOpacity, shadowTransform]);

  // --- record drop + parallax ---
  const dropY = useMotionValue(fullIntro ? -7 : 0); // %
  const dropScale = useMotionValue(fullIntro ? 1.07 : 1);
  const dropOpacity = useMotionValue(fullIntro ? 0 : 1);
  const parallax = useMotionValue(0); // px
  const platterY = useTransform([dropY, parallax], ([d, p]) => `calc(${d as number}% + ${p as number}px)`);

  // --- intro timeline ---
  useEffect(() => {
    if (!fullIntro) return;
    markIntroSeen();
    const anims = [
      animate(dropOpacity, 1, { duration: 0.25 }),
      animate(dropY, 0, { duration: 0.55, ease: [0.3, 1.35, 0.5, 1] }),
      animate(dropScale, 1, { duration: 0.55, ease: [0.3, 1.35, 0.5, 1] }),
      animate(introAngle, ARM_ANGLE.leadIn, { delay: 0.55, duration: 0.65, ease: [0.4, 0, 0.2, 1] }),
      animate(lift, 0, { delay: 1.2, duration: 0.28, ease: 'easeIn' }),
    ];
    const spinUp = window.setTimeout(() => (targetSpeed.current = NORMAL_SPEED), 450);
    const drop = window.setTimeout(needleDrop, 1450);
    return () => {
      anims.forEach((a) => a.stop());
      window.clearTimeout(spinUp);
      window.clearTimeout(drop);
    };
  }, [fullIntro, dropOpacity, dropY, dropScale, introAngle, lift]);

  // --- GSAP ScrollTrigger: scroll progress = song progress ---
  useEffect(() => {
    if (reduced || !sectionRef.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const stopLenisSync = syncScrollTrigger(ScrollTrigger.update);
    const state = { p: 0 };
    const tween = gsap.to(state, {
      p: 1,
      ease: 'none',
      scrollTrigger: { trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: 0.6 },
      onUpdate: () => {
        scrollAngle.set(state.p * (ARM_ANGLE.runOut - ARM_ANGLE.leadIn));
        parallax.set(state.p * 90);
      },
    });
    return () => {
      stopLenisSync();
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [reduced, scrollAngle, parallax]);

  // --- sheen follows the mouse like light on real vinyl ---
  const sheenTarget = useMotionValue(0);
  const sheenRotate = useSpring(sheenTarget, { stiffness: 60, damping: 18 });
  useEffect(() => {
    if (!fine || reduced) return;
    const onMove = (e: PointerEvent) => {
      const r = recordRef.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const fromTop = (Math.atan2(dx, -dy) * 180) / Math.PI;
      // the brightest streak of .sheen sits at ~222° — turn it toward the pointer
      let next = fromTop - 222;
      const cur = sheenTarget.get();
      while (next - cur > 180) next -= 360;
      while (next - cur < -180) next += 360;
      sheenTarget.set(next);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [fine, reduced, sheenTarget]);

  const lines = t('hero.lines', { returnObjects: true }) as HeadlineSegment[][];
  const strip = t('hero.strip', { returnObjects: true }) as string[];
  const textDelay = fullIntro ? 0.25 : 0.05;

  return (
    <section id="top" ref={sectionRef} className="relative" aria-labelledby="hero-title">
      {/* pink glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[10px] top-[560px] h-[520px] w-[520px] rounded-full md:left-auto md:right-[-10%] md:top-[4%] md:aspect-square md:h-auto md:w-[70%]"
        style={{ background: 'radial-gradient(circle, rgb(var(--pink-rgb) / .2), rgb(var(--pink-rgb) / 0) 62%)' }}
      />
      <div className="relative mx-auto flex max-w-page flex-col md:grid md:grid-cols-[repeat(auto-fit,minmax(min(560px,100%),1fr))] md:items-center md:gap-10 md:px-16 md:pt-[72px]">
        <div className="relative z-[3] flex flex-col gap-5 px-5 pt-9 md:gap-7 md:px-0 md:pt-0">
          <motion.p
            className="m-0 flex items-center gap-2.5 text-[11px] uppercase tracking-e20 text-stone md:gap-3 md:text-[13px]"
            initial={reduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: textDelay, ease: EASE }}
          >
            <span className="h-2 w-2 flex-none rounded-full bg-green md:h-2.5 md:w-2.5" />
            {t('hero.eyebrow')}
          </motion.p>

          <h1
            id="hero-title"
            aria-label={t('hero.label')}
            className="display m-0 flex flex-col text-[76px] font-black leading-[.86] md:text-[clamp(64px,10.3vw,148px)] md:tracking-[-.01em]"
          >
            {lines.map((line, i) => (
              <HeadlineLine
                key={i}
                line={line}
                index={i}
                delay={textDelay + 0.08}
                reduced={reduced}
                quick={!fullIntro}
              />
            ))}
          </h1>

          <motion.p
            className="m-0 max-w-[480px] text-[14px] leading-[1.6] text-sand [text-wrap:pretty] md:text-[16px]"
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: textDelay + 0.55, ease: EASE }}
          >
            {t('hero.body')}
          </motion.p>

          <motion.div
            className="mt-1 flex flex-col gap-4 md:mt-0 md:flex-row md:flex-wrap md:items-center md:gap-7"
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: textDelay + 0.65, ease: EASE }}
          >
            <Link
              to="/shop"
              onClick={() => needleDrop()}
              className="btn-pink display flex h-[58px] items-center justify-center gap-3 rounded-[30px] text-[21px] font-black tracking-e06 no-underline md:inline-flex md:h-auto md:rounded-[40px] md:px-8 md:py-[18px] md:text-[22px]"
            >
              {t('hero.cta')}
              <ArrowIcon size={20} strokeWidth={2.4} />
            </Link>
            <a
              href="#fresh"
              onClick={(e) => {
                e.preventDefault();
                scrollToId('fresh');
              }}
              className="self-center text-[12px] uppercase tracking-e14 underline underline-offset-[6px] md:self-auto md:text-[14px]"
            >
              {t('hero.secondary')}
            </a>
          </motion.div>
        </div>

        {/* platter */}
        <div
          ref={recordRef}
          className="relative ml-10 mt-10 h-[420px] w-[420px] flex-none md:m-0 md:mr-[-18%] md:h-auto md:w-[118%] md:max-w-[780px] md:justify-self-start md:aspect-square"
          onMouseEnter={() => crackle(0.9)}
        >
          <motion.div className="absolute inset-0" style={{ y: platterY, scale: dropScale, opacity: dropOpacity }}>
            <motion.div className="absolute inset-0" style={{ rotate: rotation }}>
              <Vinyl />
              <RecordLabel />
            </motion.div>
            <SheenLayer rotate={sheenRotate} />
          </motion.div>
          <Tonearm armRef={armRef} shadowRef={shadowRef} angle={introAngle.get()} lift={lift.get()} />
        </div>
      </div>

      <div className="mx-auto max-w-page md:px-16">
        <motion.ul
          className="relative z-[3] mx-5 mb-0 mt-7 flex list-none flex-col gap-2 border-t border-hair-14 px-0 py-[18px] text-[11px] uppercase tracking-e14 text-stone md:mx-0 md:mt-14 md:flex-row md:flex-wrap md:gap-x-12 md:gap-y-3 md:py-[22px] md:text-[12px] md:tracking-e16"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: textDelay + 0.8 }}
        >
          {strip.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}

function SheenLayer({ rotate }: { rotate: MotionValue<number> }) {
  return (
    <motion.div className="absolute inset-0" style={{ rotate }}>
      <Sheen />
    </motion.div>
  );
}

/** One H1 line rising out of its mask; outlined words then “draw” their stroke left → right. */
function HeadlineLine({
  line,
  index,
  delay,
  reduced,
  quick,
}: {
  line: HeadlineSegment[];
  index: number;
  delay: number;
  reduced: boolean;
  quick: boolean;
}) {
  const stagger = quick ? 0.06 : 0.09;
  const d = delay + index * stagger;
  return (
    <span className="-my-[0.05em] block overflow-hidden py-[0.05em]">
      <motion.span
        className="block"
        initial={reduced ? false : { y: '108%' }}
        animate={{ y: '0%' }}
        transition={{ duration: quick ? 0.55 : 0.75, delay: d, ease: [0.2, 0.9, 0.25, 1] }}
      >
        {line.map((seg, j) =>
          seg.o ? (
            <motion.span
              key={j}
              className="outline-word inline-block"
              initial={reduced ? false : { clipPath: 'inset(-6% 100% -6% 0%)' }}
              animate={{ clipPath: 'inset(-6% 0% -6% 0%)' }}
              transition={{ duration: 0.7, delay: d + (quick ? 0.25 : 0.4), ease: [0.6, 0, 0.3, 1] }}
            >
              {seg.t}
            </motion.span>
          ) : (
            <span key={j} className={cn(seg.p && 'text-pink')}>
              {seg.t}
            </span>
          ),
        )}
      </motion.span>
    </span>
  );
}
