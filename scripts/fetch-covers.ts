/**
 * npm run covers
 *
 * Finds an official front cover for every product that has none yet and saves it to
 *   public/covers/<slug>/front.jpg
 * then records where it came from in src/data/cover-manifest.json.
 * `npm run covers` runs scripts/process-images.ts afterwards to build the responsive files.
 *
 * Sources, in order:
 *   music (vinyl, CDs, tapes, K-Pop): MusicBrainz → Cover Art Archive (front-1200)
 *                                     → iTunes Search API (artwork 1200×1200) → Discogs (if DISCOGS_TOKEN)
 *   films, TV, Criterion:             TMDB poster (only if TMDB_API_KEY is set in .env)
 *   books, programmes, electronics:   skipped — these need the owner’s own photos
 *
 * Rules:
 *   • never overwrites a file it did not download itself (anything you drop into public/covers/ wins)
 *   • never takes photos from the shop’s Instagram account
 *   • MusicBrainz / Cover Art Archive: max 1 request per second, with a User-Agent
 *     (set COVERS_CONTACT in .env to add a contact, as MusicBrainz asks)
 *
 * Flags: --only <slug>   --force (re-download covers this script downloaded before)   --dry
 */
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { products, type Product } from '../src/data/products';

const ROOT = process.cwd();
const COVERS_DIR = path.join(ROOT, 'public/covers');
const MANIFEST = path.join(ROOT, 'src/data/cover-manifest.json');

/* ------------------------------------------------------------------ env */

async function loadEnv() {
  try {
    const text = await readFile(path.join(ROOT, '.env'), 'utf8');
    for (const line of text.split(/\r?\n/)) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
      if (m && !process.env[m[1]!]) process.env[m[1]!] = m[2]!.replace(/^["']|["']$/g, '');
    }
  } catch {
    /* no .env — fine */
  }
}

const argv = process.argv.slice(2);
const flag = (name: string) => argv.includes(name);
const only = argv.includes('--only') ? argv[argv.indexOf('--only') + 1] : undefined;
const FORCE = flag('--force');
const DRY = flag('--dry');

/* ------------------------------------------------------------- manifest */

type Source = 'cover-art-archive' | 'itunes' | 'tmdb' | 'discogs';
interface CoverEntry {
  file: string;
  source: Source;
  sourceUrl: string;
  sourceId?: string;
  license: string;
  fetchedAt: string;
}
interface Manifest {
  note: string;
  covers: Record<string, CoverEntry>;
}

const LICENSES: Record<Source, string> = {
  'cover-art-archive':
    'Cover Art Archive (coverartarchive.org). Artwork © its rights holders; shown only to identify the item for sale.',
  itunes: 'Apple iTunes Search API artwork. © its rights holders; shown only to identify the item for sale.',
  tmdb: 'Poster from TMDB. © its rights holders. This product uses the TMDB API but is not endorsed or certified by TMDB.',
  discogs:
    'Discogs image (api.discogs.com). © its rights holders; Discogs API terms apply. Shown only to identify the item.',
};

/* ------------------------------------------------------------ http */

/** Set in main() once .env is loaded. Generic app name; a contact only if COVERS_CONTACT is set. */
let UA = 'lost-art-store-covers/1.0';
const lastCall = new Map<string, number>();
const GAP: Record<string, number> = {
  'musicbrainz.org': 1100,
  'coverartarchive.org': 1100,
  'itunes.apple.com': 700,
  'api.discogs.com': 1100,
};

async function throttle(url: string) {
  const host = new URL(url).hostname.replace(/^www\./, '');
  const gap = Object.entries(GAP).find(([h]) => host.endsWith(h))?.[1] ?? 250;
  const wait = (lastCall.get(host) ?? 0) + gap - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastCall.set(host, Date.now());
}

async function get(url: string, accept = 'application/json'): Promise<Response | null> {
  await throttle(url);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: accept }, redirect: 'follow' });
    if (res.status === 503 || res.status === 429) {
      await new Promise((r) => setTimeout(r, 3000));
      return get(url, accept);
    }
    return res.ok ? res : null;
  } catch {
    return null;
  }
}

async function json<T>(url: string): Promise<T | null> {
  const res = await get(url);
  return res ? ((await res.json()) as T) : null;
}

