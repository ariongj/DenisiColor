import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router';
import { LayoutGrid, MessageCircle, Percent, Tag, Wrench } from 'lucide-react';
import type { Category, Product } from '@/lib/types';
import { Accent, Img } from '@/components/ui/misc';
import { Breadcrumbs } from '@/site/components/SectionHeading';
import { useDict, useL, useLang } from '@/i18n';
import { site } from '@/i18n/site';
import { basePrice, discountPct, isOnSale } from '@/lib/pricing';
import { money, perUnit } from '@/lib/format';
import { cn } from '@/lib/utils';
import { T, countLabel } from './dict';
import { needsQuote } from '@/site/components/quote';
import { ProductScene, useScene } from '@/site/components/ProductScene';
import { SCENES, sceneForImage } from '@/site/components/scenes';

/** Link to a category (or the all-products view) keeping ?akcija / ?sort. */
export function shopHref(slug: string | null, params: URLSearchParams, patch: Record<string, string | null> = {}) {
  const next = new URLSearchParams();
  for (const k of ['akcija', 'sort']) {
    const v = k in patch ? patch[k] : params.get(k);
    if (v) next.set(k, v);
  }
  const qs = next.toString();
  return `/produktet${slug ? `/${slug}` : ''}${qs ? `?${qs}` : ''}`;
}

