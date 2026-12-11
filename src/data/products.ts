import type { CategorySlug } from './categories';
import type { L10n } from '../lib/i18nText';

export type Condition = 'sealed' | 'like-new' | 'good' | 'fair';
export type StockStatus = 'in_stock' | 'sold';
export type FormatSlug =
  | 'lp'
  | '2lp'
  | 'cd'
  | 'cassette'
  | 'dvd'
  | 'bluray'
  | 'box-set'
  | 'kpop-album'
  | 'book'
  | 'magazine'
  | 'programme'
  | 'turntable'
  | 'cd-player';
export type DiscKind = 'lp' | 'cd' | 'cassette' | 'case' | 'none';
export type CreatorRole = 'artist' | 'director' | 'author' | 'brand' | 'publisher';
/** Owner photos live in /public/products/<slug>/<view>.jpg */
export type PhotoView = 'front' | 'back' | 'spine' | 'seal' | 'label' | 'detail';

export interface Spec {
  label: L10n;
  value: L10n;
}

export interface Product {
  slug: string;
  title: string;
  /** Artist, director, author or brand. */
  artist: string;
  creatorRole?: CreatorRole;
  category: CategorySlug;
  format: FormatSlug;
  condition: Condition;
  /** Long condition text for the product page, e.g. “Brand new, still sealed”. */
  conditionText?: L10n;
  price: number;
  stock: StockStatus;
  disc: DiscKind;
  /** LP centre-label colour. */
  label?: string;
  /** square = album / CD, poster = DVD / Blu-ray / book (2:3). */
  coverKind?: 'square' | 'poster';
  /** Second part of the card eyebrow (“Vinyl LP · <meta>”). */
  meta?: L10n;
  /** Card subtitle instead of the artist (e.g. for electronics). */
  subtitle?: L10n;
  /** Handwritten Mansalva note on the product page. */
  note?: L10n;
  description?: L10n;
  specs?: Spec[];
  year?: number;
  /** Search text that helps the cover script find the right release. */
  coverQuery?: { artist?: string; title?: string; tmdb?: 'movie' | 'tv'; skip?: boolean };
  /** Thumbnail slots under the main image on the product page. */
  views?: PhotoView[];
  /** ISO date, newest first in “Fresh from the crates”. */
  addedAt: string;
  /** Show in “01 — New in” on the home page. */
  fresh?: boolean;
}

/*
 * Items from the mockup keep their real prices. Every invented price is marked PLACEHOLDER.
 * To add a product: copy a block, give it a unique slug, then drop photos into
 * /public/products/<slug>/ (front.jpg, back.jpg, spine.jpg, seal.jpg) and run `npm run covers`.
 */
