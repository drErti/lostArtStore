# Lost Art Store

Dyqan online për pllaka, CD, kaseta, filma dhe elektronikë — Kosovë.
Online record & film store — Kosovo.

React 18 · TypeScript (strict) · Vite · React Router 6 · Tailwind · Framer Motion · Zustand · react-i18next · sharp

- [Shqip](#shqip)
- [English](#english)

---

## Shqip

### Nisja

```bash
npm install
npm run dev        # http://localhost:5190
npm run build      # përpunon fotot, shkruan sitemap-in, kontrollon TypeScript dhe ndërton në dist/
npm run preview    # shiko build-in në http://localhost:4190
```

Faqja hapet në shqip. Butoni **SQ / EN** në header ndërron gjuhën (zgjedhja ruhet në shfletues).

### Si shtohet një produkt

1. Hap `src/data/products.ts`, kopjo një bllok ekzistues dhe ndrysho fushat:
   - `slug` — unik, me shkronja të vogla dhe viza (`sade-love-deluxe`). Bëhet adresa `/product/<slug>`.
   - `title`, `artist`, `category` (`vinyl`, `cds`, `cassettes`, `films`, `tv-series`, `criterion`, `kpop`, `books`, `electronics`)
   - `format`, `condition` (`sealed`, `like-new`, `good`, `fair`), `price` (në €), `stock` (`in_stock` ose `sold`)
   - `disc` — çfarë del nga kopertina: `lp`, `cd`, `cassette`, `case` ose `none`; `label` — ngjyra e etiketës së pllakës
   - opsionale: `conditionText`, `note` (shënimi me dorë), `description`, `specs`, `year`, `fresh: true` (shfaqet te “01 — Të rejat”)
2. Fotot e tua vendosi në `public/products/<slug>/`:
   `front.jpg`, `back.jpg`, `spine.jpg`, `seal.jpg` (ose `label.jpg`, `detail.jpg`, `extra-1.jpg` …).
   Kurrë mos merr foto nga Instagrami — përdor vetëm fotot e tua.
3. `npm run images` (ose thjesht `npm run build`) i kthen në AVIF/WebP/JPEG 400/800/1200 px.
4. Kur një copë shitet, ndrysho `stock: 'sold'`. Del vula “Shitur!” dhe butoni “Më lajmëro”.

### Kopertinat zyrtare — `npm run covers`

Skripta kërkon kopertinën zyrtare për çdo produkt pa kopertinë:
muzika → MusicBrainz + Cover Art Archive (1 kërkesë në sekondë), pastaj iTunes, pastaj Discogs;
filmat dhe serialet → TMDB (vetëm me `TMDB_API_KEY`). Ruhen në `public/covers/<slug>/front.jpg` dhe burimi + licenca shkruhen në `src/data/cover-manifest.json`.

- Për postera filmash/serialesh nga TMDB: kopjo `.env.example` në `.env` dhe vendos `TMDB_API_KEY=` (çelës falas nga themoviedb.org).
- `DISCOGS_TOKEN` është opsional. `COVERS_CONTACT` (email ose URL) i shtohet User-Agent-it për MusicBrainz.
- Skripta **nuk e mbishkruan kurrë** një skedar që e ke vendosur vetë. `--force` rimerr vetëm ato që i ka shkarkuar vetë; `--only <slug>` një produkt; `--dry` vetëm shfaq.
- Imazhet nuk zmadhohen kurrë. Ato nën 1200 px shënohen te `LOW_RES_IMAGES.md`.
- Pa imazh, faqja tregon një kopertinë rezervë të dizajnuar (titulli + pllaka).

### Cilësimet e dyqanit — `src/config/shop.ts`

Email, WhatsApp (vetëm shifra, p.sh. `38344123456`), telefoni, domeni, Instagram/Threads, numri i ndjekësve,
çmimet e dërgesës (Kosovë 0€, Shqipëri/Maqedoni e Veriut +3€) dhe ditët e dorëzimit. Çdo gjë e shënuar `PLACEHOLDER` duhet plotësuar — shih `PLACEHOLDERS.md`.

### Ngjyra kryesore (accent), rrotullimi dhe kokrriza

- Tri ngjyrat e lejuara janë në `src/store/settings.ts` (`ACCENTS`): `#E0468A` (rozë, parazgjedhje), `#3BB34E`, `#F2A33A`.
  Për të ndryshuar parazgjedhjen, ndrysho `accent:` te `useSettings`. Ngjyra kalon si variabël CSS `--pink`, ndaj ndryshon kudo njëherësh.
- `spin` (pllakat rrotullohen) dhe `grain` (kokrriza e filmit) janë gjithashtu atje. Vizitorët i ndryshojnë te footer-i ose menyja në celular.
- Tokenët e dizajnit (ngjyrat, fontet, hijet) janë në `tailwind.config.ts`; stilet e pllakave në `src/styles/index.css`. Të gjitha shihen te `/styleguide`.

### Porositë

Pa pagesë online: **paguhet në dorëzim**. Në `/checkout` klienti plotëson emrin, telefonin, shtetin, qytetin, adresën dhe shënimin,
ose dërgon porosinë me **Instagram DM** (teksti kopjohet) ose **WhatsApp** (teksti plotësohet vetë).
Ende nuk ka backend: `submitOrder` në `src/lib/orders.ts` dhe `sendNotifyRequest` në `src/store/notify.ts` janë vendet ku lidhet një shërbim (email, Formspree, Google Sheet, Supabase…).

### Publikimi

- **Vercel**: importo repo-n. Build command `npm run build`, output `dist`. `vercel.json` i dërgon të gjitha rrugët te `index.html`.
- **Netlify**: build command `npm run build`, publish directory `dist`. `public/_redirects` bën të njëjtën gjë.
- Para publikimit ndrysho `url` te `src/config/shop.ts` me domenin e vërtetë (përdoret për sitemap, canonical dhe Open Graph).
- `npm run icons` rikrijon ikonat dhe `public/og.jpg` nga `public/logo.svg`.

---

## English

### Getting started

```bash
npm install
npm run dev        # http://localhost:5190
npm run build      # processes photos, writes the sitemap, type-checks and builds to dist/
npm run preview    # serve the build on http://localhost:4190
```

The site opens in Albanian. The **SQ / EN** button in the header switches language (remembered in the browser).

### Adding a product

1. Open `src/data/products.ts`, copy an existing block and change it:
   - `slug` — unique, lowercase with dashes (`sade-love-deluxe`). It becomes `/product/<slug>`.
   - `title`, `artist`, `category` (`vinyl`, `cds`, `cassettes`, `films`, `tv-series`, `criterion`, `kpop`, `books`, `electronics`)
   - `format`, `condition` (`sealed`, `like-new`, `good`, `fair`), `price` (€), `stock` (`in_stock` or `sold`)
   - `disc` — what slides out of the sleeve: `lp`, `cd`, `cassette`, `case` or `none`; `label` — LP label colour
   - optional: `conditionText`, `note` (the handwritten line), `description`, `specs`, `year`, `fresh: true` (shown in “01 — New in”)
2. Put your own photos in `public/products/<slug>/`:
   `front.jpg`, `back.jpg`, `spine.jpg`, `seal.jpg` (or `label.jpg`, `detail.jpg`, `extra-1.jpg` …).
   Never take photos from the Instagram account — only your own.
3. `npm run images` (or just `npm run build`) turns them into AVIF/WebP/JPEG at 400/800/1200 px.
4. When a piece sells, set `stock: 'sold'`. It gets the “Sold!” stamp and a “Notify me” button.

The catalog sits behind `src/lib/catalog.ts`; to move to a CMS or Shopify later, write a `CatalogSource` and pass it to `setCatalogSource`.

### Official covers — `npm run covers`

Finds an official front cover for every product that has none:
music → MusicBrainz + Cover Art Archive (1 request/second), then iTunes, then Discogs;
films and TV → TMDB (only with `TMDB_API_KEY`). Covers are saved to `public/covers/<slug>/front.jpg`, and their source + licence note go into `src/data/cover-manifest.json`.

- For film/TV posters from TMDB: copy `.env.example` to `.env` and set `TMDB_API_KEY=` (free key from themoviedb.org).
- `DISCOGS_TOKEN` is optional. `COVERS_CONTACT` (an email or URL) is added to the User-Agent MusicBrainz asks for.
- The script **never overwrites** a file you added yourself. `--force` re-fetches only covers it downloaded; `--only <slug>` for one product; `--dry` to preview.
- Images are never upscaled. Anything under 1200 px is listed in `LOW_RES_IMAGES.md`.
- Without an image the site shows a designed fallback sleeve (title + record).

### Shop settings — `src/config/shop.ts`

Email, WhatsApp (digits only, e.g. `38344123456`), phone, domain, Instagram/Threads, follower count,
shipping prices (Kosovo 0€, Albania/North Macedonia +3€) and delivery days. Everything marked `PLACEHOLDER` must be filled in — see `PLACEHOLDERS.md`.

### Accent colour, spin and grain

- The three allowed accents live in `src/store/settings.ts` (`ACCENTS`): `#E0468A` (pink, default), `#3BB34E`, `#F2A33A`.
  Change the default with `accent:` in `useSettings`. It is applied as the CSS variable `--pink`, so it changes everywhere at once.
- `spin` (records rotate) and `grain` (film grain overlay) are there too. Visitors can toggle them in the footer or the mobile menu.
- Design tokens (colours, fonts, shadows) are in `tailwind.config.ts`; record styles in `src/styles/index.css`. See them all at `/styleguide`.

### Orders

No online payment: **cash on delivery**. On `/checkout` the customer fills in name, phone, country, city, address and a note,
or sends the order by **Instagram DM** (the text is copied) or **WhatsApp** (the text is pre-filled).
There is no backend yet: `submitOrder` in `src/lib/orders.ts` and `sendNotifyRequest` in `src/store/notify.ts` are where to plug a service in (email, Formspree, Google Sheet, Supabase…).

### Deploying

- **Vercel**: import the repo. Build command `npm run build`, output `dist`. `vercel.json` rewrites every route to `index.html`.
- **Netlify**: build command `npm run build`, publish directory `dist`. `public/_redirects` does the same.
- Before going live, set `url` in `src/config/shop.ts` to the real domain (used for the sitemap, canonical links and Open Graph).
- `npm run icons` regenerates the app icons and `public/og.jpg` from `public/logo.svg`.

### Scripts

| Command                           | What it does                                                                                  |
| --------------------------------- | --------------------------------------------------------------------------------------------- |
| `npm run dev`                     | Dev server on port 5190                                                                       |
| `npm run build`                   | Images + sitemap, then `tsc -b` and `vite build`                                              |
| `npm run preview`                 | Serve `dist/` on port 4190                                                                    |
| `npm run covers`                  | Fetch official covers, then process images                                                    |
| `npm run images`                  | Process images only (`--force` to redo all)                                                   |
| `npm run icons`                   | App icons + Open Graph image                                                                  |
| `npm run sitemap`                 | `public/sitemap.xml` + `public/robots.txt`                                                    |
| `npm run design`                  | Serve the reference boards on port 5180 (`/home-desktop`, `/product-desktop`, `/home-mobile`) |
| `npm run lint` / `npm run format` | ESLint / Prettier                                                                             |

### Structure

```
src/
  config/shop.ts         shop settings (contacts, shipping, followers)
  data/                  products, categories, image + cover manifests
  lib/                   catalog, filters, images, orders, seo, scroll, sound
  store/                 Zustand: cart, notify, settings, ui
  i18n/                  sq.ts (default), en.ts
  components/            discs, cards, cover, lightbox, layout (header, footer, overlays, effects)
  pages/                 Home, Shop, Product, Checkout, Shipping, ConditionPricing, NotFound, Styleguide
scripts/                 fetch-covers, process-images, make-icons, sitemap, serve-design
design-reference/        the mockup boards this build follows
```

Motion respects `prefers-reduced-motion` (no spinning, fades instead of wipes) and the Spin setting. Scrolling is native; looping animations are CSS / Web Animations on transform and opacity, so they run on the compositor.
