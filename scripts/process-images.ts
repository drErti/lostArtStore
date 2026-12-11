/**
 * npm run images  (also runs before every build)
 *
 * Turns the raw images in
 *   public/products/<slug>/<view>.<ext>   ← the owner’s own photos (front, back, spine, seal, label, detail, extra-1…)
 *   public/covers/<slug>/front.<ext>      ← official covers from `npm run covers` (or dropped in by hand)
 * into responsive files in public/img/<slug>/ and writes src/data/image-manifest.json.
 *
 * For every image:
 *   • AVIF + WebP + JPEG at 400 / 800 / 1200 px, square (owner photos: cover/attention crop,
 *     non-square artwork such as film posters: contained on #1E1B17), plus a native-ratio set for posters
 *   • sRGB, EXIF orientation applied, all metadata stripped (no GPS from phone photos)
 *   • never upscaled: sizes above the source are skipped and the image is flagged lowRes
 *   • a tiny blur-up placeholder (base64) and the dominant colour
 *   • a full-resolution JPEG for the lightbox (max 2400 px)
 * Work is skipped when the source has not changed. Flags: --force (redo all), --quiet.
 */
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp, { type Sharp } from 'sharp';

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, 'public');
const OUT_DIR = path.join(PUBLIC, 'img');
const MANIFEST = path.join(ROOT, 'src/data/image-manifest.json');
const COVER_MANIFEST = path.join(ROOT, 'src/data/cover-manifest.json');
const LOW_RES_REPORT = path.join(ROOT, 'LOW_RES_IMAGES.md');

const WIDTHS = [400, 800, 1200];
const TARGET = 1200; // anything smaller than this on its short side is flagged
const FULL_MAX = 2400;
const SLOT = '#1E1B17';
const SOURCE_EXT = /\.(jpe?g|png|webp|avif|tiff?|gif)$/i;

const args = new Set(process.argv.slice(2));
const FORCE = args.has('--force');
const QUIET = args.has('--quiet');
const log = (...a: unknown[]) => !QUIET && console.log(...a);

type Origin = 'owner' | 'cover-art-archive' | 'itunes' | 'tmdb' | 'discogs' | 'manual';

interface ImageSet {
  base: string;
  widths: number[];
  width: number;
  height: number;
}
interface Entry {
  slug: string;
  view: string;
  origin: Origin;
  original: string;
  width: number;
  height: number;
  lowRes: boolean;
  color: string;
  placeholder: string;
  square: ImageSet;
  native: ImageSet | null;
  /** Source fingerprint, so unchanged images are not re-encoded. */
  hash: string;
}
interface Manifest {
  generatedAt: string | null;
  images: Record<string, Entry>;
}

interface Source {
  slug: string;
  view: string;
  file: string;
  origin: Origin;
}

const toUrl = (abs: string) => '/' + path.relative(PUBLIC, abs).split(path.sep).join('/');

async function listDirs(dir: string): Promise<string[]> {
  if (!existsSync(dir)) return [];
  const items = await readdir(dir, { withFileTypes: true });
  return items.filter((d) => d.isDirectory() && !d.name.startsWith('.')).map((d) => d.name);
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(file, 'utf8')) as T;
  } catch {
    return fallback;
  }
}

async function findSources(): Promise<Source[]> {
  const coverManifest = await readJson<{ covers: Record<string, { source?: Origin }> }>(COVER_MANIFEST, { covers: {} });
  const sources: Source[] = [];

  // Owner photos come first: they are what the customer actually receives.
  for (const slug of await listDirs(path.join(PUBLIC, 'products'))) {
    const dir = path.join(PUBLIC, 'products', slug);
    for (const name of await readdir(dir)) {
      if (!SOURCE_EXT.test(name)) continue;
      const view = name.replace(SOURCE_EXT, '').toLowerCase();
      sources.push({ slug, view, file: path.join(dir, name), origin: 'owner' });
    }
  }

  for (const slug of await listDirs(path.join(PUBLIC, 'covers'))) {
    const dir = path.join(PUBLIC, 'covers', slug);
    const front = (await readdir(dir)).find((n) => /^front\./i.test(n) && SOURCE_EXT.test(n));
    if (!front) continue;
    sources.push({
      slug,
      view: 'cover',
      file: path.join(dir, front),
      origin: coverManifest.covers[slug]?.source ?? 'manual',
    });
  }
  return sources;
}

/** Content hash (not path or mtime), so a fresh git checkout — e.g. on Vercel — skips images that are already processed. */
async function fingerprint(file: string): Promise<string> {
  return createHash('sha1')
    .update(await readFile(file))
    .update('|v3')
    .digest('hex')
    .slice(0, 12);
}

const hex = (n: number) => n.toString(16).padStart(2, '0');

async function encodeAll(pipeline: Sharp, base: string, w: number, h: number) {
  const img = pipeline.clone().resize(w, h);
  await Promise.all([
    img.clone().avif({ quality: 55, effort: 4 }).toFile(`${base}-${w}.avif`), // AVIF q55 ≈ JPEG q80
    img.clone().webp({ quality: 80 }).toFile(`${base}-${w}.webp`),
    img.clone().jpeg({ quality: 80, mozjpeg: true, progressive: true }).toFile(`${base}-${w}.jpg`),
  ]);
}

