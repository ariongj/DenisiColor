import type { Product } from '@/lib/types';
import { Accent, Reveal } from '@/components/ui/misc';
import { AdImage } from '@/site/components/AdImage';
import { ProductScene } from '@/site/components/ProductScene';
import { CUTOUT } from '@/site/components/scenes';
import { useDict, useL } from '@/i18n';
import { cn } from '@/lib/utils';
import { PD } from './dict';

const LIGHTS = new Set(['drite', 'muri', 'rrugor', 'shirit', 'profil', 'kamina']);

/** Dark band with the product floating in the middle and its main specifications around it. */
export function DetailBand({ product, image, className }: { product: Product; image?: string; className?: string }) {
  const t = useDict(PD);
  const l = useL();
  // short spec lists are completed with what else is known about the product
  const specs = [
    ...product.specs.map((s) => ({ label: l(s.label), value: l(s.value) })),
    ...(product.leadDays ? [{ label: t('spec_lead'), value: t('daysApprox', { n: product.leadDays }) }] : []),
    ...(product.vendor ? [{ label: t('brand'), value: product.vendor }] : []),
    { label: t('spec_unit'), value: t(product.unit === 'm' ? 'unit_m' : product.unit === 'set' ? 'unit_set' : 'unit_kom') },
  ].slice(0, 4);
  if (product.unit === 'm2' || specs.length < 2) return null;
  const cut = CUTOUT[product.id];
  const half = Math.ceil(specs.length / 2);
  const side = (list: typeof specs, right: boolean) => (
    <dl className={cn('grid grid-cols-2 gap-x-5 gap-y-7 lg:grid-cols-1 lg:gap-y-14', !right && 'lg:text-right')}>
      {list.map((s, i) => (
        <div key={i} className={cn('relative border-t-2 border-amber-400 pt-3', right ? 'lg:before:right-full' : 'lg:before:left-full', "lg:before:absolute lg:before:-top-[2px] lg:before:h-[2px] lg:before:w-14 lg:before:bg-white/25 lg:before:content-['']")}>
          <dt className="text-[12px] font-bold uppercase tracking-[0.14em] text-paper/60">{s.label}</dt>
          <dd className="display mt-1.5 text-[20px] leading-[1.15] text-white sm:text-[26px]">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
  return (
    <section className={cn('container-x', className)}>
      <Reveal>
        <div className="relative isolate overflow-hidden rounded-[28px] bg-brand-900 bg-linear-to-br from-brand-700 via-brand-800 to-brand-900 px-5 py-10 sm:rounded-[36px] sm:px-10 sm:py-14 lg:px-14">
          <div className="bg-stripes absolute inset-0 -z-10 opacity-70" />
          <div className="text-center">
            <div className="eyebrow text-amber-400!">{l(product.name)}</div>
            <h2 className="display mt-3 text-[32px] leading-[1.05] text-white sm:text-[44px]">
              <Accent text={t('detailTitle')} accentClassName="text-amber-400!" />
            </h2>
          </div>
          <div className="mt-6 grid items-center gap-8 lg:grid-cols-[1fr_minmax(0,460px)_1fr] lg:gap-16">
            <div className="order-2 lg:order-1">{side(specs.slice(0, half), false)}</div>
            <div className="order-1 lg:order-2">
              {cut ? (
                <ProductScene scene={{ back: LIGHTS.has(cut) ? 'glow' : 'disc', pieces: [{ img: cut, x: 0, y: 0, size: 92, rot: -3 }] }} links={false} className="h-[270px] sm:h-[380px] lg:h-[430px]" />
              ) : (
                <div className="mx-auto max-w-[380px] -rotate-2 overflow-hidden rounded-[24px] bg-white p-2 shadow-[0_40px_80px_-30px_rgb(3_20_18/0.8)]">
                  <AdImage src={image || product.images[0]} alt="" className="aspect-square w-full rounded-[18px]" />
                </div>
              )}
            </div>
            <div className="order-3">{side(specs.slice(half), true)}</div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
