import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { animate, useMotionValue, useTransform } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { HeadlineSegment } from '../../i18n';
import { Vinyl, RecordLabel, RecordShadow, Sheen } from '../../components/discs/Discs';
import { Tonearm, ARM_ANGLE } from '../../components/discs/Tonearm';
import { ArrowIcon } from '../../components/Icons';
import { useFinePointer, useMotionPrefs, cn } from '../../lib/motion';
import { crackle, needleDrop } from '../../lib/sound';
import { onScroll, scrollToId } from '../../lib/scroll';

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

/** Intro animations are CSS keyframes (index.css): they start with the first paint and run on the compositor. */
const animDelay = (s: number): CSSProperties => ({ animationDelay: `${s.toFixed(2)}s` });

export function Hero() {
  const { t } = useTranslation();
  const { reduced } = useMotionPrefs();
  const fine = useFinePointer();
  const [fullIntro] = useState(() => !reduced && !introSeen());
  const sectionRef = useRef<HTMLElement>(null);
  const recordRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  // The record spins with a CSS animation (.spinner-slow, 18s per turn, gated by the Spin setting).

  // --- tonearm: intro angle + scroll angle ---
  const introAngle = useMotionValue<number>(reduced ? ARM_ANGLE.mockup : fullIntro ? ARM_ANGLE.rest : ARM_ANGLE.leadIn);
  const scrollAngle = useMotionValue(0);
  const lift = useMotionValue(fullIntro ? 1 : 0);
  const armAngle = useTransform([introAngle, scrollAngle], ([a, s]) => (a as number) + (s as number));
  const armTransform = useTransform(armAngle, (a) => `rotate(${a}deg)`);
  const shadowOpacity = useTransform(lift, (l) => 0.4 * l);
  const shadowTransform = useTransform(lift, (l) => `translate(${1.8 * l}px, ${2.6 * l}px)`);
  const armRef = useRef<HTMLDivElement>(null);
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

  // --- intro: the arm swings in and the needle drops (the record drop itself is CSS: .record-drop) ---
  useEffect(() => {
    if (!fullIntro) return;
    markIntroSeen();
    const anims = [
      animate(introAngle, ARM_ANGLE.leadIn, { delay: 0.55, duration: 0.65, ease: [0.4, 0, 0.2, 1] }),
      animate(lift, 0, { delay: 1.2, duration: 0.28, ease: 'easeIn' }),
    ];
    const drop = window.setTimeout(needleDrop, 1450);
    return () => {
      anims.forEach((a) => a.stop());
      window.clearTimeout(drop);
    };
  }, [fullIntro, introAngle, lift]);

  // --- scroll through the hero = song progress: the arm tracks inward, the record drifts down ---
  useEffect(() => {
    const section = sectionRef.current;
    if (reduced || !section) return;
    let top = 0;
    let height = 1;
    let target = 0;
    let current = 0;
    let raf = 0;
    const measure = () => {
      const r = section.getBoundingClientRect();
      top = r.top + window.scrollY;
      height = Math.max(1, r.height);
    };
    const progress = (y: number) => Math.min(1, Math.max(0, (y - top) / height));
    const apply = (p: number) => {
      scrollAngle.set(p * (ARM_ANGLE.runOut - ARM_ANGLE.leadIn));
      if (parallaxRef.current) parallaxRef.current.style.transform = `translate3d(0, ${(p * 90).toFixed(1)}px, 0)`;
    };
    // a short ease toward the scroll position (like a scrubbed timeline), then the loop stops
    const step = () => {
      current += (target - current) * 0.16;
      if (Math.abs(target - current) < 0.0005) current = target;
      apply(current);
      raf = current === target ? 0 : requestAnimationFrame(step);
    };
    measure();
    current = target = progress(window.scrollY);
    apply(current);
    const off = onScroll((y) => {
      const next = progress(y);
      if (next === target) return;
      target = next;
      if (!raf) raf = requestAnimationFrame(step);
    });
    window.addEventListener('resize', measure);
    return () => {
      off();
      window.removeEventListener('resize', measure);
      cancelAnimationFrame(raf);
    };
  }, [reduced, scrollAngle]);

  // Pause the hero spin once the record has left the screen (it was turning the whole time you scrolled).
  useEffect(() => {
    const el = recordRef.current;
    if (reduced || !el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => el.classList.toggle('is-offscreen', !entry?.isIntersecting),
      { rootMargin: '120px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  // Sheen follows the mouse. A tiny spring writes `transform` directly — no motion component
  // keeping a full-size layer promoted after the pointer has stopped.
  useEffect(() => {
    if (!fine || reduced) return;
    let cx = 0;
    let cy = 0;
    let bottom = 0;
    let measuredAt = -Infinity;
    let target = 0;
    let current = 0;
    let vel = 0;
    let raf = 0;
    const measure = () => {
      const r = recordRef.current?.getBoundingClientRect();
      if (!r) return;
      cx = r.left + r.width / 2 + window.scrollX;
      cy = r.top + r.height / 2 + window.scrollY;
      bottom = r.bottom + window.scrollY;
      measuredAt = performance.now();
    };
    const apply = () => {
      const el = sheenRef.current;
      if (el) el.style.transform = `rotate(${current.toFixed(2)}deg)`;
    };
    const step = () => {
      const accel = -60 * (current - target) - 18 * vel;
      vel += accel / 60;
      current += vel / 60;
      if (Math.abs(current - target) < 0.08 && Math.abs(vel) < 0.08) {
        current = target;
        vel = 0;
        raf = 0;
        sheenRef.current?.style.setProperty('will-change', 'auto');
      } else raf = requestAnimationFrame(step);
      apply();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if (performance.now() - measuredAt > 1000) measure();
      if (window.scrollY > bottom) return;
      const dx = e.clientX - (cx - window.scrollX);
      const dy = e.clientY - (cy - window.scrollY);
      const fromTop = (Math.atan2(dx, -dy) * 180) / Math.PI;
      let next = fromTop - 222;
      while (next - current > 180) next -= 360;
      while (next - current < -180) next += 360;
      target = next;
      if (!raf) {
        sheenRef.current?.style.setProperty('will-change', 'transform');
        raf = requestAnimationFrame(step);
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [fine, reduced]);

  const lines = t('hero.lines', { returnObjects: true }) as HeadlineSegment[][];
  const strip = t('hero.strip', { returnObjects: true }) as string[];
  const textDelay = fullIntro ? 0.2 : 0;
  const anim = !reduced;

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
          <p
            className={cn(
              'm-0 flex items-center gap-2.5 text-[11px] uppercase tracking-e20 text-stone md:gap-3 md:text-[13px]',
              anim && 'intro-fade',
            )}
            style={animDelay(textDelay)}
          >
            <span className="h-2 w-2 flex-none rounded-full bg-green md:h-2.5 md:w-2.5" />
            {t('hero.eyebrow')}
          </p>

          <h1
            id="hero-title"
            aria-label={t('hero.label')}
            className="display m-0 flex flex-col text-[76px] font-black leading-[1.12] md:text-[clamp(64px,10.3vw,148px)] md:tracking-[-.01em]"
          >
            {lines.map((line, i) => (
              <HeadlineLine
                key={i}
                line={line}
                index={i}
                delay={textDelay + 0.05}
                reduced={reduced}
                quick={!fullIntro}
              />
            ))}
          </h1>

          <p
            className={cn(
              'm-0 max-w-[480px] text-[14px] leading-[1.6] text-sand [text-wrap:pretty] md:text-[16px]',
              anim && 'intro-fade',
            )}
            style={animDelay(textDelay + 0.3)}
          >
            {t('hero.body')}
          </p>

          <div
            className={cn(
              'mt-1 flex flex-col gap-4 md:mt-0 md:flex-row md:flex-wrap md:items-center md:gap-7',
              anim && 'intro-fade',
            )}
            style={animDelay(textDelay + 0.4)}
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
          </div>
        </div>

        {/* platter */}
        <div
          ref={recordRef}
          className="relative ml-10 mt-10 h-[420px] w-[420px] flex-none md:m-0 md:mr-[-18%] md:h-auto md:w-[118%] md:max-w-[780px] md:justify-self-start md:aspect-square"
          onMouseEnter={() => crackle(0.9)}
        >
          <div ref={parallaxRef} className="absolute inset-0">
            <div className={cn('absolute inset-0', fullIntro && 'record-drop')}>
              <RecordShadow />
              <div className="spinner-slow absolute inset-0">
                <Vinyl flat />
                <RecordLabel />
              </div>
              <Sheen sheenRef={sheenRef} className="absolute inset-0" />
            </div>
          </div>
          <Tonearm armRef={armRef} shadowRef={shadowRef} angle={introAngle.get()} lift={lift.get()} />
        </div>
      </div>

      <div className="mx-auto max-w-page md:px-16">
        <ul
          className={cn(
            'relative z-[3] mx-5 mb-0 mt-7 flex list-none flex-col gap-2 border-t border-hair-14 px-0 py-[18px] text-[11px] uppercase tracking-e14 text-stone md:mx-0 md:mt-14 md:flex-row md:flex-wrap md:gap-x-12 md:gap-y-3 md:py-[22px] md:text-[12px] md:tracking-e16',
            anim && 'intro-fade',
          )}
          style={animDelay(textDelay + 0.55)}
        >
          {strip.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** One H1 line rising out of its mask; outlined words then “draw” their stroke left → right (CSS keyframes). */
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
  const d = delay + index * (quick ? 0.06 : 0.09);
  return (
    <span className="-my-[0.05em] block overflow-hidden py-[0.05em]">
      <span className={cn('block', !reduced && 'line-rise', quick && 'quick')} style={animDelay(d)}>
        {line.map((seg, j) =>
          seg.o ? (
            <span
              key={j}
              className={cn('outline-word inline-block', !reduced && 'outline-draw')}
              style={animDelay(d + (quick ? 0.25 : 0.4))}
            >
              {seg.t}
            </span>
          ) : (
            <span key={j} className={cn(seg.p && 'text-pink')}>
              {seg.t}
            </span>
          ),
        )}
      </span>
    </span>
  );
}