export const products: Product[] = [
  {
    slug: 'system-of-a-down-hypnotize',
    title: 'Hypnotize',
    artist: 'System of a Down',
    category: 'vinyl',
    format: 'lp',
    condition: 'sealed',
    conditionText: { en: 'Brand new, still sealed', sq: 'E re, ende në celofan' },
    price: 35,
    stock: 'sold',
    disc: 'lp',
    label: '#E0468A',
    year: 2005,
    addedAt: '2026-12-08',
    fresh: true,
  },
  {
    slug: 'sade-love-deluxe',
    title: 'Love Deluxe',
    artist: 'Sade',
    category: 'vinyl',
    format: 'lp',
    condition: 'sealed',
    conditionText: { en: 'Brand new, still sealed', sq: 'E re, ende në celofan' },
    price: 37,
    // The home board shows this sold, the product board shows it available.
    // It is in stock here so the product page matches its board; flip to 'sold' when it goes.
    stock: 'in_stock',
    disc: 'lp',
    label: '#2B5630',
    note: { en: 'still in the shrink wrap!', sq: 'ende në celofan!' },
    year: 1992,
    addedAt: '2026-12-07',
    fresh: true,
  },
  {
    slug: 'nas-stillmatic',
    title: 'Stillmatic',
    artist: 'Nas',
    category: 'cds',
    format: 'cd',
    condition: 'like-new', // PLACEHOLDER — confirm condition
    price: 13,
    stock: 'in_stock',
    disc: 'cd',
    year: 2001,
    addedAt: '2026-12-06',
    fresh: true,
  },
  {
    slug: 'pink-floyd-wish-you-were-here',
    title: 'Wish You Were Here',
    artist: 'Pink Floyd',
    category: 'cds',
    format: 'cd',
    condition: 'good', // PLACEHOLDER — confirm condition
    price: 13,
    stock: 'sold',
    disc: 'cd',
    year: 1975,
    addedAt: '2026-12-05',
    fresh: true,
  },
  {
    slug: 'kenwood-p-78',
    title: 'Kenwood P-78',
    artist: 'Kenwood',
    creatorRole: 'brand',
    category: 'electronics',
    format: 'turntable',
    condition: 'good',
    conditionText: { en: 'Good working order', sq: 'Funksionon mirë' },
    price: 90,
    stock: 'in_stock',
    disc: 'lp',
    label: '#2B5630',
    meta: { en: 'Full automatic', sq: 'Plotësisht automatik' },
    subtitle: { en: 'Good working condition', sq: 'Në gjendje të mirë pune' },
    note: { en: 'full automatic turntable', sq: 'gramafon plotësisht automatik' },
    description: {
      en: 'A classic from Kenwood, one of Japan’s most respected hi-fi brands. Effortless automatic playback in a clean, timeless design. In good working condition, with visible cosmetic wear and scratches on the dust cover, as shown in the photos.',
      sq: 'Një klasik nga Kenwood, një nga markat hi-fi më të çmuara të Japonisë. Luan automatikisht, pa asnjë mundim, në një dizajn të pastër e të përjetshëm. Funksionon mirë, me shenja të dukshme përdorimi dhe gërvishtje në kapak, siç shihet në foto.',
    },
    specs: [
      { label: { en: 'Brand', sq: 'Marka' }, value: { en: 'Kenwood, Japan', sq: 'Kenwood, Japoni' } },
      { label: { en: 'Operation', sq: 'Funksionimi' }, value: { en: 'Full automatic', sq: 'Plotësisht automatik' } },
      { label: { en: 'Condition', sq: 'Gjendja' }, value: { en: 'Good working order', sq: 'Funksionon mirë' } },
    ],
    coverQuery: { skip: true },
    views: ['back', 'detail', 'label'],
    addedAt: '2026-12-04',
  },

  /* ---- Extra seed items: titles are real releases, prices are invented ---- */
  {
    slug: 'fleetwood-mac-rumours',
    title: 'Rumours',
    artist: 'Fleetwood Mac',
    category: 'vinyl',
    format: 'lp',
    condition: 'good',
    conditionText: {
      en: 'Second-hand, plays clean, light sleeve wear',
      sq: 'E përdorur, luan pastër, pak shenja në kapak',
    },
    price: 28, // PLACEHOLDER
    stock: 'in_stock',
    disc: 'lp',
    label: '#F2A33A',
    year: 1977,
    addedAt: '2026-11-28',
  },
  {
    slug: 'daft-punk-random-access-memories',
    title: 'Random Access Memories',
    artist: 'Daft Punk',
    category: 'vinyl',
    format: '2lp',
    condition: 'sealed',
    conditionText: { en: 'Brand new, still sealed', sq: 'E re, ende në celofan' },
    price: 45, // PLACEHOLDER
    stock: 'in_stock',
    disc: 'lp',
    label: '#B9B2A4',
    year: 2013,
    addedAt: '2026-11-25',
  },
  {
    slug: 'massive-attack-mezzanine',
    title: 'Mezzanine',
    artist: 'Massive Attack',
    category: 'cds',
    format: 'cd',
    condition: 'like-new',
    price: 12, // PLACEHOLDER
    stock: 'in_stock',
    disc: 'cd',
    year: 1998,
    addedAt: '2026-11-20',
  },
  {
    slug: 'nirvana-nevermind-cassette',
    title: 'Nevermind',
    artist: 'Nirvana',
    category: 'cassettes',
    format: 'cassette',
    condition: 'good',
    price: 15, // PLACEHOLDER
    stock: 'in_stock',
    disc: 'cassette',
    year: 1991,
    coverQuery: { artist: 'Nirvana', title: 'Nevermind' },
    addedAt: '2026-11-18',
  },
  {
    slug: 'michael-jackson-thriller-cassette',
    title: 'Thriller',
    artist: 'Michael Jackson',
    category: 'cassettes',
    format: 'cassette',
    condition: 'fair',
    conditionText: { en: 'Plays fine, faded J-card', sq: 'Luan mirë, kopertina e zbehur' },
    price: 9, // PLACEHOLDER
    stock: 'sold',
    disc: 'cassette',
    year: 1982,
    addedAt: '2026-11-10',
  },
  {
    slug: 'pulp-fiction-blu-ray',
    title: 'Pulp Fiction',
    artist: 'Quentin Tarantino',
    creatorRole: 'director',
    category: 'films',
    format: 'bluray',
    condition: 'like-new',
    price: 10, // PLACEHOLDER
    stock: 'in_stock',
    disc: 'case',
    coverKind: 'poster',
    year: 1994,
    coverQuery: { tmdb: 'movie' },
    addedAt: '2026-11-22',
  },
  {
    slug: 'spirited-away-dvd',
    title: 'Spirited Away',
    artist: 'Hayao Miyazaki',
    creatorRole: 'director',
    category: 'films',
    format: 'dvd',
    condition: 'good',
    price: 8, // PLACEHOLDER
    stock: 'in_stock',
    disc: 'case',
    coverKind: 'poster',
    year: 2001,
    coverQuery: { tmdb: 'movie' },
    addedAt: '2026-11-08',
  },
  {
    slug: 'the-sopranos-complete-series',
    title: 'The Sopranos — The Complete Series',
    artist: 'HBO',
    creatorRole: 'publisher',
    category: 'tv-series',
    format: 'box-set',
    condition: 'good',
    conditionText: { en: 'All discs present, box shows shelf wear', sq: 'Të gjithë disqet, kutia ka shenja rafti' },
    price: 60, // PLACEHOLDER
    stock: 'in_stock',
    disc: 'case',
    coverKind: 'poster',
    year: 2007,
    coverQuery: { title: 'The Sopranos', tmdb: 'tv' },
    addedAt: '2026-11-15',
  },
  {
    slug: 'twin-peaks-box-set',
    title: 'Twin Peaks',
    artist: 'David Lynch',
    creatorRole: 'director',
    category: 'tv-series',
    format: 'box-set',
    condition: 'like-new',
    price: 40, // PLACEHOLDER
    stock: 'sold',
    disc: 'case',
    coverKind: 'poster',
    year: 1990,
    coverQuery: { tmdb: 'tv' },
    addedAt: '2026-10-30',
  },
  {
    slug: 'in-the-mood-for-love-criterion',
    title: 'In the Mood for Love',
    artist: 'Wong Kar-wai',
    creatorRole: 'director',
    category: 'criterion',
    format: 'bluray',
    condition: 'like-new',
    price: 32, // PLACEHOLDER
    stock: 'in_stock',
    disc: 'case',
    coverKind: 'poster',
    year: 2000,
    coverQuery: { tmdb: 'movie' },
    addedAt: '2026-11-26',
  },
  {
    slug: 'seven-samurai-criterion',
    title: 'Seven Samurai',
    artist: 'Akira Kurosawa',
    creatorRole: 'director',
    category: 'criterion',
    format: 'bluray',
    condition: 'sealed',
    conditionText: { en: 'Brand new, still sealed', sq: 'E re, ende në celofan' },
    price: 35, // PLACEHOLDER
    stock: 'in_stock',
    disc: 'case',
    coverKind: 'poster',
    year: 1954,
    coverQuery: { tmdb: 'movie' },
    addedAt: '2026-11-12',
  },
  {
    slug: 'bts-map-of-the-soul-7',
    title: 'Map of the Soul: 7',
    artist: 'BTS',
    category: 'kpop',
    format: 'kpop-album',
    condition: 'sealed',
    conditionText: { en: 'Sealed, random photocard inside', sq: 'Në celofan, me photocard të rastësishme' },
    price: 25, // PLACEHOLDER
    stock: 'in_stock',
    disc: 'cd',
    year: 2020,
    addedAt: '2026-11-24',
  },
  {
    slug: 'newjeans-get-up',
    title: 'Get Up',
    artist: 'NewJeans',
    category: 'kpop',
    format: 'kpop-album',
    condition: 'like-new',
    conditionText: { en: 'Opened once, all inclusions present', sq: 'Hapur një herë, të gjitha shtojcat brenda' },
    price: 22, // PLACEHOLDER
    stock: 'in_stock',
    disc: 'cd',
    year: 2023,
    addedAt: '2026-11-05',
  },
  {
    slug: 'last-night-a-dj-saved-my-life',
    title: 'Last Night a DJ Saved My Life',
    artist: 'Bill Brewster & Frank Broughton',
    creatorRole: 'author',
    category: 'books',
    format: 'book',
    condition: 'good',
    price: 18, // PLACEHOLDER
    stock: 'in_stock',
    disc: 'none',
    coverKind: 'poster',
    coverQuery: { skip: true },
    addedAt: '2026-11-02',
  },
  {
    slug: 'vintage-matchday-programme',
    title: 'Matchday Programme',
    artist: 'Vintage football',
    creatorRole: 'publisher',
    category: 'books',
    format: 'programme',
    condition: 'fair',
    conditionText: { en: 'Folded once, all pages present', sq: 'E palosur një herë, të gjitha faqet' },
    price: 8, // PLACEHOLDER — replace with a real programme from stock
    stock: 'in_stock',
    disc: 'none',
    coverKind: 'poster',
    coverQuery: { skip: true },
    addedAt: '2026-10-28',
  },
  {
    slug: 'sony-cdp-xe270-cd-player',
    title: 'Sony CDP-XE270',
    artist: 'Sony',
    creatorRole: 'brand',
    category: 'electronics',
    format: 'cd-player',
    condition: 'good',
    conditionText: { en: 'Tested, reads every disc', sq: 'E testuar, lexon çdo disk' },
    price: 45, // PLACEHOLDER
    stock: 'in_stock',
    disc: 'cd',
    meta: { en: 'Tested', sq: 'E testuar' },
    subtitle: { en: 'Tested, reads every disc', sq: 'E testuar, lexon çdo disk' },
    coverQuery: { skip: true },
    views: ['back', 'detail', 'label'],
    addedAt: '2026-11-01',
  },
];
