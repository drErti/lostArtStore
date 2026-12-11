/**
 * Writes public/sitemap.xml and public/robots.txt from the catalog and shop.url.
 * Runs before every build (npm run build → prebuild).
 */
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { shop } from '../src/config/shop';
import { categories } from '../src/data/categories';
import { products } from '../src/data/products';

const PUBLIC = path.join(process.cwd(), 'public');
const base = shop.url.replace(/\/$/, '');
const today = new Date().toISOString().slice(0, 10);

const urls: { loc: string; lastmod?: string; priority: string }[] = [
  { loc: '/', priority: '1.0' },
  { loc: '/shop', priority: '0.9' },
  ...categories.map((c) => ({ loc: `/shop/${c.slug}`, priority: '0.8' })),
  ...products.map((p) => ({
    loc: `/product/${p.slug}`,
    lastmod: p.addedAt,
    priority: p.stock === 'sold' ? '0.4' : '0.7',
  })),
  { loc: '/shipping', priority: '0.4' },
  { loc: '/condition-pricing', priority: '0.4' },
];

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(
    (u) =>
      `  <url><loc>${base}${u.loc}</loc><lastmod>${u.lastmod ?? today}</lastmod><priority>${u.priority}</priority></url>`,
  ),
  '</urlset>',
  '',
].join('\n');

await writeFile(path.join(PUBLIC, 'sitemap.xml'), xml);
await writeFile(
  path.join(PUBLIC, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /checkout\nDisallow: /styleguide\n\nSitemap: ${base}/sitemap.xml\n`,
);
