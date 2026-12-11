/**
 * Catalog boundary. Components never import src/data/products.ts directly —
 * they use the hooks below. To move to a CMS / Shopify / Supabase, write a new
 * `CatalogSource` (fetch + map to `Product`) and pass it to `setCatalogSource`.
 */
import { useSyncExternalStore } from 'react';
import { products as localProducts, type Product } from '../data/products';
import { categories, type CategorySlug } from '../data/categories';

export interface CatalogSource {
  list(): Promise<Product[]>;
}

const localSource: CatalogSource = { list: async () => localProducts };

let source: CatalogSource = localSource;
// Local data is available synchronously, so the first render never shows a loading state.
let snapshot: Product[] = localProducts;
let loaded = source === localSource;
const listeners = new Set<() => void>();

export function setCatalogSource(next: CatalogSource): Promise<void> {
  source = next;
  loaded = false;
  return refreshCatalog();
}

export async function refreshCatalog(): Promise<void> {
  snapshot = await source.list();
  loaded = true;
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useCatalog(): { products: Product[]; loaded: boolean } {
  const products = useSyncExternalStore(subscribe, () => snapshot);
  return { products, loaded };
}

export function useProduct(slug: string | undefined): Product | undefined {
  const { products } = useCatalog();
  return products.find((p) => p.slug === slug);
}

/** “01 — New in”: flagged items first, newest first. */
export function selectFresh(all: Product[], count = 4): Product[] {
  const flagged = all.filter((p) => p.fresh);
  const pool = flagged.length >= count ? flagged : [...flagged, ...all.filter((p) => !p.fresh)];
  return [...pool].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, count);
}

/**
 * “More from the crates”: the newest arrivals, never the product itself
 * (product-desktop.html shows Hypnotize, Stillmatic, Wish You Were Here and the Kenwood).
 */
export function selectRelated(all: Product[], product: Product, count = 4): Product[] {
  return all
    .filter((p) => p.slug !== product.slug)
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt))
    .slice(0, count);
}

export function countByCategory(all: Product[]): Record<CategorySlug, number> {
  const out = Object.fromEntries(categories.map((c) => [c.slug, 0])) as Record<CategorySlug, number>;
  for (const p of all) out[p.category] += 1;
  return out;
}

export type { Product };