/* ------------------------------------------------------------ helpers */

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const sameish = (a: string, b: string) => {
  const x = norm(a);
  const y = norm(b);
  return x === y || x.includes(y) || y.includes(x);
};
const luceneEscape = (s: string) => s.replace(/([+\-!(){}[\]^"~*?:\\/]|&&|\|\|)/g, '\\$1');

interface Found {
  url: string;
  source: Source;
  sourceUrl: string;
  sourceId?: string;
}

/* ------------------------------------------------------------ music */

async function fromCoverArtArchive(artist: string, title: string): Promise<Found | null> {
  const q = `releasegroup:"${luceneEscape(title)}" AND artist:"${luceneEscape(artist)}"`;
  const data = await json<{
    'release-groups'?: { id: string; score: number; title: string; 'artist-credit'?: { name: string }[] }[];
  }>(`https://musicbrainz.org/ws/2/release-group/?query=${encodeURIComponent(q)}&fmt=json&limit=8`);
  const groups = (data?.['release-groups'] ?? []).filter(
    (g) => g.score >= 85 && sameish(g.title, title) && (g['artist-credit'] ?? []).some((a) => sameish(a.name, artist)),
  );
  for (const g of groups.slice(0, 3)) {
    const url = `https://coverartarchive.org/release-group/${g.id}/front-1200`;
    const res = await get(url, 'image/*');
    if (res) {
      await res.body?.cancel();
      return {
        url,
        source: 'cover-art-archive',
        sourceUrl: `https://musicbrainz.org/release-group/${g.id}`,
        sourceId: g.id,
      };
    }
  }
  return null;
}

async function fromItunes(artist: string, title: string, entity: 'album' | 'movie'): Promise<Found | null> {
  const term = entity === 'album' ? `${artist} ${title}` : title;
  const data = await json<{
    results?: {
      artistName?: string;
      collectionName?: string;
      trackName?: string;
      artworkUrl100?: string;
      collectionViewUrl?: string;
      trackViewUrl?: string;
      collectionId?: number;
      trackId?: number;
    }[];
  }>(
    `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=${entity === 'album' ? 'music' : 'movie'}&entity=${entity}&limit=10&country=us`,
  );
  const hit = (data?.results ?? []).find((r) =>
    entity === 'album'
      ? r.artworkUrl100 && sameish(r.artistName ?? '', artist) && sameish(r.collectionName ?? '', title)
      : r.artworkUrl100 && sameish(r.trackName ?? '', title),
  );
  if (!hit?.artworkUrl100) return null;
  return {
    url: hit.artworkUrl100.replace(/\/\d+x\d+bb\.(jpg|png)$/, '/1200x1200bb.jpg'),
    source: 'itunes',
    sourceUrl: hit.collectionViewUrl ?? hit.trackViewUrl ?? 'https://itunes.apple.com',
    sourceId: String(hit.collectionId ?? hit.trackId ?? ''),
  };
}

async function fromDiscogs(artist: string, title: string): Promise<Found | null> {
  const token = process.env.DISCOGS_TOKEN;
  if (!token) return null;
  const data = await json<{ results?: { id: number; title: string; cover_image?: string; uri?: string }[] }>(
    `https://api.discogs.com/database/search?type=master&artist=${encodeURIComponent(artist)}&release_title=${encodeURIComponent(title)}&token=${token}`,
  );
  const hit = (data?.results ?? []).find((r) => r.cover_image && !r.cover_image.endsWith('spacer.gif'));
  if (!hit?.cover_image) return null;
  return {
    url: hit.cover_image,
    source: 'discogs',
    sourceUrl: `https://www.discogs.com${hit.uri ?? ''}`,
    sourceId: String(hit.id),
  };
}

/* ------------------------------------------------------------ film */

async function fromTmdb(title: string, kind: 'movie' | 'tv', year?: number): Promise<Found | null> {
  const key = process.env.TMDB_API_KEY;
  if (!key) return null;
  const yearParam = year ? `&${kind === 'movie' ? 'year' : 'first_air_date_year'}=${year}` : '';
  const data = await json<{ results?: { id: number; poster_path?: string | null; title?: string; name?: string }[] }>(
    `https://api.themoviedb.org/3/search/${kind}?api_key=${key}&query=${encodeURIComponent(title)}${yearParam}`,
  );
  const hit = (data?.results ?? []).find((r) => r.poster_path);
  if (!hit?.poster_path) return null;
  return {
    url: `https://image.tmdb.org/t/p/original${hit.poster_path}`,
    source: 'tmdb',
    sourceUrl: `https://www.themoviedb.org/${kind}/${hit.id}`,
    sourceId: String(hit.id),
  };
}

/* ------------------------------------------------------------ main */

const MUSIC = new Set(['vinyl', 'cds', 'cassettes', 'kpop']);
const FILM = new Set(['films', 'tv-series', 'criterion']);

interface Picked extends Found {
  buf: Buffer;
  width: number;
  height: number;
}

async function fetchImage(found: Found): Promise<Picked | null> {
  const res = await get(found.url, 'image/*');
  if (!res || !(res.headers.get('content-type') ?? '').startsWith('image/')) return null;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 2000) return null;
  try {
    const meta = await sharp(buf).metadata();
    if (!meta.width || !meta.height) return null;
    return { ...found, buf, width: meta.width, height: meta.height };
  } catch {
    return null;
  }
}

const squareish = (i: Picked) => Math.abs(i.width / i.height - 1) < 0.03;
/** Bigger is better; square artwork beats photos / scans with borders. */
const score = (i: Picked) => Math.min(i.width, i.height) * (squareish(i) ? 1 : 0.6);

/** Try sources in order; stop at the first clean 1200px square, otherwise keep the best one seen. */
async function pick(candidates: (() => Promise<Found | null>)[]): Promise<Picked | null> {
  let best: Picked | null = null;
  for (const next of candidates) {
    const found = await next();
    if (!found) continue;
    const img = await fetchImage(found);
    if (!img) continue;
    if (!best || score(img) > score(best)) best = img;
    if (squareish(img) && Math.min(img.width, img.height) >= 1200) break;
  }
  return best;
}

async function findCover(p: Product): Promise<Picked | null> {
  const artist = p.coverQuery?.artist ?? p.artist;
  const title = p.coverQuery?.title ?? p.title;
  if (MUSIC.has(p.category)) {
    return pick([
      () => fromCoverArtArchive(artist, title),
      () => fromItunes(artist, title, 'album'),
      () => fromDiscogs(artist, title),
    ]);
  }
  if (FILM.has(p.category)) {
    const kind = p.coverQuery?.tmdb ?? (p.category === 'tv-series' ? 'tv' : 'movie');
    // The iTunes Search API no longer returns films, so posters come from TMDB only.
    return pick([() => fromTmdb(title, kind, kind === 'movie' ? p.year : undefined)]);
  }
  return null;
}

async function main() {
  await loadEnv();
  if (process.env.COVERS_CONTACT) UA = `lost-art-store-covers/1.0 ( ${process.env.COVERS_CONTACT} )`;
  let manifest: Manifest;
  try {
    manifest = JSON.parse(await readFile(MANIFEST, 'utf8')) as Manifest;
  } catch {
    manifest = { note: '', covers: {} };
  }
  manifest.note =
    'Written by npm run covers. One entry per product: where the official cover came from and its licence note.';

  const todo = products.filter((p) => (!only || p.slug === only) && !p.coverQuery?.skip);
  const results = { saved: [] as string[], kept: [] as string[], missing: [] as string[], skipped: [] as string[] };
  console.log(
    `covers: checking ${todo.length} products${process.env.TMDB_API_KEY ? '' : ' (no TMDB_API_KEY — films and TV keep their placeholder)'}`,
  );

  for (const p of todo) {
    if (!MUSIC.has(p.category) && !FILM.has(p.category)) {
      results.skipped.push(p.slug);
      continue;
    }
    const dir = path.join(COVERS_DIR, p.slug);
    const existing = existsSync(dir) ? (await readdir(dir)).find((n) => /^front\./i.test(n)) : undefined;
    const ours = manifest.covers[p.slug];
    if (existing && (!ours || !FORCE)) {
      // a manual file, or one we already fetched
      results.kept.push(p.slug + (ours ? '' : ' (manual)'));
      continue;
    }
    const found = await findCover(p);
    if (!found) {
      results.missing.push(p.slug);
      console.log(`  · ${p.slug}: nothing found`);
      continue;
    }
    if (DRY) {
      console.log(`  ? ${p.slug}: ${found.source} ${found.width}×${found.height} ${found.url}`);
      continue;
    }
    const dest = path.join(dir, 'front.jpg');
    {
      await mkdir(dir, { recursive: true });
      await writeFile(dest, found.buf);
      manifest.covers[p.slug] = {
        file: `/covers/${p.slug}/front.jpg`,
        source: found.source,
        sourceUrl: found.sourceUrl,
        ...(found.sourceId ? { sourceId: found.sourceId } : {}),
        license: LICENSES[found.source],
        fetchedAt: new Date().toISOString(),
      };
      results.saved.push(p.slug);
      console.log(`  ✓ ${p.slug}: ${found.source} ${found.width}×${found.height}`);
    }
  }

  if (!DRY) {
    manifest.covers = Object.fromEntries(Object.entries(manifest.covers).sort(([a], [b]) => a.localeCompare(b)));
    await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
  }
  console.log(
    `covers: ${results.saved.length} saved, ${results.kept.length} kept, ${results.missing.length} not found, ${results.skipped.length} need owner photos`,
  );
  if (results.missing.length) console.log(`  not found (placeholder shown): ${results.missing.join(', ')}`);
  if (results.skipped.length) console.log(`  owner photos needed: ${results.skipped.join(', ')}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
