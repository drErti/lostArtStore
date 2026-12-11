import type { Condition, FormatSlug, Product } from '../data/products';
import type { CategorySlug } from '../data/categories';

export type SortKey = 'new' | 'price-asc' | 'price-desc' | 'az';

export interface ShopFilters {
  category?: CategorySlug;
  formats: FormatSlug[];
  conditions: Condition[];
  hideSold: boolean;
  min?: number;
  max?: number;
  sort: SortKey;
  q: string;
}

export const CONDITIONS: Condition[] = ['sealed', 'like-new', 'good', 'fair'];
export const SORTS: SortKey[] = ['new', 'price-asc', 'price-desc', 'az'];

const list = <T extends string>(v: string | null, allowed?: readonly T[]): T[] =>
  (v ? v.split(',').filter(Boolean) : []).filter(
    (x): x is T => !allowed || (allowed as readonly string[]).includes(x),
  ) as T[];

const num = (v: string | null): number | undefined => {
  if (v === null || v === '') return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};

export function parseFilters(params: URLSearchParams, category?: CategorySlug): ShopFilters {
  const sort = params.get('sort') as SortKey | null;
  return {
    category,
    formats: list<FormatSlug>(params.get('format')),
    conditions: list<Condition>(params.get('condition'), CONDITIONS),
    hideSold: params.get('available') === '1',
    min: num(params.get('min')),
    max: num(params.get('max')),
    sort: sort && SORTS.includes(sort) ? sort : 'new',
    q: (params.get('q') ?? '').slice(0, 80),
  };
}

export function filtersToParams(f: ShopFilters): URLSearchParams {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.formats.length) p.set('format', f.formats.join(','));
  if (f.conditions.length) p.set('condition', f.conditions.join(','));
  if (f.hideSold) p.set('available', '1');
  if (f.min !== undefined) p.set('min', String(f.min));
  if (f.max !== undefined) p.set('max', String(f.max));
  if (f.sort !== 'new') p.set('sort', f.sort);
  return p;
}

const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function matchesQuery(p: Product, q: string): boolean {
  if (!q.trim()) return true;
  const hay = normalize([p.title, p.artist, p.category, p.format, p.year ?? ''].join(' '));
  return normalize(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => hay.includes(word));
}

export function applyFilters(all: Product[], f: ShopFilters): Product[] {
  const out = all.filter(
    (p) =>
      (!f.category || p.category === f.category) &&
      (!f.formats.length || f.formats.includes(p.format)) &&
      (!f.conditions.length || f.conditions.includes(p.condition)) &&
      (!f.hideSold || p.stock === 'in_stock') &&
      (f.min === undefined || p.price >= f.min) &&
      (f.max === undefined || p.price <= f.max) &&
      matchesQuery(p, f.q),
  );
  const soldLast = (a: Product, b: Product) => Number(a.stock === 'sold') - Number(b.stock === 'sold');
  const sorters: Record<SortKey, (a: Product, b: Product) => number> = {
    new: (a, b) => b.addedAt.localeCompare(a.addedAt),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    az: (a, b) => a.title.localeCompare(b.title),
  };
  return out.sort((a, b) => soldLast(a, b) || sorters[f.sort](a, b));
}
