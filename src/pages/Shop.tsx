import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { categories, categoryBySlug, type CategorySlug } from '../data/categories';
import type { Condition } from '../data/products';
import { countByCategory, useCatalog } from '../lib/catalog';
import {
  applyFilters,
  CONDITIONS,
  filtersToParams,
  parseFilters,
  SORTS,
  type ShopFilters,
  type SortKey,
} from '../lib/filters';
import { conditionLabels, formatLabels } from '../lib/format';
import { tx } from '../lib/i18nText';
import { cn } from '../lib/motion';
import { useSeo } from '../lib/seo';
import { CrateCard } from '../components/CrateCard';
import { RowMedia } from '../components/RowMedia';
import { SearchIcon, CloseIcon } from '../components/Icons';
import { Footer } from '../components/layout/Footer';
import NotFound from './NotFound';

export default function Shop() {
  const { category: slug } = useParams();
  const category = categoryBySlug(slug);
  if (slug && !category) return <NotFound />;
  return <ShopView categorySlug={category?.slug} />;
}

function ShopView({ categorySlug }: { categorySlug?: CategorySlug }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const reduced = useReducedMotion();
  const { products } = useCatalog();
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(params, categorySlug), [params, categorySlug]);
  const category = categoryBySlug(categorySlug);
  const counts = useMemo(() => countByCategory(products), [products]);
  const results = useMemo(() => applyFilters(products, filters), [products, filters]);
  const [panelOpen, setPanelOpen] = useState(false);

  const update = (patch: Partial<ShopFilters>) => {
    setParams(filtersToParams({ ...filters, ...patch }), { replace: true, preventScrollReset: true });
  };
  const clear = () =>
    setParams(filters.q ? new URLSearchParams({ q: filters.q }) : new URLSearchParams(), { replace: true });

  // Formats that exist in this crate, so the filter never offers an empty choice.
  const formats = useMemo(() => {
    const pool = categorySlug ? products.filter((p) => p.category === categorySlug) : products;
    return [...new Set(pool.map((p) => p.format))];
  }, [products, categorySlug]);

  const activeCount =
    filters.formats.length +
    filters.conditions.length +
    Number(filters.hideSold) +
    Number(filters.min !== undefined) +
    Number(filters.max !== undefined);

  const title = category ? tx(category.name, lang) : t('shop.allTitle');
  const query = params.toString();
  useSeo({
    title: t('seo.shopTitle', { title }),
    description: t('seo.shopDescription', { title }),
    path: category ? `/shop/${category.slug}` : '/shop',
    noindex: query.length > 0,
  });

  // Search box keeps its own state and writes to the URL after a short pause.
  const [q, setQ] = useState(filters.q);
  const updateRef = useRef(update);
  useLayoutEffect(() => {
    updateRef.current = update;
  });
  useEffect(() => setQ(filters.q), [filters.q]);
  useEffect(() => {
    if (q === filters.q) return;
    const id = window.setTimeout(() => updateRef.current({ q }), 250);
    return () => window.clearTimeout(id);
  }, [q, filters.q]);

  const withQuery = (path: string) => (query ? `${path}?${query}` : path);

  return (
    <>
      <main id="main">
        {/* ---- header ---- */}
        <section className="relative overflow-hidden border-b border-hair-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[-12%] top-[-40%] aspect-square w-[60%] rounded-full"
            style={{ background: 'radial-gradient(circle, rgb(var(--pink-rgb) / .14), rgb(var(--pink-rgb) / 0) 62%)' }}
          />
          <div className="relative mx-auto flex max-w-page flex-col gap-4 px-5 pb-10 pt-10 md:flex-row md:items-end md:justify-between md:gap-10 md:px-16 md:pb-16 md:pt-20">
            <div className="flex flex-col gap-3 md:gap-4">
              <p className="eyebrow">{category ? `${category.no} - ${tx(category.sub, lang)}` : t('shop.eyebrow')}</p>
              <h1 className="display m-0 text-[64px] font-black leading-[1.12] md:text-[clamp(72px,9vw,132px)]">
                {title}
              </h1>
              <p className="m-0 text-[13px] uppercase tracking-e14 text-stone" aria-live="polite">
                {t('shop.results', { count: results.length })}
              </p>
            </div>
            {category && (
              <div
                className="shop-media hidden h-[130px] w-[150px] flex-none origin-right scale-[1.7] items-center justify-end md:flex"
                aria-hidden="true"
              >
                <RowMedia cat={category} />
              </div>
            )}
          </div>

          {/* crate tabs */}
          <nav aria-label={t('shop.category')} className="relative mx-auto max-w-page px-5 pb-5 md:px-16">
            <ul className="no-scrollbar m-0 flex list-none gap-2 overflow-x-auto p-0">
              <li>
                <Chip to={withQuery('/shop')} active={!category}>
                  {t('shop.all')} <span className="text-ash">{products.length}</span>
                </Chip>
              </li>
              {categories.map((c) => (
                <li key={c.slug}>
                  <Chip to={withQuery(`/shop/${c.slug}`)} active={category?.slug === c.slug}>
                    {tx(c.name, lang)}{' '}
                    <span className={category?.slug === c.slug ? 'opacity-60' : 'text-ash'}>{counts[c.slug]}</span>
                  </Chip>
                </li>
              ))}
            </ul>
          </nav>
        </section>

        <div className="mx-auto max-w-page px-5 pb-20 pt-6 md:px-16 md:pb-[120px] md:pt-10">
          {/* ---- toolbar ---- */}
          <div className="mb-6 flex flex-wrap items-center gap-3 md:mb-10">
            <label className="relative flex min-w-[220px] flex-1 items-center">
              <span className="sr-only">{t('search.label')}</span>
              <SearchIcon className="pointer-events-none absolute left-4 text-stone" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t('shop.search')}
                className="input h-12 w-full !rounded-[24px] !pl-11"
              />
            </label>
            <label className="flex items-center gap-2">
              <span className="sr-only">{t('shop.sort')}</span>
              <select
                value={filters.sort}
                onChange={(e) => update({ sort: e.target.value as SortKey })}
                className="input h-12 !rounded-[24px] !py-0 text-[12px] uppercase tracking-e12"
              >
                {SORTS.map((s) => (
                  <option key={s} value={s}>
                    {t(`shop.sorts.${s}` as 'shop.sorts.new')}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="btn-ghost h-12 cursor-pointer rounded-[24px] border border-hair-30 bg-transparent px-5 text-[12px] uppercase tracking-e12 text-cream lg:hidden"
              aria-expanded={panelOpen}
              aria-controls="shop-filters"
              onClick={() => setPanelOpen((v) => !v)}
            >
              {panelOpen ? t('shop.hideFilters') : t('shop.showFilters')}
              {activeCount > 0 && <span className="ml-2 text-pink">({activeCount})</span>}
            </button>
          </div>

          <div className="flex flex-col gap-8 lg:flex-row lg:gap-12">
            {/* ---- filters ---- */}
            <aside
              id="shop-filters"
              aria-label={t('shop.filters')}
              className={cn(
                'flex-none flex-col gap-7 lg:sticky lg:top-28 lg:flex lg:w-[240px] lg:self-start',
                panelOpen ? 'flex' : 'hidden',
              )}
            >
              {formats.length > 1 && (
                <FilterGroup legend={t('shop.format')}>
                  {formats.map((f) => (
                    <Toggle
                      key={f}
                      checked={filters.formats.includes(f)}
                      onChange={(on) => update({ formats: toggle(filters.formats, f, on) })}
                    >
                      {tx(formatLabels[f], lang)}
                    </Toggle>
                  ))}
                </FilterGroup>
              )}
              <FilterGroup legend={t('shop.condition')}>
                {CONDITIONS.map((c) => (
                  <Toggle
                    key={c}
                    checked={filters.conditions.includes(c)}
                    onChange={(on) => update({ conditions: toggle<Condition>(filters.conditions, c, on) })}
                  >
                    {tx(conditionLabels[c], lang)}
                  </Toggle>
                ))}
              </FilterGroup>
              <FilterGroup legend={t('shop.availability')}>
                <Toggle checked={filters.hideSold} onChange={(on) => update({ hideSold: on })}>
                  {t('shop.hideSold')}
                </Toggle>
              </FilterGroup>
              <FilterGroup legend={t('shop.price')}>
                <div className="flex items-center gap-2">
                  <PriceInput label={t('shop.min')} value={filters.min} onChange={(min) => update({ min })} />
                  <span className="text-ash" aria-hidden="true">
                    –
                  </span>
                  <PriceInput label={t('shop.max')} value={filters.max} onChange={(max) => update({ max })} />
                </div>
              </FilterGroup>
              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={clear}
                  className="flex cursor-pointer items-center gap-2 self-start border-0 bg-transparent p-0 text-[12px] uppercase tracking-e12 text-stone underline underline-offset-4 hover:text-pink"
                >
                  <CloseIcon size={14} /> {t('shop.clear')}
                </button>
              )}
            </aside>

            {/* ---- grid ---- */}
            <div className="min-w-0 flex-1">
              {results.length === 0 ? (
                <div className="flex flex-col items-start gap-5 border-t border-hair-14 py-14">
                  <p className="m-0 font-hand text-[30px] leading-[1.1] text-pink md:text-[36px]">{t('shop.empty')}</p>
                  <button
                    type="button"
                    onClick={clear}
                    className="btn-ghost h-11 cursor-pointer rounded-[22px] border border-hair-30 bg-transparent px-5 text-[12px] uppercase tracking-e12 text-cream"
                  >
                    {t('shop.clear')}
                  </button>
                </div>
              ) : (
                <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-8 p-0 md:grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] md:gap-x-10 md:gap-y-12">
                  <AnimatePresence initial={false} mode="popLayout">
                    {results.map((p) => (
                      <motion.li
                        key={p.slug}
                        layout={!reduced}
                        initial={reduced ? false : { opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                      >
                        <CrateCard product={p} />
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function toggle<T>(list: T[], value: T, on: boolean): T[] {
  return on ? [...new Set([...list, value])] : list.filter((v) => v !== value);
}

function Chip({ to, active, children }: { to: string; active: boolean; children: ReactNode }) {
  return (
    <Link
      to={to}
      aria-current={active ? 'page' : undefined}
      preventScrollReset
      className={cn(
        'flex h-10 items-center gap-2 whitespace-nowrap rounded-[20px] border px-4 text-[11px] uppercase tracking-e12 no-underline transition-colors md:text-[12px]',
        active ? 'border-cream bg-cream text-night hover:text-night' : 'border-hair-25 text-cream hover:border-cream',
      )}
    >
      {children}
    </Link>
  );
}

function FilterGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="m-0 flex flex-col gap-2.5 border-0 border-t border-hair-14 p-0 pt-4">
      <legend className="float-left mb-1 w-full p-0 text-[11px] uppercase tracking-e16 text-ash md:text-[12px]">
        {legend}
      </legend>
      <div className="flex flex-wrap gap-2 lg:flex-col lg:gap-2.5">{children}</div>
    </fieldset>
  );
}

function Toggle({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (on: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="group flex cursor-pointer items-center gap-3 text-[13px]">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className={cn(
          'relative h-[18px] w-[18px] flex-none rounded-full border transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-pink',
          checked ? 'border-pink bg-pink' : 'border-hair-30 group-hover:border-cream',
        )}
      >
        <span
          className={cn(
            'absolute left-1/2 top-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-night',
            !checked && 'hidden',
          )}
        />
      </span>
      <span className={checked ? 'text-cream' : 'text-sand group-hover:text-cream'}>{children}</span>
    </label>
  );
}

function PriceInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value?: number;
  onChange: (v: number | undefined) => void;
}) {
  const [text, setText] = useState(value === undefined ? '' : String(value));
  useEffect(() => setText(value === undefined ? '' : String(value)), [value]);
  const commit = () => {
    const n = text.trim() === '' ? undefined : Number(text);
    onChange(n !== undefined && Number.isFinite(n) && n >= 0 ? Math.round(n) : undefined);
  };
  return (
    <label className="flex-1">
      <span className="sr-only">{label}</span>
      <input
        inputMode="numeric"
        value={text}
        placeholder={label}
        onChange={(e) => setText(e.target.value.replace(/[^\d]/g, ''))}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && commit()}
        className="input h-11 w-full min-w-0 !px-3 text-[13px]"
      />
    </label>
  );
}
