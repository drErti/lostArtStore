import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useCatalog } from '../lib/catalog';
import { cardImage } from '../lib/images';
import { formatLabel, price } from '../lib/format';
import { tx } from '../lib/i18nText';
import { useSeo } from '../lib/seo';
import {
  buildOrder,
  buildOrderMessage,
  copyText,
  emptyForm,
  makeOrderId,
  submitOrder,
  whatsappUrl,
  type MessageLabels,
  type Order,
  type OrderForm,
} from '../lib/orders';
import { needleDrop } from '../lib/sound';
import { useCart } from '../store/cart';
import { useUI } from '../store/ui';
import { shop, type CountryCode } from '../config/shop';
import { Cover, SIZES } from '../components/Cover';
import { Field } from '../components/layout/Overlays';
import { ArrowIcon, InstagramIcon, WhatsAppIcon } from '../components/Icons';
import { FooterCompact } from '../components/layout/Footer';
import { LogoRecord } from '../components/discs/Discs';

const COUNTRIES: CountryCode[] = ['XK', 'AL', 'MK'];
type Errors = Partial<Record<keyof OrderForm, string>>;

export default function Checkout() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const reduced = useReducedMotion();
  const lines = useCart((s) => s.lines);
  const remove = useCart((s) => s.remove);
  const { products } = useCatalog();
  const items = useMemo(
    () => lines.map((l) => products.find((p) => p.slug === l.slug)).filter((p) => p !== undefined),
    [lines, products],
  );
  const available = items.filter((p) => p.stock === 'in_stock');
  const soldInCart = items.filter((p) => p.stock === 'sold');
  const [form, setForm] = useState<OrderForm>(emptyForm);
  const [errors, setErrors] = useState<Errors>({});
  const [placed, setPlaced] = useState<{ order: Order; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [orderId] = useState(() => makeOrderId());

  useSeo({
    title: `${t('checkout.title')} - Lost Art Store`,
    description: t('checkout.intro'),
    path: '/checkout',
    noindex: true,
  });

  const labels: MessageLabels = {
    header: t('checkout.messageHeader'),
    shipping: t('checkout.messageShipping'),
    total: t('checkout.messageTotal'),
    name: t('checkout.messageName'),
    phone: t('checkout.messagePhone'),
    address: t('checkout.messageAddress'),
    note: t('checkout.messageNote'),
    pay: t('checkout.messagePay'),
    free: t('checkout.free'),
  };
  const draft = buildOrder(available, form, lang, orderId);
  const message = buildOrderMessage(draft, labels);

  const set = <K extends keyof OrderForm>(key: K, value: OrderForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = (): boolean => {
    const next: Errors = {};
    if (form.name.trim().length < 2) next.name = t('checkout.fieldRequired');
    if (form.phone.replace(/[^\d]/g, '').length < 6) next.phone = t('checkout.fieldPhone');
    if (!form.city.trim()) next.city = t('checkout.fieldRequired');
    if (form.address.trim().length < 3) next.address = t('checkout.fieldRequired');
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) document.getElementById(`co-${first}`)?.focus();
    return !first;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!available.length || busy || !validate()) return;
    setBusy(true);
    const order = buildOrder(available, form, lang, orderId);
    await submitOrder(order);
    needleDrop();
    setPlaced({ order, message: buildOrderMessage(order, labels) });
    available.forEach((p) => remove(p.slug));
    setBusy(false);
    window.scrollTo({ top: 0 });
  };

  const sendInstagram = async () => {
    const ok = await copyText(message);
    if (ok) useUI.getState().toast(t('checkout.copied'), 'pink');
    window.open(shop.instagram.dm, '_blank', 'noopener');
  };

  /* ---------------- success ---------------- */
  if (placed) {
    const { order } = placed;
    return (
      <>
        <main id="main">
          <section className="mx-auto flex max-w-page flex-col items-start gap-6 px-5 pb-24 pt-14 md:px-16 md:pt-24">
            <LogoRecord className="relative h-28 w-28 md:h-36 md:w-36" />
            <p className="eyebrow">
              {t('checkout.eyebrow')} · #{order.id}
            </p>
            <h1 className="display m-0 text-[64px] font-black leading-[1.12] md:text-[clamp(72px,9vw,128px)]">
              {t('checkout.successTitle')}
            </h1>
            <p className="m-0 max-w-[560px] text-[15px] leading-[1.6] text-sand">
              {t('checkout.successBody', {
                name: order.form.name.split(' ')[0],
                id: order.id,
                phone: order.form.phone,
              })}
            </p>
            <p className="m-0 font-hand text-[28px] text-pink md:text-[32px]">{t('checkout.successSend')}</p>
            <div className="flex flex-wrap gap-3">
              <a
                href={whatsappUrl(placed.message)}
                target="_blank"
                rel="noreferrer"
                className="btn-pink display inline-flex h-14 items-center gap-3 rounded-[28px] px-7 text-[20px] font-black tracking-e06 no-underline"
              >
                <WhatsAppIcon size={18} /> {t('checkout.whatsapp')}
              </a>
              <Link
                to="/shop"
                className="btn-ghost inline-flex h-14 items-center gap-2.5 rounded-[28px] border border-hair-30 px-6 text-[12px] uppercase tracking-e14 no-underline"
              >
                {t('cart.emptyCta')} <ArrowIcon size={16} />
              </Link>
            </div>
          </section>
        </main>
        <FooterCompact />
      </>
    );
  }

  /* ---------------- empty ---------------- */
  if (!items.length) {
    return (
      <>
        <main id="main">
          <section className="mx-auto flex max-w-page flex-col items-start gap-6 px-5 pb-24 pt-14 md:px-16 md:pt-24">
            <p className="eyebrow">{t('checkout.eyebrow')}</p>
            <h1 className="display m-0 text-[56px] font-black leading-[1.12] md:text-[clamp(64px,8vw,112px)]">
              {t('checkout.emptyTitle')}
            </h1>
            <p className="m-0 max-w-[480px] text-[15px] leading-[1.6] text-sand">{t('cart.empty')}</p>
            <Link
              to="/shop"
              className="btn-pink display inline-flex items-center gap-3 rounded-[32px] px-8 py-[18px] text-[22px] font-black tracking-e06 no-underline"
            >
              {t('cart.emptyCta')} <ArrowIcon size={20} strokeWidth={2.4} />
            </Link>
          </section>
        </main>
        <FooterCompact />
      </>
    );
  }

  /* ---------------- form ---------------- */
  return (
    <>
      <main id="main">
        <section
          className="mx-auto max-w-page px-5 pb-20 pt-10 md:px-16 md:pb-28 md:pt-16"
          aria-labelledby="checkout-title"
        >
          <div className="mb-10 flex flex-col gap-3 md:mb-14 md:gap-4">
            <p className="eyebrow">{t('checkout.eyebrow')}</p>
            <h1
              id="checkout-title"
              className="display m-0 text-[60px] font-black leading-[1.12] md:text-[clamp(72px,9vw,128px)]"
            >
              {t('checkout.title')}
            </h1>
            <p className="m-0 max-w-[620px] text-[14px] leading-[1.6] text-sand md:text-[15px]">
              {t('checkout.intro')}
            </p>
          </div>

          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-20">
            <motion.form
              onSubmit={submit}
              noValidate
              className="flex flex-col gap-5"
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label={t('checkout.name')} error={errors.name}>
                  <input
                    id="co-name"
                    className="input"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => set('name', e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                    required
                  />
                </Field>
                <Field label={t('checkout.phone')} error={errors.phone}>
                  <input
                    id="co-phone"
                    className="input"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+383 4x xxx xxx"
                    value={form.phone}
                    onChange={(e) => set('phone', e.target.value)}
                    aria-invalid={Boolean(errors.phone)}
                    required
                  />
                </Field>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label={t('checkout.country')}>
                  <select
                    id="co-country"
                    className="input"
                    autoComplete="country"
                    value={form.country}
                    onChange={(e) => set('country', e.target.value as CountryCode)}
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {tx(shop.shipping[c].label, lang)} -{' '}
                        {shop.shipping[c].price === 0 ? t('checkout.free') : `+${price(shop.shipping[c].price)}`}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label={t('checkout.city')} error={errors.city}>
                  <input
                    id="co-city"
                    className="input"
                    autoComplete="address-level2"
                    value={form.city}
                    onChange={(e) => set('city', e.target.value)}
                    aria-invalid={Boolean(errors.city)}
                    required
                  />
                </Field>
              </div>
              <Field label={t('checkout.address')} error={errors.address}>
                <input
                  id="co-address"
                  className="input"
                  autoComplete="street-address"
                  value={form.address}
                  onChange={(e) => set('address', e.target.value)}
                  aria-invalid={Boolean(errors.address)}
                  required
                />
              </Field>
              <Field label={t('checkout.note')}>
                <textarea
                  id="co-note"
                  className="input"
                  rows={3}
                  placeholder={t('checkout.notePlaceholder')}
                  value={form.note}
                  onChange={(e) => set('note', e.target.value)}
                />
              </Field>

              <button
                type="submit"
                disabled={busy || !available.length}
                className="btn-pink display mt-2 flex h-16 w-full cursor-pointer items-center justify-center gap-3 rounded-[32px] border-0 text-[20px] font-black tracking-e06 disabled:cursor-not-allowed disabled:opacity-50 md:text-[24px]"
              >
                {t('checkout.place')} · {price(draft.total)}
              </button>

              <div className="mt-3 flex items-center gap-4 text-[11px] uppercase tracking-e14 text-ash">
                <span className="h-px flex-1 bg-hair-14" aria-hidden="true" />
                {t('checkout.or')}
                <span className="h-px flex-1 bg-hair-14" aria-hidden="true" />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={sendInstagram}
                  disabled={!available.length}
                  className="btn-ghost flex h-[52px] cursor-pointer items-center justify-center gap-2.5 rounded-[26px] border border-hair-30 bg-transparent px-4 text-[11px] uppercase tracking-e14 text-cream disabled:opacity-50 md:text-[12px]"
                >
                  <InstagramIcon /> {t('checkout.instagram')}
                </button>
                <a
                  href={available.length ? whatsappUrl(message) : undefined}
                  target="_blank"
                  rel="noreferrer"
                  aria-disabled={!available.length}
                  className="btn-ghost flex h-[52px] items-center justify-center gap-2.5 rounded-[26px] border border-hair-30 px-4 text-[11px] uppercase tracking-e14 no-underline md:text-[12px]"
                >
                  <WhatsAppIcon /> {t('checkout.whatsapp')}
                </a>
              </div>
            </motion.form>

            {/* ---- summary ---- */}
            <aside
              className="flex flex-col border border-hair-14 bg-night-2 lg:sticky lg:top-28"
              aria-labelledby="summary-title"
            >
              <h2
                id="summary-title"
                className="display m-0 border-b border-hair-12 px-6 py-5 text-[30px] font-black leading-none"
              >
                {t('checkout.summary')}
              </h2>
              <ul className="m-0 list-none p-0">
                {items.map((p) => {
                  const sold = p.stock === 'sold';
                  return (
                    <li
                      key={p.slug}
                      className={`flex items-center gap-4 border-b border-hair-12 px-6 py-4 ${sold ? 'opacity-60' : ''}`}
                    >
                      <div className={`w-16 flex-none ${sold ? 'sleeve-sold' : ''}`}>
                        <Cover product={p} image={cardImage(p)} alt="" sizes={SIZES.mini} />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="text-[10px] uppercase tracking-e12 text-ash">{formatLabel(p, lang)}</span>
                        <Link
                          to={`/product/${p.slug}`}
                          className="display truncate text-[20px] font-extrabold leading-none no-underline"
                        >
                          {p.title}
                        </Link>
                        <span className="truncate text-[12px] text-sand">{sold ? t('product.sold') : p.artist}</span>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className={`display text-[22px] font-extrabold ${sold ? 'text-ash line-through' : ''}`}>
                          {price(p.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => remove(p.slug)}
                          className="cursor-pointer border-0 bg-transparent p-0 text-[10px] uppercase tracking-e12 text-stone underline underline-offset-4 hover:text-pink"
                        >
                          {t('common.remove')}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <dl className="m-0 flex flex-col gap-2 px-6 py-5 text-[13px]">
                <div className="flex justify-between">
                  <dt className="uppercase tracking-e12 text-ash">{t('checkout.subtotal')}</dt>
                  <dd className="m-0">{price(draft.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="uppercase tracking-e12 text-ash">
                    {t('checkout.shipping')} · {tx(shop.shipping[form.country].label, lang)}
                  </dt>
                  <dd className="m-0">{draft.shipping === 0 ? t('checkout.free') : `+${price(draft.shipping)}`}</dd>
                </div>
                <div className="mt-2 flex items-baseline justify-between border-t border-hair-14 pt-4">
                  <dt className="uppercase tracking-e14 text-sand">{t('checkout.total')}</dt>
                  <dd className="display m-0 text-[48px] font-black leading-none" aria-live="polite">
                    {price(draft.total)}
                  </dd>
                </div>
              </dl>
              {soldInCart.length > 0 && (
                <div className="flex items-center justify-between gap-3 border-t border-hair-12 px-6 py-4 text-[12px] text-sand">
                  <span>{t('product.sold')}</span>
                  <button
                    type="button"
                    onClick={() => soldInCart.forEach((p) => remove(p.slug))}
                    className="cursor-pointer border-0 bg-transparent p-0 text-[11px] uppercase tracking-e12 text-stone underline underline-offset-4 hover:text-pink"
                  >
                    {t('common.remove')}
                  </button>
                </div>
              )}
            </aside>
          </div>
        </section>
      </main>
      <FooterCompact />
    </>
  );
}
