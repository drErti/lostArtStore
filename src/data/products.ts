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
  | 'cd-player'
  | 'radio';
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
  /** Show in “01 - New in” on the home page. */
  fresh?: boolean;
}

/*
 * Catalog taken from @lostartstore posts. Prices and condition words are the ones in the captions.
 * Official covers are fetched with `npm run covers`. Condition photos live in
 * /public/products/<slug>/ and come from those same posts.
 */
export const products: Product[] = [
  {
    slug: 'disturbed-the-sickness',
    title: 'The Sickness',
    artist: 'Disturbed',
    category: 'vinyl',
    format: 'lp',
    condition: 'sealed',
    conditionText: { en: 'Brand new, still sealed', sq: 'E re, ende e pahapur' },
    price: 33,
    stock: 'in_stock',
    disc: 'lp',
    label: '#1A1A1A',
    year: 2000,
    views: ['back', 'detail'],
    addedAt: '2026-12-11',
    fresh: true,
  },
  {
    slug: 'nirvana-bleach',
    title: 'Bleach',
    artist: 'Nirvana',
    category: 'vinyl',
    format: 'lp',
    condition: 'sealed',
    conditionText: { en: 'Brand new, still sealed', sq: 'E re, ende e pahapur' },
    price: 39,
    stock: 'in_stock',
    disc: 'lp',
    label: '#F2EDE3',
    year: 1989,
    views: ['back', 'detail'],
    addedAt: '2026-12-11',
    fresh: true,
  },
  {
    slug: 'michael-buble-christmas',
    title: 'Christmas',
    artist: 'Michael Bublé',
    category: 'vinyl',
    format: 'lp',
    condition: 'sealed',
    conditionText: { en: 'Brand new, still sealed', sq: 'E re, ende e pahapur' },
    price: 35,
    stock: 'sold',
    disc: 'lp',
    label: '#8C1D2C',
    year: 2011,
    views: ['back', 'detail'],
    addedAt: '2026-12-11',
  },
  {
    slug: 'the-streets-a-grand-dont-come-for-free',
    title: "A Grand Don't Come for Free",
    artist: 'The Streets',
    category: 'cds',
    format: 'cd',
    condition: 'good',
    note: { en: 'as shown in the photos', sq: 'siç shihet në foto' },
    price: 11,
    stock: 'in_stock',
    disc: 'cd',
    year: 2004,
    views: ['back', 'detail'],
    addedAt: '2026-12-11',
    fresh: true,
  },
  {
    slug: 'lana-del-rey-honeymoon',
    title: 'Honeymoon',
    artist: 'Lana Del Rey',
    category: 'cds',
    format: 'cd',
    condition: 'good',
    note: { en: 'as shown in the photos', sq: 'siç shihet në foto' },
    price: 15,
    stock: 'in_stock',
    disc: 'cd',
    year: 2015,
    views: ['detail'],
    addedAt: '2026-12-11',
    fresh: true,
  },
  {
    slug: 'britney-spears-my-prerogative',
    title: 'My Prerogative',
    artist: 'Britney Spears',
    category: 'cds',
    format: 'cd',
    condition: 'good',
    conditionText: { en: 'Limited edition double CD', sq: 'Double CD, botim i kufizuar' },
    note: { en: 'limited double CD', sq: 'double CD i kufizuar' },
    price: 13,
    stock: 'sold',
    disc: 'cd',
    year: 2004,
    description: {
      en: 'Limited edition double CD. Sold.',
      sq: 'Double CD, botim i kufizuar. E shitur.',
    },
    views: ['back', 'detail'],
    addedAt: '2026-12-11',
  },
  {
    slug: 'mission-impossible-collection',
    title: 'Mission: Impossible Collection',
    artist: 'Tom Cruise',
    category: 'films',
    format: 'dvd',
    condition: 'sealed',
    conditionText: { en: 'Brand new, factory sealed', sq: 'E re, e mbyllur nga fabrika' },
    price: 16,
    stock: 'sold',
    disc: 'case',
    coverKind: 'poster',
    year: 2006,
    description: {
      en: 'Three DVDs: the first three films (1996, 2000, 2006), starring Tom Cruise. English audio, Region 2. Brand new, factory sealed.',
      sq: 'Tre DVD: tre filmat e parë (1996, 2000, 2006), me Tom Cruise. Audio në anglisht, Rajoni 2. E re, e mbyllur nga fabrika.',
    },
    coverQuery: { skip: true },
    views: ['detail'],
    addedAt: '2026-12-11',
  },
  {
    slug: 'x-files-essentials',
    title: 'Essentials',
    artist: 'The X-Files',
    creatorRole: 'publisher',
    category: 'tv-series',
    format: 'dvd',
    condition: 'good',
    note: { en: 'as shown in the photos', sq: 'siç shihet në foto' },
    price: 13,
    stock: 'in_stock',
    disc: 'case',
    coverKind: 'poster',
    year: 2008,
    description: {
      en: '2008 edition, 2 DVDs. Eight handpicked episodes, bonus features and the original booklet. English audio, 350 minutes.',
      sq: 'Botimi i 2008-ës, 2 DVD. Tetë episode të zgjedhura, materiale shtesë dhe libërthi origjinal. Audio në anglisht, 350 minuta.',
    },
    coverQuery: { skip: true },
    views: ['detail'],
    addedAt: '2026-12-11',
  },
  {
    slug: 'mangokit-md5',
    title: 'MD5',
    artist: 'MangoKit',
    creatorRole: 'brand',
    category: 'electronics',
    format: 'radio',
    condition: 'sealed',
    conditionText: { en: 'New, never used', sq: 'E re, kurrë e përdorur' },
    price: 29,
    stock: 'in_stock',
    disc: 'none',
    meta: { en: 'DAB & Bluetooth', sq: 'DAB & Bluetooth' },
    subtitle: { en: 'New, never used', sq: 'E re, kurrë e përdorur' },
    description: {
      en: 'Stereo radio and Bluetooth speaker. DAB/DAB+ and FM, dual speakers, 2.4-inch colour display, dual alarm, headphone output, USB-C or AA batteries. New, never used.',
      sq: 'Radio stereo dhe altoparlant Bluetooth. DAB/DAB+ dhe FM, dy altoparlantë, ekran me ngjyra 2.4 inç, dy alarme, dalje për kufje, USB-C ose bateri AA. E re, kurrë e përdorur.',
    },
    coverQuery: { skip: true },
    views: ['detail'],
    addedAt: '2026-12-11',
  },
  {
    slug: 'lenco-cd-player',
    title: 'Portable CD Player',
    artist: 'Lenco',
    creatorRole: 'brand',
    category: 'electronics',
    format: 'cd-player',
    condition: 'sealed',
    conditionText: { en: 'New', sq: 'E re' },
    price: 35,
    stock: 'in_stock',
    disc: 'cd',
    meta: { en: 'New', sq: 'E re' },
    subtitle: { en: 'Plays CD, CD-R and CD-RW', sq: 'Luan CD, CD-R dhe CD-RW' },
    description: {
      en: 'Plays CD, CD-R and CD-RW. LCD display, headphones with a volume limit for children, rechargeable batteries, USB power cable and two spare headphone cushions.',
      sq: 'Luan CD, CD-R dhe CD-RW. Ekran LCD, kufje me kufizim volumi për fëmijë, bateri të ringarkueshme, kabllo USB dhe dy jastëkë rezervë për kufjet.',
    },
    coverQuery: { skip: true },
    views: ['detail'],
    addedAt: '2026-12-03',
  },
  {
    slug: 'tottenham-hotspur-programmes',
    title: 'Matchday Programmes 1970–1973',
    artist: 'Tottenham Hotspur',
    creatorRole: 'publisher',
    category: 'books',
    format: 'programme',
    condition: 'fair',
    conditionText: {
      en: 'Original vintage condition, with age-related creasing',
      sq: 'Gjendje vintage, me palosje nga mosha',
    },
    price: 115,
    stock: 'in_stock',
    disc: 'none',
    coverKind: 'poster',
    year: 1973,
    description: {
      en: '56 original Tottenham Hotspur matchday programmes, mostly from the early 1970s. About 17 pages each: line-ups, reports, tables, photographs and period adverts, including fixtures against Liverpool, Arsenal, Chelsea, Manchester City and AC Milan. Sold together. Age-related creasing and marks, as in the photos.',
      sq: '56 programe origjinale ndeshjesh të Tottenham Hotspur, kryesisht nga fillimi i viteve 1970. Rreth 17 faqe secili: formacione, raporte, tabela, fotografi dhe reklama të kohës, përfshirë ndeshje kundër Liverpool, Arsenal, Chelsea, Manchester City dhe AC Milan. Shiten bashkë. Palosje dhe shenja nga mosha, si në foto.',
    },
    coverQuery: { skip: true },
    views: ['detail'],
    addedAt: '2026-10-05',
  },
  {
    slug: 'kenwood-p-78',
    title: 'Kenwood P-78',
    artist: 'Kenwood',
    creatorRole: 'brand',
    category: 'electronics',
    format: 'turntable',
    condition: 'good',
    conditionText: { en: 'Good working order, wear on the dust cover', sq: 'Funksionon mirë, kapaku ka shenja' },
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
    views: ['detail'],
    addedAt: '2026-07-27',
  },
];
