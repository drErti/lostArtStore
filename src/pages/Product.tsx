import { useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { PhotoView, Product as ProductT } from '../data/products';
import { categoryBySlug } from '../data/categories';
import { selectRelated, useCatalog, useProduct } from '../lib/catalog';
import { tx } from '../lib/i18nText';
import { conditionLabel, conditionText, coverAlt, formatLabel, price, productNote, roleLabels } from '../lib/format';
import { getImage, mainImage, extraImages, type ImageEntry } from '../lib/images';
import { absoluteUrl, useSeo } from '../lib/seo';
import { cn } from '../lib/motion';
import { useAddToCart } from '../lib/useAddToCart';
import { useCart } from '../store/cart';
import { useUI } from '../store/ui';
import { shop } from '../config/shop';
import { Cover, SIZES } from '../components/Cover';
import { CrateCard } from '../components/CrateCard';
import { SoldStamp } from '../components/SoldStamp';
import { Lightbox, type LightboxSlide } from '../components/Lightbox';
import { ArrowIcon, InstagramIcon } from '../components/Icons';
import { Sheen, Cassette } from '../components/discs/Discs';
import { FooterCompact } from '../components/layout/Footer';
import NotFound from './NotFound';

type Lbl = CSSProperties & { '--lbl'?: string };

const defaultViews = (p: ProductT): PhotoView[] =>
  p.views ?? (p.condition === 'sealed' ? ['back', 'spine', 'seal'] : ['back', 'spine', 'label']);

export default function Product() {
  const { slug } = useParams();
  const product = useProduct(slug);
  if (!product) return <NotFound />;
  return <ProductView key={product.slug} product={product} />;
}

function ProductView({ product }: { product: ProductT }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { products } = useCatalog();
  const category = categoryBySlug(product.category);
  const categoryName = category ? tx(category.name, lang) : '';
  const sold = product.stock === 'sold';
  const reduced = useReducedMotion();
  const sleeveRef = useRef<HTMLButtonElement>(null);
  const addToCart = useAddToCart();
  const inCart = useCart((s) => s.lines.some((l) => l.slug === product.slug));
  const openNotify = useUI((s) => s.openNotify);
  const setCartOpen = useUI((s) => s.setCartOpen);
  const [lightbox, setLightbox] = useState<number | null>(null);

  const fmt = formatLabel(product, lang);
  const cond = conditionText(product, lang);
  const main = mainImage(product);
  const views = defaultViews(product);
  const isRecord = ['vinyl', 'cds', 'cassettes'].includes(product.category);
  const kind = product.coverKind === 'poster' ? 'poster' : 'square';

  const slides: LightboxSlide[] = useMemo(() => {
    const viewWord = (v: string) => t(`product.views.${v}` as 'product.views.front');
    const list: LightboxSlide[] = [
      { key: 'main', label: viewWord('front'), alt: coverAlt(product, lang, t('common.front')), image: main },
      ...views.map((v) => ({
        key: v,
        label: viewWord(v),
        alt: coverAlt(product, lang, viewWord(v).toLowerCase()),
        image: getImage(product.slug, v),
      })),
      ...extraImages(product).map((img, i) => ({
        key: String(img.view),
        label: `${viewWord('detail')} ${i + 1}`,
        alt: coverAlt(product, lang, `${viewWord('detail').toLowerCase()} ${i + 1}`),
        image: img,
      })),
    ];
    return list;
  }, [product, views, main, lang, t]);

  // Title: “Love” / outlined “Deluxe” — the last word is outlined when there are two or more.
  const words = product.title.split(' ');
  const head = words.length > 1 ? words.slice(0, -1).join(' ') : product.title;
  const tail = words.length > 1 ? words[words.length - 1] : null;
  const long = product.title.length > 16;

  const pagePath = `/product/${product.slug}`;
  const ogImage = main ? `${main.square.base}-1200.jpg` : '/og.jpg';
  useSeo({
    title: `${product.artist} — ${product.title} · ${fmt} — Lost Art Store`,
    description: t('seo.productDescription', {
      artist: product.artist,
      title: product.title,
      format: fmt,
      condition: cond.toLowerCase(),
      price: price(product.price),
    }),
    path: pagePath,
    image: ogImage,
    type: 'product',
    jsonLd: productJsonLd(product, fmt, main, ogImage),
  });

  const related = selectRelated(products, product, 4);
  const role =
    roleLabels[
      product.creatorRole ?? (product.category === 'films' || product.category === 'criterion' ? 'director' : 'artist')
    ];
  const specRows: { label: string; value: string }[] = product.specs?.length
    ? [
        { label: t('product.format'), value: fmt },
        ...product.specs.map((s) => ({ label: tx(s.label, lang), value: tx(s.value, lang) })),
        { label: t('product.shipping'), value: t('product.shippingValue') },
      ]
    : [
        { label: tx(role, lang), value: product.artist },
        { label: t('product.format'), value: fmt },
        { label: t('product.condition'), value: cond },
        { label: t('product.shipping'), value: t('product.shippingValue') },
      ];

  return (
    <>
      <main id="main" className="relative">
        <nav
          aria-label={t('product.breadcrumb')}
          className="mx-auto flex max-w-page flex-wrap gap-2.5 px-5 py-5 text-[11px] uppercase tracking-e14 text-ash md:px-16 md:py-7 md:text-[12px]"
        >
          <Link to="/shop" className="text-stone hover:text-pink">
            {t('nav.shop')}
          </Link>
          <span aria-hidden="true">/</span>
          {category && (
            <>
              <Link to={`/shop/${category.slug}`} className="text-stone hover:text-pink">
                {categoryName}
              </Link>
              <span aria-hidden="true">/</span>
            </>
          )}
          <span className="text-cream" aria-current="page">
            {product.artist} — {product.title}
          </span>
        </nav>

        <section className="relative" aria-labelledby="product-title">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[-12%] top-[-6%] aspect-square w-[64%] rounded-full"
            style={{ background: 'radial-gradient(circle, rgb(var(--pink-rgb) / .16), rgb(var(--pink-rgb) / 0) 62%)' }}
          />
          <div className="relative mx-auto grid max-w-page grid-cols-1 items-start gap-10 px-5 pb-16 pt-2 md:grid-cols-[repeat(auto-fit,minmax(min(560px,100%),1fr))] md:gap-[72px] md:px-16 md:pb-24">
            {/* ---- gallery ---- */}
            <div className="flex flex-col gap-4">
              <div className={cn('relative', product.disc === 'none' ? 'pr-[8%]' : 'pr-[26%]', sold && 'sleeve-sold')}>
                <BigDisc product={product} />
                <motion.button
                  type="button"
                  ref={sleeveRef}
                  onClick={() => setLightbox(0)}
                  aria-label={t('product.openImage', { view: t('product.views.front') })}
                  className="relative block w-full cursor-zoom-in border-0 bg-transparent p-0 shadow-[0_40px_100px_rgba(0,0,0,.75)]"
                  data-cursor="dig"
                  initial={reduced ? false : { opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
                >
                  <Cover
                    product={product}
                    image={main}
                    kind={kind}
                    alt={coverAlt(product, lang, t('common.front'))}
                    sizes={SIZES.product}
                    priority
                    placeholderLabel={`${t('product.views.front')} · ${fmt}`}
                    ringWear={product.condition === 'good' || product.condition === 'fair'}
                  />
                </motion.button>
                {sold && <SoldStamp size="product" />}
              </div>
              <div className="grid w-[74%] grid-cols-3 gap-3">
                {views.map((v, i) => (
                  <Thumb
                    key={v}
                    product={product}
                    image={getImage(product.slug, v)}
                    label={t(`product.views.${v}` as 'product.views.front')}
                    onOpen={() => setLightbox(i + 1)}
                  />
                ))}
              </div>
            </div>

            {/* ---- details ---- */}
            <div className="flex flex-col gap-6 md:gap-7">
              <div className="flex flex-col gap-2.5">
                <p className="m-0 text-[12px] uppercase tracking-e20 text-pink md:text-[13px]">
                  {fmt} · {cond}
                </p>
                <p className="mb-0 mt-2 text-[13px] uppercase tracking-e24 text-sand md:text-[15px]">
                  {product.artist}
                </p>
                <h1
                  id="product-title"
                  className={cn(
                    'display m-0 flex flex-col font-black leading-[.86]',
                    long ? 'text-[clamp(52px,6.4vw,96px)]' : 'text-[clamp(64px,9.7vw,140px)]',
                  )}
                >
                  <span>{head}</span>
                  {tail && <span className="outline-word">{tail}</span>}
                </h1>
                <p className="mb-0 mt-1.5 origin-left -rotate-3 font-hand text-[28px] leading-[1.1] text-pink md:text-[34px]">
                  {productNote(product, lang)}
                </p>
              </div>

              {product.description && (
                <p className="m-0 max-w-[560px] text-[14px] leading-[1.6] text-sand [text-wrap:pretty] md:text-[15px]">
                  {tx(product.description, lang)}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
                <span
                  className={cn(
                    'display text-[72px] font-black leading-[.9] md:text-[88px]',
                    sold ? 'text-ash' : 'text-cream',
                  )}
                >
                  {price(product.price)}
                </span>
                {sold ? (
                  <span className="flex items-center gap-2.5 text-[12px] uppercase tracking-e14 text-sand md:text-[13px]">
                    <span className="h-2.5 w-2.5 rounded-full bg-pink" aria-hidden="true" />
                    {t('product.sold')}
                  </span>
                ) : (
                  <span className="flex items-center gap-2.5 text-[12px] uppercase tracking-e14 md:text-[13px]">
                    <span className="h-2.5 w-2.5 rounded-full bg-green" aria-hidden="true" />
                    {t('product.inStock')}
                  </span>
                )}
              </div>

              <div className="flex max-w-[560px] flex-col gap-3">
                {sold ? (
                  <button
                    type="button"
                    onClick={() => openNotify(product.slug)}
                    className="btn-pink display flex h-16 w-full cursor-pointer items-center justify-center gap-3 rounded-[32px] border-0 text-[21px] font-black tracking-e06 md:text-[24px]"
                  >
                    {t('product.notifyAnother')}
                  </button>
                ) : inCart ? (
                  <button
                    type="button"
                    onClick={() => setCartOpen(true)}
                    className="btn-pink display flex h-16 w-full cursor-pointer items-center justify-center gap-3 rounded-[32px] border-0 text-[21px] font-black tracking-e06 md:text-[24px]"
                  >
                    {t('product.inCart')}
                    <ArrowIcon size={20} strokeWidth={2.4} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => addToCart(product, sleeveRef.current)}
                    className="btn-pink display flex h-16 w-full cursor-pointer items-center justify-center gap-3 rounded-[32px] border-0 text-[21px] font-black tracking-e06 md:text-[24px]"
                  >
                    {t('product.addToCart', { price: price(product.price) })}
                  </button>
                )}
                <a
                  href={shop.instagram.dm}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost flex h-[52px] items-center justify-center gap-2.5 rounded-[26px] border border-hair-30 px-4 text-center text-[11px] uppercase tracking-e14 no-underline md:text-[12px]"
                >
                  <InstagramIcon />
                  {isRecord ? t('product.askInstagram') : t('product.askPiece')}
                </a>
              </div>

              <dl className="m-0 grid max-w-[560px] grid-cols-[120px_1fr] border-t border-hair-14 text-[12px] md:grid-cols-[150px_1fr] md:text-[13px]">
                {specRows.map((r) => (
                  <div key={r.label} className="contents">
                    <dt className="border-b border-hair-14 py-3 pr-3 uppercase tracking-e12 text-ash">{r.label}</dt>
                    <dd className="m-0 border-b border-hair-14 py-3">{r.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="-mt-2 mb-0 max-w-[560px] text-[12px] leading-[1.6] text-ash">{t('product.disclaimer')}</p>
            </div>
          </div>
        </section>

        {related.length > 0 && (
          <section className="border-t border-hair-12 bg-night-2" aria-labelledby="more-title">
            <div className="mx-auto max-w-page px-5 pb-20 pt-14 md:px-16 md:pb-[120px] md:pt-24">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-6 md:mb-12">
                <div className="flex flex-col gap-3.5">
                  <p className="eyebrow">{t('product.moreEyebrow')}</p>
                  <h2
                    id="more-title"
                    className="display m-0 text-[44px] font-black leading-[.9] md:text-[clamp(48px,4.5vw,64px)]"
                  >
                    {t('product.moreTitle')}
                  </h2>
                </div>
                {category && (
                  <Link
                    to={`/shop/${category.slug}`}
                    className="flex items-center gap-2.5 border-b border-current pb-2 text-[12px] uppercase tracking-e16 no-underline md:text-[13px]"
                  >
                    {t('product.allIn', { category: categoryName.toLowerCase() })}
                    <ArrowIcon size={16} />
                  </Link>
                )}
              </div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-[repeat(auto-fit,minmax(min(270px,100%),1fr))] md:gap-x-10 md:gap-y-12">
                {related.map((p) => (
                  <CrateCard key={p.slug} product={p} />
                ))}
              </div>
            </div>
          </section>
        )}
        <span className="sr-only">{conditionLabel(product.condition, lang)}</span>

        <Lightbox
          product={product}
          slides={slides}
          index={lightbox}
          onIndex={setLightbox}
          onClose={() => setLightbox(null)}
        />
      </main>
      <FooterCompact />
    </>
  );
}

/** The big record behind the sleeve (product-desktop.html `.big-disc`, 14s per turn). */
function BigDisc({ product }: { product: ProductT }) {
  if (product.disc === 'none') return null;
  if (product.disc === 'cassette') {
    return (
      <div className="absolute right-0 top-1/2 w-[62%] -translate-y-1/2 rotate-[8deg]" aria-hidden="true">
        <Cassette className="block w-full drop-shadow-[0_30px_60px_rgba(0,0,0,.8)]" />
      </div>
    );
  }
  const cd = product.disc === 'cd' || product.disc === 'case';
  return (
    <div className="big-disc" aria-hidden="true">
      <div className="spinner-14 absolute inset-0">
        {cd ? (
          <div className="disc cd absolute inset-0 rounded-full" />
        ) : (
          <div className="grooves" style={{ '--lbl': product.label ?? '#2B5630' } as Lbl} />
        )}
      </div>
      <Sheen />
    </div>
  );
}

function Thumb({
  product,
  image,
  label,
  onOpen,
}: {
  product: ProductT;
  image: ImageEntry | undefined;
  label: string;
  onOpen: () => void;
}) {
  const { t, i18n } = useTranslation();
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={t('product.openImage', { view: label })}
      className="group relative block aspect-square w-full cursor-zoom-in overflow-hidden border-0 bg-slot p-0 transition-transform duration-300 hover:-translate-y-0.5"
    >
      {image ? (
        <Cover
          product={product}
          image={image}
          alt={coverAlt(product, i18n.language, label.toLowerCase())}
          sizes={SIZES.thumb}
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-e10 text-ash md:text-[11px]">
          {label}
        </span>
      )}
    </button>
  );
}

function productJsonLd(p: ProductT, fmt: string, main: ImageEntry | undefined, ogImage: string) {
  // Only factory-sealed pieces are new; anything opened is sold as used.
  const used = p.condition !== 'sealed';
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${p.artist} — ${p.title}`,
    sku: p.slug,
    category: fmt,
    brand: { '@type': 'Brand', name: p.artist },
    image: [absoluteUrl(main ? `${main.square.base}-1200.jpg` : ogImage)],
    description: p.description?.en ?? `${p.artist} — ${p.title}, ${fmt}.`,
    ...(p.year ? { releaseDate: String(p.year) } : {}),
    offers: {
      '@type': 'Offer',
      url: absoluteUrl(`/product/${p.slug}`),
      price: p.price.toFixed(2),
      priceCurrency: shop.currency,
      itemCondition: used ? 'https://schema.org/UsedCondition' : 'https://schema.org/NewCondition',
      availability: p.stock === 'sold' ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
      seller: { '@type': 'Organization', name: shop.name },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: shop.currency },
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'XK' },
      },
    },
  };
}
