import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { shop } from '../../config/shop';
import { useSettings } from '../../store/settings';
import { Vinyl, RecordLabel } from '../discs/Discs';
import { LangSwitch } from './Header';
import { SettingsControls } from './Overlays';

const YEAR = 2026;

/** Footer record: 18s per turn, spins up to 4s per turn while the footer is in view. */
function FooterRecord({ className, shadow }: { className: string; shadow: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const spin = useSettings((s) => s.spin);
  const reduced = useReducedMotion();
  const rotate = useMotionValue(0);
  const speed = useRef(20); // deg/s
  useAnimationFrame((_, delta) => {
    if (!spin || reduced) return;
    const target = inView ? 90 : 20;
    speed.current += (target - speed.current) * Math.min(1, delta / 600);
    rotate.set((rotate.get() + (speed.current * delta) / 1000) % 360);
  });
  return (
    <div ref={ref} className={className} aria-hidden="true">
      <motion.div className="absolute inset-0" style={{ rotate }}>
        <Vinyl style={{ boxShadow: shadow }} />
        <RecordLabel />
      </motion.div>
    </div>
  );
}

function FillTitle({ lines, className }: { lines: string[]; className: string }) {
  return (
    <p className={`fill-title display m-0 font-black ${className}`}>
      <span className="outline-word block">
        {lines.map((l, i) => (
          <span key={i} className="block">
            {l}
          </span>
        ))}
      </span>
      <span className="fill" aria-hidden="true">
        {lines.map((l, i) => (
          <span key={i} className="block">
            {l}
          </span>
        ))}
      </span>
    </p>
  );
}

/** Full footer (home-desktop.html / home-mobile.html). */
export function Footer() {
  const { t } = useTranslation();
  const lines = t('footer.title', { returnObjects: true }) as string[];
  const linkCls = 'no-underline';
  const head = 'text-[11px] uppercase tracking-e16 text-ash md:text-[12px]';
  return (
    <footer className="border-t border-hair-12">
      {/* mobile */}
      <div className="flex flex-col gap-9 px-5 pb-7 pt-12 md:hidden">
        <div className="flex items-center justify-between gap-4">
          <FillTitle
            lines={lines}
            className="text-[64px] leading-[.85] [&_.outline-word]:[-webkit-text-stroke-width:1.5px]"
          />
          <FooterRecord className="relative h-24 w-24 flex-none" shadow="0 0 0 1px #000, 0 14px 30px rgba(0,0,0,.8)" />
        </div>
        <div className="grid grid-cols-2 gap-6 text-[13px] leading-[2]">
          <div className="flex flex-col">
            <span className={`${head} mb-1.5`}>{t('footer.shop')}</span>
            <Link to="/shop/vinyl" className={linkCls}>
              {t('footer.links.vinyl')}
            </Link>
            <Link to="/shop/cds" className={linkCls}>
              {t('footer.links.cdsTapes')}
            </Link>
            <Link to="/shop/films" className={linkCls}>
              {t('footer.links.filmTv')}
            </Link>
            <Link to="/shop/electronics" className={linkCls}>
              {t('footer.links.electronics')}
            </Link>
          </div>
          <div className="flex flex-col">
            <span className={`${head} mb-1.5`}>{t('footer.followHelp')}</span>
            <a href={shop.instagram.url} className={linkCls} target="_blank" rel="noreferrer">
              Instagram
            </a>
            <a href={shop.threads.url} className={linkCls} target="_blank" rel="noreferrer">
              Threads
            </a>
            <Link to="/shipping" className={linkCls}>
              {t('nav.shipping')}
            </Link>
            <a href={`mailto:${shop.email}`} className={`${linkCls} break-all`}>
              {shop.email}
            </a>
          </div>
        </div>
        <div className="flex justify-between gap-3 border-t border-hair-12 pt-[18px] text-[11px] uppercase tracking-e12 text-ash">
          <span>{t('footer.copyrightShort', { year: YEAR })}</span>
          <LangSwitch
            className="cursor-pointer border-0 bg-transparent p-0 text-[11px] tracking-e12 text-stone"
            activeClass="text-cream"
          />
        </div>
        {/* Spin / grain / accent live in the mobile menu, so this footer matches home-mobile.html */}
      </div>

      {/* desktop */}
      <div className="mx-auto hidden max-w-page flex-col gap-[72px] px-16 pb-10 pt-24 md:flex">
        <div className="flex flex-wrap items-center justify-between gap-10">
          <FillTitle lines={lines} className="text-[clamp(72px,12vw,176px)] leading-[.85]" />
          <FooterRecord className="relative h-60 w-60 flex-none" shadow="0 0 0 1px #000, 0 30px 80px rgba(0,0,0,.8)" />
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-10 text-[13px] leading-[2]">
          <div className="flex flex-col">
            <span className={`${head} mb-2`}>{t('footer.shop')}</span>
            <Link to="/shop/vinyl" className={linkCls}>
              {t('footer.links.vinyl')}
            </Link>
            <Link to="/shop/cds" className={linkCls}>
              {t('footer.links.cdsTapes')}
            </Link>
            <Link to="/shop/films" className={linkCls}>
              {t('footer.links.filmTv')}
            </Link>
            <Link to="/shop/electronics" className={linkCls}>
              {t('footer.links.electronics')}
            </Link>
          </div>
          <div className="flex flex-col">
            <span className={`${head} mb-2`}>{t('footer.help')}</span>
            <Link to="/shipping" className={linkCls}>
              {t('nav.shipping')}
            </Link>
            <Link to="/condition-pricing" className={linkCls}>
              {t('nav.conditionPricing')}
            </Link>
            <a href={`mailto:${shop.email}`} className={linkCls}>
              {shop.email}
            </a>
          </div>
          <div className="flex flex-col">
            <span className={`${head} mb-2`}>{t('footer.follow')}</span>
            <a href={shop.instagram.url} className={linkCls} target="_blank" rel="noreferrer">
              Instagram
            </a>
            <a href={shop.threads.url} className={linkCls} target="_blank" rel="noreferrer">
              Threads
            </a>
          </div>
          <div className="flex flex-col gap-2">
            <span className={head}>{t('footer.good')}</span>
            <span className="leading-[1.6] text-sand">{t('footer.goodText')}</span>
          </div>
        </div>
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap justify-between gap-4 border-t border-hair-12 pt-6 text-[12px] uppercase tracking-e12 text-ash">
            <span>{t('footer.copyright', { year: YEAR })}</span>
            <span>{t('footer.tagline')}</span>
          </div>
          <SettingsControls />
        </div>
      </div>
    </footer>
  );
}

/** Compact footer from product-desktop.html. */
export function FooterCompact() {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-hair-12">
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-5 px-5 py-9 text-[11px] uppercase tracking-e12 text-ash md:px-16 md:text-[12px]">
        <Link to="/" className="flex items-center gap-3 text-cream no-underline">
          <img src="/logo.svg" alt="" width={40} height={40} className="block h-10 w-10" />
          <span>Lost Art Store</span>
        </Link>
        <span>{t('footer.compactShipping')}</span>
        <span>{t('footer.compactCopy', { year: YEAR })}</span>
      </div>
    </footer>
  );
}
