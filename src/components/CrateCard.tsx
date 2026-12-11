import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { Product } from '../data/products';
import { cardImage } from '../lib/images';
import { cardMeta, coverAlt, price } from '../lib/format';
import { cn, useFinePointer, useMotionPrefs } from '../lib/motion';
import { useAddToCart } from '../lib/useAddToCart';
import { useUI } from '../store/ui';
import { useCart } from '../store/cart';
import { Cover, SIZES } from './Cover';
import { SoldStamp } from './SoldStamp';
import { BellIcon, PlusIcon } from './Icons';

type Lbl = CSSProperties & { '--lbl'?: string };

/** The mockup’s `article.crate`: sleeve + disc peeking out, meta, title, artist, price row. */
export function CrateCard({ product, sizes = SIZES.card }: { product: Product; sizes?: string }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const sold = product.stock === 'sold';
  const href = `/product/${product.slug}`;
  const sleeveRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const fine = useFinePointer();
  const { reduced } = useMotionPrefs();
  const addToCart = useAddToCart();
  const openNotify = useUI((s) => s.openNotify);
  const inCart = useCart((s) => s.lines.some((l) => l.slug === product.slug));

  // 3D tilt of the sleeve toward the cursor (max 6°)
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 180, damping: 18 });
  const sry = useSpring(ry, { stiffness: 180, damping: 18 });
  const tilt = fine && !reduced;
  const onMove = (e: MouseEvent) => {
    if (!tilt || !sleeveRef.current) return;
    const r = sleeveRef.current.getBoundingClientRect();
    const px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    const py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    ry.set(px * 6);
    rx.set(-py * 6);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  // Touch devices: the disc peeks out once when the card scrolls into view
  const [peek, setPeek] = useState(false);
  useEffect(() => {
    if (fine || reduced || !cardRef.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setPeek(true);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(cardRef.current);
    return () => io.disconnect();
  }, [fine, reduced]);

  const image = cardImage(product);
  const discClass = product.disc === 'cd' || product.disc === 'case' ? 'disc cd' : 'disc lp';
  const showDisc = product.disc !== 'none' && product.disc !== 'cassette';

  return (
    <article
      ref={cardRef}
      className={cn('crate flex flex-col gap-3 md:gap-[18px]', sold && 'sold', peek && 'peek')}
      data-cursor="dig"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <div className="relative pr-[16%] [perspective:900px] md:pr-[18%]">
        {showDisc && (
          <div className="disc-slot" aria-hidden="true">
            <div className={cn(discClass, 'disc-spin')} style={{ '--lbl': product.label ?? '#2B5630' } as Lbl} />
          </div>
        )}
        {product.disc === 'cassette' && <CassettePeek />}
        <motion.div
          ref={sleeveRef}
          className="relative shadow-sleeve-sm md:shadow-sleeve"
          style={tilt ? { rotateX: srx, rotateY: sry, transformStyle: 'preserve-3d' } : undefined}
        >
          <Link to={href} tabIndex={-1} aria-hidden="true" className="block">
            <Cover
              product={product}
              image={image}
              alt={coverAlt(product, lang, t('common.front'))}
              sizes={sizes}
              ringWear={product.condition === 'good' || product.condition === 'fair'}
            />
          </Link>
        </motion.div>
        {sold && <SoldStamp />}
      </div>

      <div className="flex flex-col gap-1 md:gap-1.5">
        <p className="m-0 text-[10px] uppercase tracking-e12 text-ash md:text-[12px] md:tracking-e14">
          {cardMeta(product, lang, t('common.inStock'))}
        </p>
        <h3 className="display m-0 text-[22px] font-extrabold leading-none md:text-[32px]">
          <Link to={href} className="no-underline">
            {product.title}
          </Link>
        </h3>
        <p className="m-0 text-[12px] text-sand md:text-[14px]">
          {product.subtitle ? (lang.startsWith('en') ? product.subtitle.en : product.subtitle.sq) : product.artist}
        </p>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-hair-12 pt-2 md:pt-3.5">
        <span
          className={cn(
            'display text-[24px] font-extrabold normal-case md:text-[30px]',
            sold && 'text-ash line-through',
          )}
        >
          {price(product.price)}
        </span>
        {sold ? (
          <button
            type="button"
            onClick={() => openNotify(product.slug)}
            aria-label={t('common.notifyAbout', { title: product.title })}
            className="btn-ghost flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-hair-25 bg-transparent text-[12px] uppercase tracking-e12 text-cream md:w-auto md:rounded-[22px] md:px-4"
          >
            <BellIcon className="md:hidden" />
            <span className="hidden md:inline" aria-hidden="true">
              {t('common.notifyMe')}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => addToCart(product, sleeveRef.current)}
            aria-label={t('common.addNamed', { title: product.title })}
            className="btn-pink flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-0 text-[12px] font-bold uppercase tracking-e12 md:w-auto md:rounded-[22px] md:px-[18px]"
          >
            <PlusIcon className="md:hidden" />
            <span className="hidden md:inline" aria-hidden="true">
              {inCart ? t('common.inCart') : t('common.addToCart')}
            </span>
          </button>
        )}
      </div>
    </article>
  );
}

/** Cassettes peek out of their case instead of a disc. */
function CassettePeek() {
  return (
    <div className="disc-slot cassette-slot !aspect-[8/5] !rounded-md" aria-hidden="true">
      <svg viewBox="0 0 80 50" className="disc-spin absolute inset-0 h-full w-full !animate-none">
        <rect x="1" y="1" width="78" height="48" rx="4" fill="#1d1c1a" stroke="#2f2c27" />
        <rect x="7" y="6" width="66" height="30" rx="2" fill="#E9E3D6" />
        <rect x="7" y="6" width="66" height="6" fill="var(--pink)" />
        <rect x="18" y="20" width="44" height="14" rx="7" fill="#0D0C0A" />
        <circle cx="27" cy="27" r="5" fill="#F2EDE3" />
        <circle cx="53" cy="27" r="5" fill="#F2EDE3" />
      </svg>
    </div>
  );
}
