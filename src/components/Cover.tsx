import { useState, type CSSProperties } from 'react';
import type { Product } from '../data/products';
import { FORMATS, srcSet, largest, type ImageEntry } from '../lib/images';
import { cn } from '../lib/motion';

/** Layout → sizes attribute, so retina screens get 2× images without over-fetching. */
export const SIZES = {
  card: '(min-width: 1440px) 300px, (min-width: 641px) calc((100vw - 248px) / 4 * 0.82), 42vw',
  cardWide: '(min-width: 641px) 340px, 42vw',
  product: '(min-width: 1440px) 480px, (min-width: 1200px) 34vw, (min-width: 641px) 60vw, 74vw',
  hifi: '(min-width: 1200px) 640px, 92vw',
  thumb: '(min-width: 641px) 160px, 25vw',
  lightbox: '100vw',
  mini: '72px',
} as const;

interface CoverProps {
  product: Product;
  image: ImageEntry | undefined;
  alt: string;
  sizes: string;
  /** square (1:1) for albums; poster (2:3) for films; photo (4:3) for the hi-fi corner */
  kind?: 'square' | 'poster' | 'photo';
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Placeholder text when there is no image yet (mockup: “Love Deluxe — LP photo”). */
  placeholderLabel?: string;
  ringWear?: boolean;
}

const ratio = { square: '1 / 1', poster: '2 / 3', photo: '4 / 3' } as const;

export function Cover({
  product,
  image,
  alt,
  sizes,
  kind = 'square',
  priority,
  className,
  style,
  placeholderLabel,
  ringWear,
}: CoverProps) {
  const [loaded, setLoaded] = useState(false);
  if (!image)
    return (
      <CoverPlaceholder product={product} kind={kind} label={placeholderLabel} className={className} style={style} />
    );

  const set = kind === 'square' || !image.native ? image.square : image.native;
  const aspect = kind === 'square' || !image.native ? ratio[kind] : `${set.width} / ${set.height}`;
  return (
    <div
      className={cn('sleeve-img relative w-full overflow-hidden', className)}
      style={{
        aspectRatio: aspect,
        backgroundColor: image.color,
        backgroundImage: `url(${image.placeholder})`,
        backgroundSize: 'cover',
        ...style,
      }}
    >
      <picture>
        {FORMATS.slice(0, 2).map((ext) => (
          <source key={ext} type={`image/${ext}`} srcSet={srcSet(set, ext)} sizes={sizes} />
        ))}
        <img
          src={largest(set)}
          srcSet={srcSet(set, 'jpg')}
          sizes={sizes}
          width={set.width}
          height={set.height}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          {...{ fetchpriority: priority ? 'high' : 'auto' }}
          onLoad={() => setLoaded(true)}
          ref={(el) => {
            if (el?.complete && el.naturalWidth > 0 && !loaded) setLoaded(true);
          }}
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300"
          style={{ opacity: loaded ? 1 : 0 }}
          draggable={false}
        />
      </picture>
      {/* sleeve: 1px highlight on the top edge */}
      <span
        className="pointer-events-none absolute inset-0 shadow-[inset_0_1px_0_rgba(255,255,255,.14)]"
        aria-hidden="true"
      />
      {ringWear && (
        <span
          className="pointer-events-none absolute inset-0 mix-blend-screen"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, transparent 0 38%, rgba(255,255,255,.05) 39% 41%, transparent 42% 100%)',
          }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

/** Designed fallback: dark sleeve, title in Big Shoulders, a record peeking through a die-cut. */
export function CoverPlaceholder({
  product,
  kind = 'square',
  label,
  className,
  style,
}: {
  product: Product;
  kind?: 'square' | 'poster' | 'photo';
  label?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      role="img"
      aria-label={`${product.artist} — ${product.title}`}
      className={cn('sleeve-img relative w-full overflow-hidden bg-slot', className)}
      style={{ aspectRatio: ratio[kind], ...style }}
    >
      <span
        aria-hidden="true"
        className="absolute -right-[22%] top-1/2 aspect-square w-[70%] -translate-y-1/2 rounded-full opacity-60"
        style={{
          background:
            'radial-gradient(circle, #1E1B17 0 4%, rgba(242,237,227,.06) 4% 30%, #0b0b0a 30% 32%, transparent 32%), repeating-radial-gradient(circle, #171615 0 2px, #0f0e0c 2px 3px)',
        }}
      />
      <span
        className="pointer-events-none absolute inset-0 shadow-[inset_0_1px_0_rgba(255,255,255,.08)]"
        aria-hidden="true"
      />
      <span className="absolute inset-0 flex flex-col justify-start gap-1 p-[9%] text-left" aria-hidden="true">
        <span className="font-mono text-[10px] uppercase tracking-e10 text-ash md:text-[11px]">
          {label ?? product.artist}
        </span>
        <span className="display line-clamp-3 text-[clamp(18px,2.4vw,30px)] font-extrabold leading-[.92] text-[#d9d2c4]">
          {product.title}
        </span>
      </span>
    </div>
  );
}
