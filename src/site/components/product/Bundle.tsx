import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Check, Plus, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import type { Product } from '@/lib/types';
import { Accent, Img, Reveal } from '@/components/ui/misc';
import { Button } from '@/components/ui/Button';
import { useDict, useL, useLang } from '@/i18n';
import { useActiveProducts } from '@/store/hooks';
import { useUi } from '@/store/ui';
import { needsQuote } from '@/site/components/quote';
import { defaultOptions, optionsLabel, unitPrice, variantImage } from '@/lib/pricing';
import { money } from '@/lib/format';
import { cn, round2 } from '@/lib/utils';
import { PD } from './dict';
import type { Configurator } from './useConfigurator';

/** What people usually need for the same job (example catalogue); other products get bestsellers from other categories. */
const GOES_WITH: Record<string, string[]> = {
  'p-ndricues-tavani-36w': ['p-ndricues-senzor-18w', 'p-ndricues-muri-24w'],
  'p-ndricues-senzor-18w': ['p-ndricues-tavani-36w', 'p-ndricues-muri-24w'],
  'p-ndricues-muri-24w': ['p-ndricues-senzor-18w', 'p-bombol-abc'],
  'p-profil-alumini-led': ['p-ndricues-tavani-36w', 'p-ndricues-senzor-18w'],
  'p-trimer-kopshti': ['p-prerese-shkurre', 'p-karroce-dore'],
  'p-prerese-shkurre': ['p-trimer-kopshti', 'p-karroce-dore'],
  'p-karroce-dore': ['p-bombol-abc', 'p-prerese-shkurre'],
  'p-bombol-abc': ['p-ndricues-senzor-18w', 'p-karroce-dore'],
  'p-jakne-softshell': ['p-karroce-dore', 'p-ndricues-muri-24w'],
  'p-duks-pro': ['p-karroce-dore', 'p-bombol-abc'],
  'p-duks-pune': ['p-karroce-dore', 'p-ndricues-muri-24w'],
};

/** Can go in the cart without asking anything: priced, in stock and no size to pick. */
const simple = (p: Product) => !needsQuote(p) && p.stock > 0 && p.unit !== 'm2' && !p.options.some((o) => o.id === 'size');

export function Bundle({ cfg, className }: { cfg: Configurator; className?: string }) {
  const t = useDict(PD);
  const l = useL();
  const lang = useLang();
  const all = useActiveProducts();
  const addToCart = useUi((s) => s.addToCart);
  const setCartOpen = useUi((s) => s.setCartOpen);
  const [off, setOff] = useState<string[]>([]);
  const main = cfg.product;

  const extras = useMemo(() => {
    const picked = (GOES_WITH[main.id] ?? []).map((id) => all.find((p) => p.id === id)).filter((p): p is Product => !!p && simple(p));
    const rest = all.filter((p) => p.id !== main.id && p.categoryId !== main.categoryId && simple(p) && !picked.includes(p)).sort((a, b) => b.sold - a.sold);
    return [...picked, ...rest].slice(0, 2);
  }, [all, main]);
  if (needsQuote(main) || main.unit === 'm2' || extras.length < 2) return null;

  const rows = [
    { p: main, options: cfg.options, price: cfg.unitPrice, on: true },
    ...extras.map((p) => ({ p, options: defaultOptions(p), price: unitPrice(p, defaultOptions(p)), on: !off.includes(p.id) })),
  ];
  const chosen = rows.filter((r) => r.on);
  const total = round2(chosen.reduce((s, r) => s + r.price, 0));

  const add = () => {
    for (const r of chosen) addToCart({ productId: r.p.id, qty: 1, options: r.options, installation: false });
    toast.success(t('added'), { description: `${chosen.length} × · ${money(total, lang)}` });
    setCartOpen(true);
  };

  return (
    <section className={cn('container-x', className)}>
      <Reveal>
        <div className="eyebrow mb-3">{t('bundleEyebrow')}</div>
        <h2 className="display text-[32px] leading-[1.05] text-ink sm:text-[44px]">
          <Accent text={t('bundleTitle')} />
        </h2>
        <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_300px] lg:gap-6">
          <ul className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-3 sm:gap-8">
            {rows.map((r, i) => {
              const opts = optionsLabel(r.p, r.options, lang);
              return (
                <li key={r.p.id} className={cn('relative flex min-w-0 items-center gap-4 rounded-3xl bg-white p-3 ring-1 transition-[box-shadow,opacity] sm:flex-col sm:items-stretch sm:gap-0', r.on ? 'ring-line' : 'opacity-55 ring-line')}>
                  {i > 0 && (
                    <span className="absolute left-12 top-[-21px] z-10 grid h-8 w-8 place-items-center rounded-full bg-amber-400 text-brand-900 shadow-md max-sm:hidden sm:-left-6 sm:top-[34%]" aria-hidden>
                      <Plus className="h-4 w-4" strokeWidth={3} />
                    </span>
                  )}
                  <Link to={`/produkti/${r.p.slug}`} tabIndex={-1} className="block w-24 shrink-0 overflow-hidden rounded-2xl bg-sand sm:w-full">
                    <Img src={variantImage(r.p, r.options)} small alt="" className="aspect-square w-full object-cover" />
                  </Link>
                  <div className="min-w-0 flex-1 sm:px-1.5 sm:pb-1 sm:pt-4">
                    <Link to={`/produkti/${r.p.slug}`} className="line-clamp-2 text-[14.5px] font-semibold leading-snug text-ink hover:text-brand-700">
                      {l(r.p.name)}
                    </Link>
                    <div className="mt-0.5 truncate text-[12.5px] text-muted">{i === 0 ? (opts ? `${t('bundleYours')} · ${opts}` : t('bundleYours')) : opts || '\u00a0'}</div>
                    <div className="mt-1.5 text-[16px] font-bold tabular-nums text-ink">{money(r.price, lang)}</div>
                  </div>
                  {i > 0 && (
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={r.on}
                      aria-label={l(r.p.name)}
                      onClick={() => setOff((o) => (r.on ? [...o, r.p.id] : o.filter((x) => x !== r.p.id)))}
                      className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 transition-colors sm:absolute sm:right-5 sm:top-5', r.on ? 'border-brand-600 bg-brand-600 text-white' : 'border-ink/25 bg-white text-transparent hover:border-ink/50')}
                    >
                      <Check className="h-4 w-4" strokeWidth={3} />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="bg-stripes flex flex-col justify-center rounded-3xl bg-brand-900 p-6 text-white sm:p-7">
            <div className="text-[13px] text-paper/65">{t('bundleCount', { n: chosen.length })}</div>
            <div className="display mt-1 text-[40px] leading-none tabular-nums">{money(total, lang)}</div>
            <div className="mt-2 text-[12.5px] text-paper/60">{t('vatIncl')}</div>
            <Button size="lg" onClick={add} icon={<ShoppingBag className="h-4 w-4" />} className="mt-6 w-full bg-amber-400! text-brand-900! hover:bg-amber-300!">
              {t(chosen.length > 1 ? 'bundleAdd' : 'addToCart')}
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
