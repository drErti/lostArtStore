# Lost Art Store — build plan

Source of truth: `design-reference/` (extracted from the Claude Design bundle):
`home-desktop.html`, `product-desktop.html`, `home-mobile.html`, `logo.svg`, `grain.png`,
`Lost_Art_Store_original_bundle.html`. Run `npm run design` to view the original boards
at http://localhost:5180.

## File tree

```
src/
  main.tsx, App.tsx               router, providers, lazy routes, page transition
  config/shop.ts                  shipping, contacts, followers, placeholders
  data/products.ts                seed catalog (mockup items + extras, PLACEHOLDER prices)
  data/categories.ts              the nine crates
  data/cover-manifest.json        provenance from `npm run covers`
  data/image-manifest.json        processed variants + blur placeholders (sharp)
  lib/catalog.ts                  data-source boundary (swap for CMS/Shopify/Supabase)
  lib/filters.ts                  shop filters <-> URL
  lib/format.ts, seo.ts, orders.ts, sound.ts, useReducedMotion.ts, i18nText.ts
  store/cart.ts, notify.ts, settings.ts, ui.ts   Zustand (+persist)
  i18n/index.ts, sq.ts, en.ts     Albanian default, English
  components/
    discs/  Vinyl, DiscLP, DiscCD, Sheen, Tonearm, Cassette, FilmCase, TickDot
    layout/ Header, Footer, FooterCompact, MobileMenu, Grain, SmoothScroll,
            PageTransition, ScrollProgress, Cursor, SearchOverlay, Settings
    CrateCard, SoldStamp, Cover, CoverPlaceholder, Lightbox, CartDrawer,
    FlyToCart, FlipCounter, TapeCounter, Toasts, Icons, Eyebrow
  pages/  Home (+ sections/Hero, Marquee, NewIn, Formats, HiFi, Stats),
          Shop, Product, Checkout, Shipping, ConditionPricing, NotFound, Styleguide
scripts/
  fetch-covers.ts                 MusicBrainz/CAA -> iTunes -> TMDB (key) -> Discogs (token)
  process-images.ts               sharp: AVIF/WebP/JPEG 400/800/1200, blur, lowRes report
  serve-design.mjs                static server for the reference boards
```

## Data model

```ts
Product {
  slug, title, artist, category: CategorySlug, format: FormatSlug,
  condition: 'sealed' | 'like-new' | 'good' | 'fair',
  price: number, stock: 'in_stock' | 'sold',
  disc: 'lp' | 'cd' | 'cassette' | 'case' | 'none', label?: string (LP label colour),
  coverKind: 'square' | 'poster',
  note?, conditionText?, description?: { sq, en }, specs?: [{ label, value }],
  year?, addedAt, photos?: ('front'|'back'|'spine'|'seal'|'extra-*')[]
}
```

## Animations (physical media only, all with reduced-motion fallbacks)

1. Intro: logo record drops onto platter, spins up, tonearm swings in + lowers, H1 lines rise from masks, outline words drawn.
2. Hero scroll (GSAP ScrollTrigger): tonearm tracks across grooves with scroll, record parallax; sheen follows mouse.
3. Crate cards: disc slides 12% + 120°, keeps spinning on hover, 3D sleeve tilt (≤6°), touch peek on view, CD hue shift.
4. Sold! stamp lands like a rubber stamp (1.6 → 1, overshoot, shake).
5. Marquee: scroll-velocity speed + reverse on scroll-up (scratch); tick-dot records spin.
6. Format rows: matching media slides in from the right and spins; rows pulled from the crate on scroll (GSAP).
7. Add to cart: disc flies in an arc to the cart, mechanical flip counter, cart icon spin.
8. Page transition: black record with spindle hole grows from centre (clip-path), opens on the new page (≤ 600ms).
9. Scroll progress: mini record bottom-right, groove ring fills, mini tonearm moves inward; click = top.
10. Custom cursor: spinning record; PLAY on links, DIG on product cards.
11. Stats count up like a tape counter.
12. Footer: outline “Keep digging.” fills left→right on hover; footer record spins faster in view.
13. Optional sound (off): synthesized needle drop + crackle (WebAudio, 0 KB of assets).
