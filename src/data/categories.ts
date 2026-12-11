import type { L10n } from '../lib/i18nText';

export type CategorySlug =
  'vinyl' | 'cds' | 'cassettes' | 'films' | 'tv-series' | 'criterion' | 'kpop' | 'books' | 'electronics';

/** Which piece of physical media slides out of the row on hover. */
export type MediaKind = 'lp' | 'cd' | 'cassette' | 'case' | 'book' | 'deck';

export interface Category {
  slug: CategorySlug;
  no: string;
  name: L10n;
  sub: L10n;
  /** Short label used in the header nav. */
  nav?: L10n;
  media: MediaKind;
  /** LP label colour for the row record. */
  label?: string;
}

export const categories: Category[] = [
  {
    slug: 'vinyl',
    no: '01',
    name: { en: 'Vinyl', sq: 'Vinil' },
    sub: { en: 'Sealed & second-hand LPs', sq: 'LP të reja & të përdorura' },
    nav: { en: 'Vinyl', sq: 'Vinil' },
    media: 'lp',
    label: 'var(--pink)',
  },
  {
    slug: 'cds',
    no: '02',
    name: { en: 'CDs', sq: 'CD' },
    sub: { en: 'Albums & deluxe editions', sq: 'Albume & botime deluxe' },
    nav: { en: 'CDs', sq: 'CD' },
    media: 'cd',
  },
  {
    slug: 'cassettes',
    no: '03',
    name: { en: 'Cassette tapes', sq: 'Kaseta' },
    sub: { en: 'Tapes', sq: 'Kaseta audio' },
    nav: { en: 'Tapes', sq: 'Kaseta' },
    media: 'cassette',
  },
  {
    slug: 'films',
    no: '04',
    name: { en: 'Films', sq: 'Filma' },
    sub: { en: 'DVD & Blu-ray', sq: 'DVD & Blu-ray' },
    nav: { en: 'Film & TV', sq: 'Film & TV' },
    media: 'case',
  },
  {
    slug: 'tv-series',
    no: '05',
    name: { en: 'TV series', sq: 'Seriale' },
    sub: { en: 'Box sets', sq: 'Koleksione box set' },
    media: 'case',
  },
  {
    slug: 'criterion',
    no: '06',
    name: { en: 'Criterion', sq: 'Criterion' },
    sub: { en: 'The Criterion Collection', sq: 'The Criterion Collection' },
    nav: { en: 'Criterion', sq: 'Criterion' },
    media: 'case',
  },
  {
    slug: 'kpop',
    no: '07',
    name: { en: 'K-Pop', sq: 'K-Pop' },
    sub: { en: 'Albums', sq: 'Albume' },
    nav: { en: 'K-Pop', sq: 'K-Pop' },
    media: 'cd',
  },
  {
    slug: 'books',
    no: '08',
    name: { en: 'Books & mags', sq: 'Libra & revista' },
    sub: { en: 'Incl. match programmes', sq: 'Edhe programe ndeshjesh' },
    media: 'book',
  },
  {
    slug: 'electronics',
    no: '09',
    name: { en: 'Electronics', sq: 'Elektronikë' },
    sub: { en: 'Turntables & CD players', sq: 'Gramafonë & CD player' },
    nav: { en: 'Electronics', sq: 'Elektronikë' },
    media: 'lp',
    label: '#2B5630',
  },
];

export const categoryBySlug = (slug: string | undefined): Category | undefined =>
  categories.find((c) => c.slug === slug);
