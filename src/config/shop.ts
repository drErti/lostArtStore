/**
 * Shop settings — the only file the owner needs to touch for contacts,
 * shipping prices and the Instagram follower count.
 * Anything marked PLACEHOLDER must be filled in before launch.
 */

export type CountryCode = 'XK' | 'AL' | 'MK';

export const shop = {
  name: 'Lost Art Store',
  /** Public site URL, used for canonical links, Open Graph and JSON-LD. */
  url: 'https://lostartstore.vercel.app', // change when you move to your own domain
  email: '[YOUR EMAIL]', // PLACEHOLDER
  /** International format, digits only (no +, no spaces), e.g. 38344123456. Empty = WhatsApp asks for a contact. */
  whatsapp: '', // PLACEHOLDER — e.g. '38344123456'
  phoneDisplay: '[YOUR PHONE]', // PLACEHOLDER — shown on the checkout page
  instagram: {
    handle: 'lostartstore',
    url: 'https://www.instagram.com/lostartstore/',
    dm: 'https://ig.me/m/lostartstore',
    /** Shown in “04 — Shipping & the crew”. Update by hand from Instagram. */
    followers: 9528,
  },
  threads: { handle: 'lostartstore', url: 'https://www.threads.net/@lostartstore' },
  currency: 'EUR',
  currencySymbol: '€',
  shipping: {
    XK: { price: 0, label: { sq: 'Kosovë', en: 'Kosovo' } },
    AL: { price: 3, label: { sq: 'Shqipëri', en: 'Albania' } },
    MK: { price: 3, label: { sq: 'Maqedoni e Veriut', en: 'North Macedonia' } },
  } satisfies Record<CountryCode, { price: number; label: { sq: string; en: string } }>,
  /** Typical delivery times shown on /shipping. */
  deliveryDays: { XK: '1–3', AL: '2–5', MK: '2–5' } satisfies Record<CountryCode, string>, // PLACEHOLDER — confirm with your courier
  foundedYear: 2026,
} as const;

export const shippingPrice = (country: CountryCode): number => shop.shipping[country].price;

export const isPlaceholder = (value: string): boolean => value === '' || /^\[.*\]$/.test(value);