async function processSource(src: Source, hash: string): Promise<Entry> {
  const outDir = path.join(OUT_DIR, src.slug);
  await mkdir(outDir, { recursive: true });
  const baseAbs = path.join(outDir, src.view);

  // .rotate() applies EXIF orientation; output is sRGB and metadata-free by default.
  const input = sharp(src.file, { failOn: 'none' }).rotate().toColourspace('srgb');
  const meta = await sharp(src.file, { failOn: 'none' }).metadata();
  const swap = (meta.orientation ?? 1) >= 5; // EXIF 5–8 = rotated 90°
  const width = (swap ? meta.height : meta.width) ?? 0;
  const height = (swap ? meta.width : meta.height) ?? 0;
  if (!width || !height) throw new Error('unreadable image');
  const short = Math.min(width, height);
  const ratio = width / height;
  const squareish = Math.abs(ratio - 1) < 0.04;
  const lowRes = short < TARGET;

  // ---- square set ----
  const squarePipe =
    squareish || src.origin === 'owner'
      ? input.clone().resize({ width: short, height: short, fit: 'cover', position: sharp.strategy.attention })
      : input.clone().resize({
          width: Math.max(width, height),
          height: Math.max(width, height),
          fit: 'contain',
          background: SLOT,
        });
  const squareMax = squareish || src.origin === 'owner' ? short : Math.max(width, height);
  const sqW = WIDTHS.filter((w) => w <= squareMax);
  if (!sqW.length) sqW.push(squareMax);
  for (const w of sqW) await encodeAll(squarePipe, `${baseAbs}-sq`, w, w);

  // ---- native set (posters, landscape photos) ----
  let native: ImageSet | null = null;
  if (!squareish) {
    const nW = WIDTHS.filter((w) => w <= width);
    if (!nW.length) nW.push(width);
    for (const w of nW) await encodeAll(input.clone(), baseAbs, w, Math.round(w / ratio));
    const top = nW[nW.length - 1]!;
    native = { base: toUrl(baseAbs), widths: nW, width: top, height: Math.round(top / ratio) };
  }

  // ---- full resolution for the lightbox ----
  const fullScale = Math.min(1, FULL_MAX / Math.max(width, height));
  const fullW = Math.round(width * fullScale);
  const fullH = Math.round(height * fullScale);
  await input
    .clone()
    .resize(fullW, fullH)
    .jpeg({ quality: 86, mozjpeg: true, progressive: true })
    .toFile(`${baseAbs}-full.jpg`);

  // ---- blur-up placeholder + dominant colour ----
  const tiny = await input.clone().resize(16, 16, { fit: 'cover' }).blur(0.6).jpeg({ quality: 50 }).toBuffer();
  const { dominant } = await input.clone().stats();

  const topSq = sqW[sqW.length - 1]!;
  return {
    slug: src.slug,
    view: src.view,
    origin: src.origin,
    original: toUrl(`${baseAbs}-full.jpg`),
    width,
    height,
    lowRes,
    color: `#${hex(dominant.r)}${hex(dominant.g)}${hex(dominant.b)}`,
    placeholder: `data:image/jpeg;base64,${tiny.toString('base64')}`,
    square: { base: toUrl(`${baseAbs}-sq`), widths: sqW, width: topSq, height: topSq },
    native,
    hash,
  };
}

async function main() {
  const t0 = Date.now();
  const previous = await readJson<Manifest>(MANIFEST, { generatedAt: null, images: {} });
  const sources = await findSources();
  const images: Record<string, Entry> = {};
  let done = 0;
  let skipped = 0;

  for (const src of sources) {
    const key = `${src.slug}/${src.view}`;
    const hash = await fingerprint(src.file);
    const prev = previous.images[key];
    if (!FORCE && prev && prev.hash === hash && existsSync(path.join(PUBLIC, prev.original.slice(1)))) {
      images[key] = { ...prev, origin: src.origin };
      skipped++;
      continue;
    }
    try {
      images[key] = await processSource(src, hash);
      done++;
      log(`  ✓ ${key} (${images[key]!.width}×${images[key]!.height}${images[key]!.lowRes ? ', LOW RES' : ''})`);
    } catch (err) {
      console.warn(`  ✗ ${key}: ${(err as Error).message}`);
    }
  }

  // Remove output folders for products that no longer have any source image.
  const keep = new Set(Object.values(images).map((e) => e.slug));
  for (const slug of await listDirs(OUT_DIR))
    if (!keep.has(slug)) await rm(path.join(OUT_DIR, slug), { recursive: true, force: true });

  const sorted = Object.fromEntries(Object.entries(images).sort(([a], [b]) => a.localeCompare(b)));
  const changed = JSON.stringify(sorted) !== JSON.stringify(previous.images);
  if (changed || !previous.generatedAt) {
    await writeFile(
      MANIFEST,
      JSON.stringify({ generatedAt: new Date().toISOString(), images: sorted }, null, 2) + '\n',
    );
  }

  const low = Object.values(images).filter((e) => e.lowRes);
  const report = [
    '# Low-resolution images',
    '',
    `Written by \`npm run images\`. An image is flagged when its short side is under ${TARGET}px — it is never upscaled, so it may look soft on large or retina screens. Replace it with a bigger photo or scan.`,
    '',
    low.length ? '| Product | View | Source | Size |\n|---|---|---|---|' : '_No low-resolution images._',
    ...low.map((e) => `| ${e.slug} | ${e.view} | ${e.origin} | ${e.width}×${e.height} |`),
    '',
  ].join('\n');
  await writeFile(LOW_RES_REPORT, report);

  if (!QUIET || low.length) {
    console.log(
      `images: ${Object.keys(images).length} total, ${done} processed, ${skipped} unchanged, ${low.length} low-res (${((Date.now() - t0) / 1000).toFixed(1)}s)`,
    );
    for (const e of low) console.log(`  ! low-res: ${e.slug}/${e.view} ${e.width}×${e.height} (${e.origin})`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
