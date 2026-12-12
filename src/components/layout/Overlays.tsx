import { useCallback, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { categories } from '../../data/categories';
import { useCatalog, useProduct } from '../../lib/catalog';
import { matchesQuery } from '../../lib/filters';
import { cardImage } from '../../lib/images';
import { tx } from '../../lib/i18nText';
import { formatLabel, price } from '../../lib/format';
import { useFocusTrap } from '../../lib/useFocusTrap';
import { useCart } from '../../store/cart';
import { useNotify } from '../../store/notify';
import { ACCENTS, useSettings } from '../../store/settings';
import { useUI } from '../../store/ui';
import { Cover, SIZES } from '../Cover';
import { Vinyl } from '../discs/Discs';
import { ArrowIcon, CloseIcon, SearchIcon } from '../Icons';
import { LangSwitch, SoundToggle } from './Header';
import { cn } from '../../lib/motion';
import { shop } from '../../config/shop';

const fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.25 } };

function Backdrop({ onClick }: { onClick: () => void }) {
  return <motion.div {...fade} className="fixed inset-0 z-[70] bg-black/60" onClick={onClick} aria-hidden="true" />;
}

/* ------------------------------------------------------------------ Cart */

export function CartDrawer() {
  const { t, i18n } = useTranslation();
  const open = useUI((s) => s.cartOpen);
  const setOpen = useUI((s) => s.setCartOpen);
  const close = useCallback(() => setOpen(false), [setOpen]);
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useFocusTrap(ref, open, close);
  const lines = useCart((s) => s.lines);
  const remove = useCart((s) => s.remove);
  const { products } = useCatalog();
  const items = lines.map((l) => products.find((p) => p.slug === l.slug)).filter((p) => p !== undefined);
  const subtotal = items.reduce((sum, p) => sum + p.price, 0);
  const navigate = useNavigate();

  return (
    <AnimatePresence>
      {open && (
        <>
          <Backdrop onClick={close} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            className="fixed inset-y-0 right-0 z-[71] flex w-full max-w-[440px] flex-col border-l border-hair-14 bg-night"
            initial={reduced ? { opacity: 0 } : { x: '100%' }}
            animate={reduced ? { opacity: 1 } : { x: 0 }}
            exit={reduced ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <div className="flex items-center justify-between border-b border-hair-12 px-6 py-5">
              <h2 id="cart-title" className="display m-0 text-[36px] font-black leading-none">
                {t('cart.title')}
              </h2>
              <button type="button" className="icon-btn" onClick={close} aria-label={t('common.close')}>
                <CloseIcon />
              </button>
            </div>
            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-start justify-center gap-6 px-6">
                <div className="relative h-28 w-28" aria-hidden="true">
                  <div
                    className="absolute inset-0 rounded-full"
                    style={{ boxShadow: '0 0 0 1px #000, 0 20px 50px rgba(0,0,0,.8)' }}
                  />
                  <div className="spinner-slow absolute inset-0">
                    <Vinyl flat />
                  </div>
                  <img
                    src="/logo.svg"
                    alt=""
                    className="absolute left-[31.5%] top-[31.5%] h-[37%] w-[37%] rounded-full"
                  />
                </div>
                <p className="m-0 text-[15px] leading-relaxed text-sand">{t('cart.empty')}</p>
                <Link
                  to="/shop"
                  onClick={close}
                  className="btn-pink display inline-flex items-center gap-3 rounded-[30px] px-7 py-4 text-[20px] font-black tracking-e06 no-underline"
                >
                  {t('cart.emptyCta')} <ArrowIcon size={18} strokeWidth={2.4} />
                </Link>
              </div>
            ) : (
              <>
                <ul className="m-0 flex-1 list-none overflow-y-auto p-0">
                  {items.map((p) => (
                    <li key={p.slug} className="flex items-center gap-4 border-b border-hair-12 px-6 py-4">
                      <Link
                        to={`/product/${p.slug}`}
                        onClick={close}
                        className="w-[72px] flex-none"
                        tabIndex={-1}
                        aria-hidden="true"
                      >
                        <Cover product={p} image={cardImage(p)} alt="" sizes={SIZES.mini} />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="text-[11px] uppercase tracking-e12 text-ash">
                          {formatLabel(p, i18n.language)}
                        </span>
                        <Link
                          to={`/product/${p.slug}`}
                          onClick={close}
                          className="display truncate text-[22px] font-extrabold leading-none no-underline"
                        >
                          {p.title}
                        </Link>
                        <span className="truncate text-[12px] text-sand">{p.artist}</span>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className="display text-[24px] font-extrabold">{price(p.price)}</span>
                        <button
                          type="button"
                          onClick={() => {
                            remove(p.slug);
                            useUI.getState().toast(t('cart.removed'));
                          }}
                          className="cursor-pointer border-0 bg-transparent p-0 text-[11px] uppercase tracking-e12 text-stone underline underline-offset-4 hover:text-pink"
                        >
                          {t('common.remove')}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-col gap-4 border-t border-hair-14 px-6 py-6">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[12px] uppercase tracking-e14 text-ash">{t('cart.subtotal')}</span>
                    <span className="display text-[44px] font-black leading-none">{price(subtotal)}</span>
                  </div>
                  <p className="m-0 text-[12px] leading-relaxed text-ash">{t('cart.shippingNote')}</p>
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      navigate('/checkout');
                    }}
                    className="btn-pink display flex h-16 w-full cursor-pointer items-center justify-center gap-3 rounded-[32px] border-0 text-[24px] font-black tracking-e06"
                  >
                    {t('cart.checkout')} <ArrowIcon size={20} strokeWidth={2.4} />
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------- Settings */

export function SettingsControls({ compact }: { compact?: boolean }) {
  const { t } = useTranslation();
  const { spin, grain, accent, setSpin, setGrain, setAccent } = useSettings();
  const chip = (on: boolean) =>
    cn(
      'cursor-pointer rounded-[22px] border px-3 py-1.5 text-[11px] uppercase tracking-e12 transition-colors',
      on
        ? 'border-cream bg-cream text-night hover:text-night'
        : 'border-hair-25 bg-transparent text-stone hover:text-pink',
    );
  return (
    <div className={cn('flex flex-wrap items-center gap-2.5', compact ? 'text-[11px]' : 'text-[12px]')}>
      <span className="mr-1 uppercase tracking-e14 text-ash">{t('footer.settings')}</span>
      <button type="button" className={chip(spin)} aria-pressed={spin} onClick={() => setSpin(!spin)}>
        {t('footer.spin')}: {spin ? t('footer.on') : t('footer.off')}
      </button>
      <button type="button" className={chip(grain)} aria-pressed={grain} onClick={() => setGrain(!grain)}>
        {t('footer.grain')}: {grain ? t('footer.on') : t('footer.off')}
      </button>
      <span className="ml-1 flex items-center gap-2" role="radiogroup" aria-label={t('footer.accent')}>
        {ACCENTS.map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={accent === c}
            aria-label={`${t('footer.accent')} ${c}`}
            onClick={() => setAccent(c)}
            className={cn(
              'h-6 w-6 cursor-pointer rounded-full border-2 p-0 transition-transform hover:scale-110',
              accent === c ? 'border-cream' : 'border-transparent',
            )}
            style={{ background: `radial-gradient(circle, #0D0C0A 0 16%, ${c} 17%)` }}
          />
        ))}
      </span>
    </div>
  );
}

/* ----------------------------------------------------------- Mobile menu */

export function MobileMenu() {
  const { t, i18n } = useTranslation();
  const open = useUI((s) => s.menuOpen);
  const setOpen = useUI((s) => s.setMenuOpen);
  const setSearchOpen = useUI((s) => s.setSearchOpen);
  const close = useCallback(() => setOpen(false), [setOpen]);
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useFocusTrap(ref, open, close);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label={t('nav.openMenu')}
          className="fixed inset-0 z-[72] flex flex-col overflow-y-auto bg-night"
          initial={reduced ? { opacity: 0 } : { clipPath: 'circle(0% at 100% 0%)' }}
          animate={reduced ? { opacity: 1 } : { clipPath: 'circle(150% at 100% 0%)' }}
          exit={reduced ? { opacity: 0 } : { clipPath: 'circle(0% at 100% 0%)' }}
          transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <div className="flex items-center justify-between border-b border-hair-12 px-5 py-3.5 md:px-16 md:py-[18px]">
            <Link to="/" onClick={close} className="flex items-center gap-2.5 text-cream no-underline">
              <img src="/logo.svg" alt="" width={40} height={40} className="h-10 w-10" />
              <span className="display text-[20px] font-extrabold tracking-e08">Lost Art Store</span>
            </Link>
            <div className="flex gap-2">
              <button
                type="button"
                className="icon-btn"
                aria-label={t('nav.search')}
                onClick={() => {
                  close();
                  setSearchOpen(true);
                }}
              >
                <SearchIcon />
              </button>
              <button type="button" className="icon-btn" onClick={close} aria-label={t('nav.closeMenu')} data-autofocus>
                <CloseIcon />
              </button>
            </div>
          </div>
          <nav aria-label={t('nav.formats')} className="flex flex-col px-5 py-6 md:px-16">
            {categories.map((c, i) => (
              <motion.div
                key={c.slug}
                initial={reduced ? false : { opacity: 0, y: 24, rotateX: -50 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ delay: 0.12 + i * 0.035, duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
                style={{ transformOrigin: '50% 100%' }}
              >
                <Link
                  to={`/shop/${c.slug}`}
                  onClick={close}
                  className="flex items-center gap-3.5 border-b border-hair-14 py-2.5 no-underline"
                >
                  <span className="w-6 text-[11px] text-ash">{c.no}</span>
                  <span className="display flex-1 text-[36px] font-black leading-none">
                    {tx(c.name, i18n.language)}
                  </span>
                  <ArrowIcon size={18} />
                </Link>
              </motion.div>
            ))}
          </nav>
          <div className="mt-auto flex flex-col gap-5 border-t border-hair-12 px-5 py-6 text-[13px] uppercase tracking-e12 md:px-16">
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <Link to="/shop" onClick={close} className="no-underline">
                {t('nav.shop')}
              </Link>
              <Link to="/shipping" onClick={close} className="no-underline">
                {t('nav.shipping')}
              </Link>
              <Link to="/condition-pricing" onClick={close} className="no-underline">
                {t('nav.conditionPricing')}
              </Link>
              <a href={shop.instagram.url} className="no-underline" target="_blank" rel="noreferrer">
                Instagram
              </a>
            </div>
            <div className="flex items-center gap-3">
              <SoundToggle />
              <LangSwitch className="h-11 cursor-pointer rounded-[22px] border border-hair-20 bg-transparent px-3.5 text-[12px] tracking-e12 text-cream" />
            </div>
            <SettingsControls compact />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------------------------------------------------------------- Search */

export function SearchOverlay() {
  const { t, i18n } = useTranslation();
  const open = useUI((s) => s.searchOpen);
  const setOpen = useUI((s) => s.setSearchOpen);
  const close = useCallback(() => setOpen(false), [setOpen]);
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, open, close);
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const { products } = useCatalog();
  const results = useMemo(
    () => (q.trim() ? products.filter((p) => matchesQuery(p, q)).slice(0, 6) : []),
    [products, q],
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    close();
    navigate(`/shop${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <Backdrop onClick={close} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={t('search.label')}
            className="fixed inset-x-0 top-0 z-[71] border-b border-hair-14 bg-night"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <form onSubmit={submit} className="mx-auto flex max-w-page items-center gap-4 px-5 py-5 md:px-16 md:py-7">
              <SearchIcon size={22} className="flex-none text-stone" />
              <label htmlFor="site-search" className="sr-only">
                {t('search.label')}
              </label>
              <input
                id="site-search"
                data-autofocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t('search.placeholder')}
                autoComplete="off"
                className="display min-w-0 flex-1 border-0 bg-transparent text-[32px] font-black text-cream placeholder:text-ash focus:outline-none md:text-[56px]"
              />
              <button type="button" className="icon-btn flex-none" onClick={close} aria-label={t('common.close')}>
                <CloseIcon />
              </button>
            </form>
            {q.trim() && (
              <div className="mx-auto max-w-page px-5 pb-6 md:px-16">
                {results.length === 0 ? (
                  <p className="m-0 text-[13px] text-stone">{t('search.none')}</p>
                ) : (
                  <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
                    {results.map((p) => (
                      <li key={p.slug}>
                        <Link
                          to={`/product/${p.slug}`}
                          onClick={close}
                          className="flex items-center gap-3 border border-hair-12 p-2 no-underline hover:border-hair-30"
                        >
                          <span className="w-14 flex-none">
                            <Cover product={p} image={cardImage(p)} alt="" sizes={SIZES.mini} />
                          </span>
                          <span className="flex min-w-0 flex-col">
                            <span className="display truncate text-[20px] font-extrabold leading-none">{p.title}</span>
                            <span className="truncate text-[12px] text-sand">
                              {p.artist} · {formatLabel(p, i18n.language)} · {price(p.price)}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <button
                  type="submit"
                  onClick={submit}
                  className="mt-4 inline-flex cursor-pointer items-center gap-2 border-0 border-b border-current bg-transparent px-0 pb-1.5 text-[12px] uppercase tracking-e16 text-cream hover:text-pink"
                >
                  {t('search.seeAll')} <ArrowIcon size={14} />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* --------------------------------------------------------------- Notify */

export function NotifyDialog() {
  const { t } = useTranslation();
  const slug = useUI((s) => s.notifySlug);
  const openNotify = useUI((s) => s.openNotify);
  const close = useCallback(() => openNotify(null), [openNotify]);
  const product = useProduct(slug ?? undefined);
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, Boolean(slug), close);
  const add = useNotify((s) => s.add);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError(t('notify.invalid'));
      return;
    }
    if (!product) return;
    add(product.slug, email.trim());
    useUI.getState().toast(t('notify.done', { title: product.title }), 'pink');
    setEmail('');
    setError('');
    close();
  };

  return (
    <AnimatePresence>
      {slug && product && (
        <>
          <Backdrop onClick={close} />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby="notify-title"
            className="fixed left-1/2 top-1/2 z-[71] w-[min(92vw,480px)] border border-hair-14 bg-night p-6 md:p-8"
            initial={{ opacity: 0, x: '-50%', y: '-44%' }}
            animate={{ opacity: 1, x: '-50%', y: '-50%' }}
            exit={{ opacity: 0, x: '-50%', y: '-44%' }}
            transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <h2 id="notify-title" className="display m-0 text-[40px] font-black leading-[.9]">
                {t('notify.title')}
              </h2>
              <button type="button" className="icon-btn flex-none" onClick={close} aria-label={t('common.close')}>
                <CloseIcon />
              </button>
            </div>
            <p className="mb-5 mt-0 text-[14px] leading-relaxed text-sand">
              {t('notify.body', { title: product.title })}
            </p>
            <form onSubmit={submit} noValidate className="flex flex-col gap-3">
              <Field label={t('notify.email')} error={error}>
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-autofocus
                  aria-invalid={Boolean(error)}
                  className="input"
                />
              </Field>
              <button
                type="submit"
                className="btn-pink display mt-2 flex h-14 cursor-pointer items-center justify-center rounded-[28px] border-0 text-[22px] font-black tracking-e06"
              >
                {t('notify.submit')}
              </button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function Field({
  label,
  error,
  children,
  hint,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[11px] uppercase tracking-e14 text-stone">{label}</span>
      {children}
      {hint && <span className="text-[11px] text-ash">{hint}</span>}
      {error && (
        <span role="alert" className="text-[12px] text-pink">
          {error}
        </span>
      )}
    </label>
  );
}

/* --------------------------------------------------------------- Toasts */

export function Toasts() {
  const toasts = useUI((s) => s.toasts);
  const dismiss = useUI((s) => s.dismissToast);
  return (
    <div
      className="pointer-events-none fixed bottom-24 left-1/2 z-[80] flex w-[min(92vw,420px)] -translate-x-1/2 flex-col items-center gap-2"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.button
            type="button"
            key={t.id}
            layout
            initial={{ opacity: 0, y: 24, rotate: -2 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, y: 12 }}
            onClick={() => dismiss(t.id)}
            className={cn(
              'pointer-events-auto flex w-full cursor-pointer items-center gap-3 rounded-[26px] border px-4 py-3 text-left text-[12px] leading-snug tracking-wide shadow-[0_20px_50px_rgba(0,0,0,.6)]',
              t.tone === 'pink' ? 'border-transparent bg-pink text-night' : 'border-hair-20 bg-night text-cream',
            )}
          >
            <span className="tick-dot !h-4 !w-4" aria-hidden="true" />
            {t.text}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}
