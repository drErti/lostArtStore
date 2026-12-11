# Placeholders — fill in before launch / Plotëso para hapjes

Everything below is invented or missing. Search the code for `PLACEHOLDER` to find each one.
Gjithçka më poshtë është e shpikur ose mungon. Kërko `PLACEHOLDER` në kod për t'i gjetur.

## Shop details — `src/config/shop.ts`

| Field                 | Now                                  | What to put                                                            |
| --------------------- | ------------------------------------ | ---------------------------------------------------------------------- |
| `email`               | `[YOUR EMAIL]`                       | The shop's contact email                                               |
| `whatsapp`            | empty (WhatsApp asks who to send to) | Number, digits only, e.g. `38344123456`                                |
| `phoneDisplay`        | `[YOUR PHONE]`                       | Phone shown on checkout                                                |
| `url`                 | `https://lostartstore.vercel.app`    | Change if you move to your own domain (sitemap, canonical, Open Graph) |
| `deliveryDays`        | XK 1–3, AL 2–5, MK 2–5               | Confirm with your courier                                              |
| `instagram.followers` | 9450                                 | Update by hand from Instagram                                          |
| `shipping` prices     | XK 0€, AL 3€, MK 3€                  | From the brief — confirm                                               |

## Prices — `src/data/products.ts`

Only Hypnotize (35€), Love Deluxe (37€), Stillmatic (13€), Wish You Were Here (13€) and the Kenwood P-78 (90€) come from the design.
These are invented:

| Product                               | Price                                         |
| ------------------------------------- | --------------------------------------------- |
| Fleetwood Mac — Rumours               | 28€                                           |
| Daft Punk — Random Access Memories    | 45€                                           |
| Massive Attack — Mezzanine (CD)       | 12€                                           |
| Nirvana — Nevermind (cassette)        | 15€                                           |
| Michael Jackson — Thriller (cassette) | 9€                                            |
| Pulp Fiction (Blu-ray)                | 10€                                           |
| Spirited Away (DVD)                   | 8€                                            |
| The Sopranos — complete series        | 60€                                           |
| Twin Peaks — box set                  | 40€                                           |
| In the Mood for Love (Criterion)      | 32€                                           |
| Seven Samurai (Criterion)             | 35€                                           |
| BTS — Map of the Soul: 7              | 25€                                           |
| NewJeans — Get Up                     | 22€                                           |
| Last Night a DJ Saved My Life (book)  | 18€                                           |
| Vintage matchday programme            | 8€ — replace with a real programme from stock |
| Sony CDP-XE270 CD player              | 45€                                           |

The whole catalogue beyond the five design pieces is sample stock: swap it for what is really in the crates.

## Product data

- **Stillmatic** condition `like-new` and **Wish You Were Here** condition `good` — guessed, confirm.
- **Love Deluxe** is _in stock_: the home board shows it sold, the product board shows it available. Set `stock: 'sold'` if it has gone.

## Photos

- **No owner photos yet.** Every product needs your own photos in `public/products/<slug>/` (`front.jpg`, `back.jpg`, `spine.jpg`, `seal.jpg` or `label.jpg`). Until then the back/spine/seal thumbnails show designed placeholders. Never use photos from the Instagram account.
- **Official covers found (11):** music only, from Cover Art Archive and iTunes — see `src/data/cover-manifest.json` for source and licence notes.
- **No cover (shows the designed fallback sleeve):**
  - Films / TV / Criterion (6): Pulp Fiction, Spirited Away, The Sopranos, Twin Peaks, In the Mood for Love, Seven Samurai — add `TMDB_API_KEY` to `.env` and run `npm run covers`, or drop your own `front.jpg` in `public/products/<slug>/`.
  - Books, programme and electronics (4): Last Night a DJ Saved My Life, matchday programme, Kenwood P-78, Sony CDP-XE270 — these need your own photos.
- **Low resolution** (see `LOW_RES_IMAGES.md`): Hypnotize 600×603, Love Deluxe 1200×1186. Replace with a better scan or photo.

## Backend (not built — no payment, no server)

- `src/lib/orders.ts` → `submitOrder`: orders are only kept in the customer's browser. Hook it to email / Formspree / Google Sheet / Supabase so you actually receive them. Until then rely on the **Instagram DM** and **WhatsApp** buttons on checkout.
- `src/store/notify.ts` → `sendNotifyRequest`: “Notify me” requests are only stored in the customer's browser.

## Notes

- **React Router v6** (as the brief asked): `npm audit` reports advisories that are only fixed in v7 (open redirect with backslash paths, a `matchPath` ReDoS). Low risk for this site; upgrade to v7 when convenient.
- **Open Graph image** (`public/og.jpg`) uses Impact instead of Big Shoulders, because the image tool can't load the web font. Replace it with a designed image if you prefer.
- Colour contrast of grey text (`#8F887B`) and pink on the dark background passes WCAG AA — no change needed.
