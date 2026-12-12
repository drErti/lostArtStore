import type { Condition, FormatSlug, Product, CreatorRole } from '../data/products';
import type { L10n } from './i18nText';
import { tx } from './i18nText';

export const price = (value: number): string => `${value}€`;

export const formatLabels: Record<FormatSlug, L10n> = {
  lp: { en: 'Vinyl LP', sq: 'LP vinili' },
  '2lp': { en: 'Vinyl 2LP', sq: '2LP vinili' },
  cd: { en: 'CD', sq: 'CD' },
  cassette: { en: 'Cassette', sq: 'Kasetë' },
  dvd: { en: 'DVD', sq: 'DVD' },
  bluray: { en: 'Blu-ray', sq: 'Blu-ray' },
  'box-set': { en: 'Box set', sq: 'Box set' },
  'kpop-album': { en: 'K-Pop album', sq: 'Album K-Pop' },
  book: { en: 'Book', sq: 'Libër' },
  magazine: { en: 'Magazine', sq: 'Revistë' },
  programme: { en: 'Match programme', sq: 'Program ndeshjeje' },
  turntable: { en: 'Turntable', sq: 'Gramafon' },
  'cd-player': { en: 'CD player', sq: 'CD player' },
  radio: { en: 'Radio', sq: 'Radio' },
};

export const conditionLabels: Record<Condition, L10n> = {
  sealed: { en: 'Sealed', sq: 'Ende e pahapur' },
  'like-new': { en: 'Like new', sq: 'Si e re' },
  good: { en: 'Good', sq: 'E mirë' },
  fair: { en: 'Fair', sq: 'Mesatare' },
};

export const roleLabels: Record<CreatorRole, L10n> = {
  artist: { en: 'Artist', sq: 'Artisti' },
  director: { en: 'Director', sq: 'Regjisori' },
  author: { en: 'Author', sq: 'Autori' },
  brand: { en: 'Brand', sq: 'Marka' },
  publisher: { en: 'Publisher', sq: 'Botuesi' },
};

const defaultNotes: Record<Condition, L10n> = {
  sealed: { en: 'still in the shrink wrap!', sq: 'ende e pahapur!' },
  'like-new': { en: 'barely touched!', sq: 'pothuajse e paprekur!' },
  good: { en: 'played with love', sq: 'e dëgjuar me dashuri' },
  fair: { en: 'priced for its scars', sq: 'çmimi sipas plagëve' },
};

export const formatLabel = (p: Product, lang: string) => tx(formatLabels[p.format], lang);
export const conditionLabel = (c: Condition, lang: string) => tx(conditionLabels[c], lang);
export const conditionText = (p: Product, lang: string) =>
  p.conditionText ? tx(p.conditionText, lang) : conditionLabel(p.condition, lang);
export const productNote = (p: Product, lang: string) => tx(p.note ?? defaultNotes[p.condition], lang);

/**
 * Card eyebrow, following the mockup: “Vinyl LP · Sealed”, “CD · In stock”, “CD” (sold),
 * “Turntable · Full automatic”.
 */
export function cardMeta(p: Product, lang: string, inStockWord: string): string {
  const fmt = formatLabel(p, lang);
  if (p.meta) return `${fmt} · ${tx(p.meta, lang)}`;
  if (p.condition === 'sealed') return `${fmt} · ${conditionLabel('sealed', lang)}`;
  if (p.stock === 'in_stock') return `${fmt} · ${inStockWord}`;
  return fmt;
}

/** Alt text: “Sade - Love Deluxe, vinyl LP, front cover”. */
export function coverAlt(p: Product, lang: string, viewWord: string): string {
  return `${p.artist} - ${p.title}, ${formatLabel(p, lang).toLowerCase()}, ${viewWord}`;
}