/* ------------------------------------------------------------------ */
/* Category banner                                                      */
/* ------------------------------------------------------------------ */
export function CategoryBanner({ category, products, sale }: { category: Category; products: Product[]; sale: boolean }) {
  const t = useDict(T);
  const ts = useDict(site);
  const l = useL();
  const lang = useLang();
  // "From …" only over priced products; a category of request-a-price items says so instead of "from 0 €"
  const cheapest = useMemo(() => products.filter((p) => !needsQuote(p)).sort((a, b) => basePrice(a) - basePrice(b))[0], [products]);
  const quotes = products.filter(needsQuote).length;
  const installs = products.some((p) => p.installation?.available);
  const maxPct = Math.max(0, ...products.map(discountPct));
  const pill = 'inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[13px] font-semibold text-white ring-1 ring-inset ring-white/15';

  const scene = useScene(sceneForImage(category.image));

  return (
    <section className="relative isolate overflow-hidden bg-brand-900 bg-linear-to-br from-brand-700 via-brand-800 to-brand-900">
      <Img src="/images/hero/dark.webp" eager alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <div className="bg-stripes absolute inset-0 -z-10 opacity-70" />
      <div className={cn('container-x grid items-center pt-7 sm:pt-9', scene ? 'gap-3 lg:grid-cols-[1.1fr_1fr]' : 'gap-10 pb-12 sm:pb-14 lg:grid-cols-[1fr_auto]')}>
        <div className={cn('relative z-10', scene && 'lg:pb-14')}>
          <Breadcrumbs tone="light" items={[{ label: ts('nav_products'), to: '/produktet' }, { label: l(category.name) }]} />
          <div className="mt-8 animate-fade-up sm:mt-14">
            <div className="eyebrow text-amber-400!">{l(category.tagline)}</div>
            <h1 className="display mt-3 text-[44px] uppercase leading-[0.98] text-white sm:text-[76px]">{l(category.name)}</h1>
            <div className="mt-5 h-1 w-16 rounded-full bg-amber-400" />
            <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-paper/75 sm:text-[17px]">{l(category.description)}</p>
            <div className="mt-7 flex flex-wrap gap-2">
              <span className={pill}>
                <LayoutGrid className="h-3.5 w-3.5 text-amber-400" /> {countLabel(t, lang, products.length)}
              </span>
              {cheapest && (
                <span className={pill}>
                  <Tag className="h-3.5 w-3.5 text-amber-400" />
                  {t('fromPrice', { price: money(basePrice(cheapest), lang, { decimals: basePrice(cheapest) % 1 !== 0 }) })}
                  {cheapest.unit === 'm2' || cheapest.unit === 'm' ? ` ${perUnit(cheapest.unit, lang)}` : ''}
                </span>
              )}
              {quotes > 0 && (
                <span className={pill}>
                  <MessageCircle className="h-3.5 w-3.5 text-amber-400" /> {ts('requestPrice')}
                  {cheapest ? ` · ${quotes}` : ''}
                </span>
              )}
              {installs && (
                <span className={cn(pill, 'max-sm:hidden')}>
                  <Wrench className="h-3.5 w-3.5 text-amber-400" /> {t('installAvail')}
                </span>
              )}
              {sale && (
                <span className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-3.5 py-1.5 text-[13px] font-bold text-brand-900 shadow-lg">
                  <Percent className="h-3.5 w-3.5" /> {ts('sale')}
                  {maxPct > 0 && ` · ${t('upTo')} −${maxPct}%`}
                </span>
              )}
            </div>
          </div>
        </div>
        {/* Floating products; a picture chosen in the CMS is framed instead */}
        {scene ? (
          <ProductScene scene={scene} drift className="h-[230px] sm:h-[320px] lg:h-[470px]" />
        ) : (
          <div className="relative mx-auto hidden w-[240px] animate-fade-up sm:block lg:w-[280px]">
            <div className="absolute -inset-3 -z-10 rotate-6 rounded-[26px] bg-amber-400/90" />
            <div className="-rotate-2 overflow-hidden rounded-[20px] bg-white p-2 shadow-[0_40px_80px_-30px_rgb(5_14_28/0.7)]">
              <Img src={category.image} eager alt="" className="aspect-[4/5] w-full rounded-[14px] object-cover" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Calm header for the all-products / sale view                        */
/* ------------------------------------------------------------------ */
export function AllHeader({ products, categories, sale, params }: { products: Product[]; categories: Category[]; sale: boolean; params: URLSearchParams }) {
  const t = useDict(T);
  const ts = useDict(site);
  const l = useL();
  const lang = useLang();
  const onSale = useMemo(() => products.filter(isOnSale), [products]);
  const maxPct = Math.max(0, ...products.map(discountPct));
  const shown = sale ? onSale : products;

  const scene = useScene(SCENES.gjithe);

  return (
    <section className="relative">
      <div className="relative isolate overflow-hidden bg-brand-900 bg-linear-to-br from-brand-700 via-brand-800 to-brand-900">
        <Img src="/images/hero/dark.webp" eager alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="bg-stripes absolute inset-0 -z-10 opacity-70" />
        <div className="container-x grid items-center gap-3 pt-7 sm:pb-24 sm:pt-9 lg:grid-cols-[1.05fr_1fr]">
          <div className={cn('relative z-10', !scene && 'pb-12')}>
            <Breadcrumbs tone="light" items={sale ? [{ label: ts('nav_products'), to: '/produktet' }, { label: ts('sale') }] : [{ label: ts('nav_products') }]} />
            <div className="mt-8 animate-fade-up sm:mt-12">
              <div className="eyebrow text-amber-400!">{sale ? t('saleEyebrow') : t('catalog')}</div>
              <h1 className="display mt-3 text-[44px] leading-[1] text-white sm:text-[72px]">
                <Accent text={sale ? t('saleTitle') : t('allTitle')} accentClassName="text-amber-400!" />
              </h1>
              <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-paper/75 sm:text-[17px]">{sale ? t('saleSubtitle', { pct: maxPct }) : t('allSubtitle')}</p>
              {!sale && (
                <dl className="mt-7 flex gap-8 sm:gap-10">
                  {[
                    [products.length, t('statProducts')],
                    [categories.length, t('statCategories')],
                    onSale.length ? [onSale.length, t('statSale')] : [products.filter(needsQuote).length, ts('requestPrice')],
                  ].map(([v, label]) => (
                    <div key={label as string}>
                      <dt className="sr-only">{label}</dt>
                      <dd className="display text-[34px] leading-none text-white sm:text-[44px]">{v}</dd>
                      <dd className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-paper/60">{label}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
          {scene && <ProductScene scene={scene} drift className="h-[230px] sm:h-[320px] lg:h-[430px]" />}
        </div>
      </div>

      {/* Category tiles: the product stands out of its card, over the edge of the header */}
      <div className="container-x relative z-10 -mt-14 hidden sm:block">
        <div className={cn('grid gap-3 sm:grid-cols-4', categories.length >= 7 ? 'lg:grid-cols-7' : 'lg:grid-cols-6')}>
          {categories.map((c, i) => {
            const n = shown.filter((p) => p.categoryId === c.id).length;
            const cut = sceneForImage(c.image)?.pieces.at(-1)?.img;
            return (
              <Link
                key={c.id}
                to={shopHref(c.slug, params)}
                className={cn('group relative flex animate-fade-up flex-col rounded-2xl bg-white shadow-[0_18px_40px_-28px_rgb(5_30_28/0.7)] ring-1 ring-line transition-shadow hover:shadow-[0_26px_44px_-24px_rgb(5_30_28/0.6)]', sale && n === 0 && 'opacity-50')}
                style={{ animationDelay: `${120 + i * 60}ms` }}
              >
                {cut ? (
                  <div className="relative h-[118px]">
                    <span className="absolute inset-x-0 bottom-0 top-0 rounded-t-2xl bg-linear-to-b from-brand-50 to-white" />
                    <img src={`${import.meta.env.BASE_URL}images/boom/${cut}.webp`} alt="" draggable={false} className="pop absolute bottom-0 left-1/2 -ml-[70px] h-[140px] w-[140px] max-w-none" />
                  </div>
                ) : (
                  <div className="relative h-[118px] overflow-hidden rounded-t-2xl bg-sand">
                    <Img src={c.image} small alt="" className="absolute inset-0 h-full w-full object-cover" />
                  </div>
                )}
                <div className="mt-auto rounded-b-2xl border-t-[3px] border-brand-600 p-3 transition-colors group-hover:border-amber-400">
                  <div className="truncate text-[14px] font-bold leading-tight text-ink">{l(c.name)}</div>
                  <div className="mt-0.5 text-[12px] text-muted">{sale ? t('saleCount', { n }) : countLabel(t, lang, n)}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Chip row: all categories + Akcija                                   */
/* ------------------------------------------------------------------ */
export function CategoryChips({
  categories,
  products,
  active,
  sale,
  params,
  onToggleSale,
}: {
  categories: Category[];
  products: Product[];
  active: string | null;
  sale: boolean;
  params: URLSearchParams;
  onToggleSale: () => void;
}) {
  const t = useDict(T);
  const ts = useDict(site);
  const l = useL();
  const counted = sale ? products.filter(isOnSale) : products;
  // the selected category is always visible in the row
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = row.current;
    const on = el?.querySelector<HTMLElement>('[aria-current="page"]');
    if (el && on) el.scrollLeft = on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2;
  }, [active]);
  const saleN = products.filter((p) => isOnSale(p) && (!active || p.categoryId === active)).length;
  const chip = (on: boolean) =>
    cn(
      'inline-flex h-11 shrink-0 items-center gap-2 rounded-full border text-[14px] font-semibold transition-all duration-200',
      on ? 'border-ink bg-ink text-paper shadow-[0_8px_20px_-12px_rgb(19_36_59/0.7)]' : 'border-line bg-white text-ink-soft hover:border-ink/30 hover:text-ink',
    );

  return (
    <div className={cn('border-b border-line bg-paper', !active && !sale && !products.some(isOnSale) && 'sm:hidden')}>
      <div className="container-x">
        <div ref={row} className="no-scrollbar relative -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
          <Link to={shopHref(null, params)} className={cn(chip(!active), 'px-4')} aria-current={!active ? 'page' : undefined}>
            <LayoutGrid className="h-4 w-4 opacity-70" />
            {t('all')}
            <span className={cn('text-[12px] font-medium tabular-nums', !active ? 'text-paper/55' : 'text-muted')}>{counted.length}</span>
          </Link>
          {categories.map((c) => {
            const on = active === c.id;
            const n = counted.filter((p) => p.categoryId === c.id).length;
            return (
              <Link key={c.id} to={shopHref(c.slug, params)} className={cn(chip(on), 'pl-1.5 pr-4')} aria-current={on ? 'page' : undefined}>
                <Img src={c.image} small alt="" className={cn('h-8 w-8 rounded-full object-cover', on && 'ring-2 ring-white/25')} />
                {l(c.name)}
                <span className={cn('text-[12px] font-medium tabular-nums', on ? 'text-paper/55' : 'text-muted')}>{n}</span>
              </Link>
            );
          })}
          {(sale || products.some(isOnSale)) && <span className="mx-1 h-6 w-px shrink-0 bg-line" aria-hidden />}
          {(sale || products.some(isOnSale)) && (
          <button
            type="button"
            onClick={onToggleSale}
            aria-pressed={sale}
            className={cn(
              'inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[14px] font-bold transition-all duration-200',
              sale
                ? 'border-brand-600 bg-brand-600 text-white shadow-[0_10px_24px_-12px_var(--color-brand-700)]'
                : 'border-brand-200 bg-brand-50 text-brand-700 hover:border-brand-400 hover:bg-brand-100',
            )}
          >
            <Percent className="h-4 w-4" />
            {ts('sale')}
            <span className={cn('text-[12px] font-semibold tabular-nums', sale ? 'text-white/70' : 'text-brand-600/70')}>{saleN}</span>
          </button>
          )}
        </div>
      </div>
    </div>
  );
}
