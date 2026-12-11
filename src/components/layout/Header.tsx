import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { categories } from '../../data/categories';
import { useCatalog } from '../../lib/catalog';
import { tx } from '../../lib/i18nText';
import { useSettings } from '../../store/settings';
import { useUI } from '../../store/ui';
import { MenuIcon, SearchIcon, SoundIcon } from '../Icons';
import { CartButton, useShownCount } from './CartButton';
import { needleDrop } from '../../lib/sound';
import { cn } from '../../lib/motion';

const navCats = categories.filter((c) => c.nav);

/** Language switch: “SQ / EN”, the active language in bold. */
export function LangSwitch({ className, activeClass = '' }: { className?: string; activeClass?: string }) {
  const { t } = useTranslation();
  const lang = useSettings((s) => s.lang);
  const toggle = useSettings((s) => s.toggleLang);
  return (
    <button type="button" onClick={toggle} aria-label={t('nav.language')} className={className}>
      {lang === 'sq' ? <strong className={activeClass}>SQ</strong> : 'SQ'} /{' '}
      {lang === 'en' ? <strong className={activeClass}>EN</strong> : 'EN'}
    </button>
  );
}

export function SoundToggle({ className }: { className?: string }) {
  const { t } = useTranslation();
  const sound = useSettings((s) => s.sound);
  const setSound = useSettings((s) => s.setSound);
  return (
    <button
      type="button"
      className={cn('icon-btn', className)}
      aria-pressed={sound}
      aria-label={sound ? t('nav.soundOn') : t('nav.soundOff')}
      title={sound ? t('nav.soundOn') : t('nav.soundOff')}
      onClick={() => {
        setSound(!sound);
        if (!sound) window.setTimeout(needleDrop, 30);
      }}
    >
      <SoundIcon on={sound} />
    </button>
  );
}

export function Logo({ size }: { size: 'sm' | 'md' }) {
  return (
    <Link to="/" className="flex items-center gap-2.5 text-cream no-underline md:gap-3.5" aria-label="Lost Art Store">
      <img
        src="/logo.svg"
        alt=""
        width={48}
        height={48}
        className={cn('block', size === 'md' ? 'h-10 w-10 md:h-12 md:w-12' : 'h-10 w-10')}
      />
      <span className="display text-[20px] font-extrabold tracking-e08 md:text-[24px]">Lost Art Store</span>
    </Link>
  );
}

/** Crate highlighted in the nav: the shop category, or the category of the product being viewed. */
function useActiveCategory(): string | undefined {
  const { pathname } = useLocation();
  const { products } = useCatalog();
  const [, section, slug] = pathname.split('/');
  const cat =
    section === 'shop' ? slug : section === 'product' ? products.find((p) => p.slug === slug)?.category : undefined;
  return cat === 'tv-series' ? 'films' : cat;
}

export function Header() {
  const { t, i18n } = useTranslation();
  const setSearchOpen = useUI((s) => s.setSearchOpen);
  const setMenuOpen = useUI((s) => s.setMenuOpen);
  const flying = useUI((s) => s.flights.length > 0);
  const count = useShownCount();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const activeCat = useActiveCategory();

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 8);
    if (y < 160) setHidden(false);
    else if (y > prev + 4) setHidden(true);
    else if (y < prev - 4) setHidden(false);
  });

  return (
    <motion.header
      className={cn(
        'sticky top-0 z-40 border-b border-hair-12 transition-colors duration-300',
        scrolled ? 'bg-night/90 backdrop-blur-md' : 'bg-transparent',
      )}
      animate={{ y: hidden && !flying ? '-100%' : '0%' }}
      transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <a
        href="#main"
        className="sr-only z-50 rounded-[22px] bg-pink px-4 py-2 text-night focus:not-sr-only focus:absolute focus:left-4 focus:top-3"
      >
        {t('common.skipToContent')}
      </a>
      <span className="sr-only" aria-live="polite">
        {t('nav.cartAria', { count })}
      </span>

      {/* Mobile header (home-mobile.html) */}
      <div className="flex items-center justify-between gap-3 px-5 py-3.5 md:hidden">
        <Logo size="sm" />
        <div className="flex gap-2">
          <CartButton variant="round" />
          <button
            type="button"
            aria-label={t('nav.openMenu')}
            aria-haspopup="dialog"
            onClick={() => setMenuOpen(true)}
            className="icon-btn !border-hair-25"
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      {/* Desktop header (home-desktop.html) */}
      <div className="mx-auto hidden max-w-page flex-wrap items-center justify-between gap-8 px-16 py-[18px] md:flex">
        <Logo size="md" />
        <nav aria-label={t('nav.formats')} className="hidden gap-7 text-[13px] uppercase tracking-e12 lg:flex">
          {navCats.map((c) => (
            <Link
              key={c.slug}
              to={`/shop/${c.slug}`}
              aria-current={activeCat === c.slug ? 'page' : undefined}
              className={cn('no-underline', activeCat === c.slug && 'text-pink')}
            >
              {tx(c.nav, i18n.language)}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2.5">
          <button type="button" aria-label={t('nav.search')} onClick={() => setSearchOpen(true)} className="icon-btn">
            <SearchIcon />
          </button>
          <SoundToggle />
          <LangSwitch className="h-11 cursor-pointer rounded-[22px] border border-hair-20 bg-transparent px-3.5 text-[12px] tracking-e12 text-cream hover:text-pink" />
          <CartButton variant="pill" />
          <button
            type="button"
            aria-label={t('nav.openMenu')}
            aria-haspopup="dialog"
            onClick={() => setMenuOpen(true)}
            className="icon-btn lg:!hidden"
          >
            <MenuIcon />
          </button>
        </div>
      </div>
    </motion.header>
  );
}
