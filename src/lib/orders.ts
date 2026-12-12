/**
 * Cash-on-delivery orders. There is no payment and no backend yet:
 * `submitOrder` keeps a copy in this browser and is the one place to plug in
 * a real endpoint (email service, Google Sheet, Supabase, Shopify draft order…).
 */
import type { Product } from '../data/products';
import { shop, shippingPrice, type CountryCode } from '../config/shop';
import { formatLabel, price } from './format';
import { tx } from './i18nText';

export interface OrderForm {
  name: string;
  phone: string;
  country: CountryCode;
  city: string;
  address: string;
  note: string;
}

export interface Order {
  id: string;
  createdAt: string;
  lang: string;
  form: OrderForm;
  lines: { slug: string; artist: string; title: string; format: string; price: number }[];
  subtotal: number;
  shipping: number;
  total: number;
}

export const emptyForm: OrderForm = { name: '', phone: '', country: 'XK', city: '', address: '', note: '' };

export function makeOrderId(now = Date.now()): string {
  return `LAS-${now.toString(36).slice(-5).toUpperCase()}`;
}

export function buildOrder(items: Product[], form: OrderForm, lang: string, id = makeOrderId()): Order {
  const subtotal = items.reduce((s, p) => s + p.price, 0);
  const shipping = shippingPrice(form.country);
  return {
    id,
    createdAt: new Date().toISOString(),
    lang,
    form,
    lines: items.map((p) => ({
      slug: p.slug,
      artist: p.artist,
      title: p.title,
      format: formatLabel(p, lang),
      price: p.price,
    })),
    subtotal,
    shipping,
    total: subtotal + shipping,
  };
}

export interface MessageLabels {
  header: string;
  shipping: string;
  total: string;
  name: string;
  phone: string;
  address: string;
  note: string;
  pay: string;
  free: string;
}

/** Plain-text order for Instagram DM / WhatsApp. Empty fields are left out. */
export function buildOrderMessage(order: Order, l: MessageLabels): string {
  const f = order.form;
  const country = tx(shop.shipping[f.country].label, order.lang);
  const lines = [
    l.header,
    '',
    ...order.lines.map((x) => `• ${x.artist} - ${x.title} (${x.format}) - ${price(x.price)}`),
    '',
    `${l.shipping}: ${order.shipping === 0 ? l.free : price(order.shipping)} (${country})`,
    `${l.total}: ${price(order.total)}`,
    l.pay,
    '',
    f.name ? `${l.name}: ${f.name}` : null,
    f.phone ? `${l.phone}: ${f.phone}` : null,
    f.address || f.city ? `${l.address}: ${[f.address, f.city, country].filter(Boolean).join(', ')}` : null,
    f.note ? `${l.note}: ${f.note}` : null,
    '',
    `#${order.id}`,
  ];
  return lines
    .filter((x): x is string => x !== null)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n');
}

export const whatsappUrl = (text: string) =>
  shop.whatsapp
    ? `https://wa.me/${shop.whatsapp}?text=${encodeURIComponent(text)}`
    : `https://wa.me/?text=${encodeURIComponent(text)}`;

const STORE_KEY = 'las-orders';

/**
 * TODO backend: send the order to the shop (POST to your API, an email service or a form endpoint).
 * Until then the order is kept in this browser only and the customer is asked to confirm by message.
 */
export async function submitOrder(order: Order): Promise<boolean> {
  try {
    const prev = JSON.parse(localStorage.getItem(STORE_KEY) ?? '[]') as Order[];
    localStorage.setItem(STORE_KEY, JSON.stringify([order, ...prev].slice(0, 20)));
  } catch {
    /* storage full or blocked - the order still shows on screen */
  }
  return true;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}
