import manifestJson from '../data/image-manifest.json';
import type { Product, PhotoView } from '../data/products';

export type ImageView = PhotoView | 'cover' | `extra-${string}`;

export interface ImageSet {
  /** e.g. /img/sade-love-deluxe/front — files are `${base}-${w}.${ext}` */
  base: string;
  widths: number[];
  width: number;
  height: number;
}

export interface ImageEntry {
  slug: string;
  view: ImageView;
  origin: 'owner' | 'cover-art-archive' | 'itunes' | 'tmdb' | 'discogs' | 'manual';
  /** Untouched source for the lightbox (full resolution). */
  original: string;
  width: number;
  height: number;
  lowRes: boolean;
  color: string;
  placeholder: string;
  square: ImageSet;
  native: ImageSet | null;
}

interface Manifest {
  generatedAt: string | null;
  images: Record<string, ImageEntry>;
}

const manifest = manifestJson as unknown as Manifest;

export const getImage = (slug: string, view: ImageView): ImageEntry | undefined => manifest.images[`${slug}/${view}`];

/**
 * Catalog image for cards. Second-hand pieces show the owner’s own photo first
 * (condition matters); new / sealed pieces show the clean official cover first.
 */
export function cardImage(p: Product): ImageEntry | undefined {
  const used = p.condition === 'good' || p.condition === 'fair';
  return used
    ? (getImage(p.slug, 'front') ?? getImage(p.slug, 'cover'))
    : (getImage(p.slug, 'cover') ?? getImage(p.slug, 'front'));
}

/** Product page main image: the item itself first. */
export const mainImage = (p: Product): ImageEntry | undefined => getImage(p.slug, 'front') ?? getImage(p.slug, 'cover');

export function extraImages(p: Product): ImageEntry[] {
  return Object.values(manifest.images).filter((e) => e.slug === p.slug && String(e.view).startsWith('extra-'));
}

export const FORMATS = ['avif', 'webp', 'jpg'] as const;

export const srcSet = (set: ImageSet, ext: (typeof FORMATS)[number]) =>
  set.widths.map((w) => `${set.base}-${w}.${ext} ${w}w`).join(', ');

export const largest = (set: ImageSet) => `${set.base}-${set.widths[set.widths.length - 1]}.jpg`;
