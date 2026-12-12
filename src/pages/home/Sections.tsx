import { useEffect, useRef, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { categories } from '../../data/categories';
import { selectFresh, useCatalog, useProduct } from '../../lib/catalog';
import { tx } from '../../lib/i18nText';
import { conditionText, coverAlt, price, productNote } from '../../lib/format';
import { cardImage, mainImage } from '../../lib/images';
import { useMotionPrefs } from '../../lib/motion';
import { useAddToCart } from '../../lib/useAddToCart';
import { useCart } from '../../store/cart';
import { shop } from '../../config/shop';
import { CrateCard } from '../../components/CrateCard';
import { RowMedia } from '../../components/RowMedia';
import { Cover, SIZES } from '../../components/Cover';
import { TapeCounter } from '../../components/TapeCounter';
import { ArrowIcon, InstagramIcon } from '../../components/Icons';

/* ------------------------------------------------------- 01 - New in */

export function NewIn() {
  const { t } = useTranslation();
  const { products } = useCatalog();
  const fresh = selectFresh(products, 4);
  const lines = t('fresh.titleLines', { returnObjects: true }) as string[];
  return (
    <section
      id="fresh"
      className="mx-auto max-w-page px-5 pb-16 pt-12 md:px-16 md:pb-[120px] md:pt-24"
      aria-labelledby="fresh-title"
    >
      <div className="mb-8 flex flex-col gap-3 md:mb-14 md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-6">
        <div className="flex flex-col gap-3 md:gap-4">
          <p className="eyebrow">{t('fresh.eyebrow')}</p>
          <h2
            id="fresh-title"
            className="display m-0 text-[52px] font-black leading-[1.12] md:text-[clamp(52px,6.7vw,96px)]"
          >
            {lines.map((l, i) => (
              <span key={i} className="block md:inline">
                {l}
                {i < lines.length - 1 && <span className="hidden md:inline"> </span>}
              </span>
            ))}
          </h2>
          <p className="m-0 text-[13px] leading-[1.6] text-stone md:text-[15px]">{t('fresh.body')}</p>
        </div>
        <Link
          to="/shop"
          className="hidden items-center gap-2.5 border-b border-current pb-2 text-[13px] uppercase tracking-e16 no-underline md:flex"
        >
          {t('common.seeEverything')}
          <ArrowIcon size={16} />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-[repeat(auto-fit,minmax(min(270px,100%),1fr))] md:gap-x-10 md:gap-y-12">
        {fresh.map((p) => (
          <CrateCard key={p.slug} product={p} />
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------- 02 - Formats */

export function Formats() {
  const { t, i18n } = useTranslation();
  const { reduced } = useMotionPrefs();
  const navRef = useRef<HTMLElement>(null);
  const titleLines = t('formats.titleLines', { returnObjects: true }) as string[];

  // Rows are pulled out of the crate one after another when the list scrolls into view
  // (CSS transitions on transform/opacity - they run on the compositor, not per frame in JS).
  useEffect(() => {
    const nav = navRef.current;
    if (reduced || !nav || !('IntersectionObserver' in window)) return;
    if (nav.getBoundingClientRect().top < window.innerHeight * 0.88) return; // already on screen
    nav.classList.add('rows-armed');
    let settle = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        nav.classList.add('rows-in');
        settle = window.setTimeout(() => nav.classList.remove('rows-armed', 'rows-in'), 900 + categories.length * 70);
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    io.observe(nav);
    return () => {
      io.disconnect();
      window.clearTimeout(settle);
      nav.classList.remove('rows-armed', 'rows-in');
    };
  }, [reduced]);

  return (
    <section id="crates" className="border-t border-hair-12 bg-night-2" aria-labelledby="formats-title">
      <div className="mx-auto flex max-w-page flex-col px-5 py-14 md:flex-row md:flex-wrap md:gap-x-20 md:gap-y-14 md:px-16 md:py-[120px]">
        <div className="flex flex-col md:flex-[1_1_340px] md:gap-6">
          <p className="eyebrow mb-3 md:mb-0">{t('formats.eyebrow')}</p>
          <h2
            id="formats-title"
            className="display mb-7 mt-0 text-[64px] font-black leading-[1.12] md:mb-0 md:text-[clamp(64px,8.4vw,120px)]"
          >
            {titleLines.map((l, i) => (
              <span key={i} className="block">
                {l}
              </span>
            ))}
          </h2>
          <p className="m-0 hidden max-w-[380px] text-[15px] leading-[1.6] text-stone [text-wrap:pretty] md:block">
            {t('formats.body')}
          </p>
          <p className="mb-0 mt-2 hidden origin-left -rotate-[4deg] font-hand text-[30px] leading-[1.1] text-pink md:block">
            {t('formats.note')}
          </p>
        </div>
        <nav
          ref={navRef}
          aria-label={t('nav.formats')}
          className="flex min-w-0 flex-col border-t border-hair-14 md:flex-[999_1_620px]"
        >
          {categories.map((c, i) => (
            <Link
              key={c.slug}
              to={`/shop/${c.slug}`}
              style={{ '--d': `${i * 70}ms` } as CSSProperties}
              className="row-link crate-row relative flex items-center gap-3.5 overflow-hidden border-b border-hair-14 py-3 no-underline md:gap-6 md:py-3.5"
            >
              <span className="w-6 text-[11px] text-ash md:w-10 md:text-[13px]">{c.no}</span>
              <span className="display relative flex-1 text-[36px] font-black leading-none md:text-[64px]">
                {tx(c.name, i18n.language)}
                <span className="hidden md:inline">
                  <RowMedia cat={c} />
                </span>
              </span>
              <span className="hidden text-[13px] text-stone md:inline">{tx(c.sub, i18n.language)}</span>
              <ArrowIcon size={22} className="row-arrow hidden md:block" />
              <ArrowIcon size={18} className="md:hidden" />
            </Link>
          ))}
        </nav>
      </div>
    </section>
  );
}

/* --------------------------------------------------- 03 - Hi-fi corner */

export function HiFi() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const product = useProduct('kenwood-p-78');
  const addToCart = useAddToCart();
  const imgRef = useRef<HTMLAnchorElement>(null);
  const inCart = useCart((s) => s.lines.some((l) => l.slug === 'kenwood-p-78'));
  if (!product) return null;
  const sold = product.stock === 'sold';
  const image = mainImage(product) ?? cardImage(product);
  const href = `/product/${product.slug}`;

  return (
    <section className="relative overflow-hidden border-t border-hair-12" aria-labelledby="hifi-title">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[-340px] hidden h-[900px] w-[1100px] -translate-x-1/2 md:block"
        style={{ background: 'radial-gradient(ellipse at center, rgba(242,237,227,.10), rgba(242,237,227,0) 60%)' }}
      />
      <div className="relative mx-auto flex max-w-page flex-col gap-3.5 px-5 py-14 md:grid md:grid-cols-[repeat(auto-fit,minmax(min(520px,100%),1fr))] md:items-center md:gap-16 md:px-16 md:py-[120px]">
        <Link
          to={href}
          ref={imgRef}
          tabIndex={-1}
          aria-hidden="true"
          className="mb-2.5 block shadow-[0_24px_60px_rgba(0,0,0,.7)] md:mb-0 md:shadow-deep"
          data-cursor="dig"
        >
          <Cover
            product={product}
            image={image}
            kind="photo"
            alt={coverAlt(product, lang, t('common.front'))}
            sizes={SIZES.hifi}
            placeholderLabel={`${product.title} - ${t('product.views.front')}`}
          />
        </Link>
        <div className="flex flex-col gap-3.5 md:gap-5">
          <p className="eyebrow">{t('hifi.eyebrow')}</p>
          <h2
            id="hifi-title"
            className="display m-0 text-[56px] font-black leading-[1.12] md:text-[clamp(56px,6.7vw,96px)]"
          >
            <Link to={href} className="no-underline">
              {product.title}
            </Link>
          </h2>
          <p className="m-0 font-hand text-[26px] leading-[1.1] text-pink md:-mt-1 md:text-[34px]">
            {productNote(product, lang)}
          </p>
          <p className="m-0 text-[14px] leading-[1.6] text-sand md:hidden">{t('hifi.mobileBody')}</p>
          <p className="m-0 hidden max-w-[540px] text-[15px] leading-[1.6] text-sand [text-wrap:pretty] md:block">
            {tx(product.description, lang)}
          </p>
          <dl className="mb-0 mt-1 hidden grid-cols-[140px_1fr] border-t border-hair-14 text-[13px] md:grid">
            {(product.specs ?? []).map((s) => (
              <SpecRow key={s.label.en} label={tx(s.label, lang)} value={tx(s.value, lang)} />
            ))}
          </dl>
          <div className="mt-1.5 flex items-center justify-between gap-4 md:mt-3 md:flex-wrap md:justify-start md:gap-7">
            <span
              className={`display text-[56px] font-black leading-none md:text-[72px] ${sold ? 'text-ash line-through' : ''}`}
            >
              {price(product.price)}
            </span>
            {!sold && (
              <button
                type="button"
                onClick={() => addToCart(product, imgRef.current)}
                className="btn-pink display h-[52px] cursor-pointer rounded-[26px] border-0 px-6 text-[19px] font-black tracking-e06 md:h-[60px] md:rounded-[30px] md:px-8 md:text-[22px]"
              >
                {inCart ? t('common.inCart') : t('common.addToCart')}
              </button>
            )}
          </div>
          <span className="sr-only">{conditionText(product, lang)}</span>
        </div>
      </div>
    </section>
  );
}

export function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="border-b border-hair-14 py-3 uppercase tracking-e12 text-ash">{label}</dt>
      <dd className="m-0 border-b border-hair-14 py-3">{value}</dd>
    </>
  );
}

/* ------------------------------------------- 04 - Shipping & the crew */

export function Stats() {
  const { t, i18n } = useTranslation();
  const followers = new Intl.NumberFormat(i18n.language.startsWith('en') ? 'en-US' : 'sq-AL').format(
    shop.instagram.followers,
  );
  const num = 'display text-[96px] font-black leading-[.85] md:text-[160px]';
  const cap = 'text-[13px] text-sand md:text-[14px] md:leading-[1.5]';
  const col = 'flex flex-col gap-2 border-l border-hair-18 pl-5 md:gap-3.5 md:pl-7';
  return (
    <section className="border-t border-hair-12 bg-night-2" aria-labelledby="stats-title">
      <div className="mx-auto flex max-w-page flex-col gap-7 px-5 py-12 md:block md:px-16 md:py-[100px]">
        <p id="stats-title" className="eyebrow md:mb-12">
          {t('stats.eyebrow')}
        </p>
        <div className="flex flex-col gap-7 md:grid md:grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] md:gap-10">
          <div className={col}>
            <TapeCounter value={`${shop.shipping.XK.price}€`} className={num} />
            <span className={cap}>{t('stats.kosovo')}</span>
          </div>
          <div className={col}>
            <TapeCounter value={`+${shop.shipping.AL.price}€`} className={num} />
            <span className={cap}>{t('stats.region')}</span>
          </div>
          <div className={col}>
            <TapeCounter value={followers} className={`${num} text-pink`} />
            <div className="flex flex-col items-start gap-2 md:flex-row md:flex-wrap md:items-center md:gap-4">
              <span className={cap}>{t('stats.followers')}</span>
              <a
                href={shop.instagram.url}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost mt-2 inline-flex h-11 items-center gap-2.5 rounded-[22px] border border-hair-30 px-[18px] text-[12px] uppercase tracking-e12 no-underline md:mt-0"
              >
                <InstagramIcon />@{shop.instagram.handle}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
