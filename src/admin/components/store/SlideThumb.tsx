import { Thumb } from '@/admin/components/kit';
import { cn } from '@/lib/utils';
import type { Placement } from '@/lib/types';
import { CUTOUT } from '@/site/components/scenes';
import { useDb } from '@/store/db';

/**
 * Small picture of a slide. The homepage slides use a plain backdrop with the product cut-outs in front,
 * so the backdrop alone looks empty — show the products of the category the slide sells.
 */
export function SlideThumb({ slide, className }: { slide: Placement; className?: string }) {
  const products = useDb((s) => s.products);
  const categories = useDb((s) => s.categories);
  const offers = useDb((s) => s.offers);
  const brand = useDb((s) => s.settings.brandColor);
  if (!slide.image?.startsWith('/images/hero/')) return <Thumb src={slide.image} className={className} />;

  const slug = /^\/produktet\/([^/?#]+)/.exec(slide.cta.href.trim())?.[1];
  const category = categories.find((c) => c.slug === slug)?.id;
  const offer = offers.find((o) => o.id === slide.offerId);
  const cut = products.filter((p) => CUTOUT[p.id]);
  const own = cut.filter((p) => (offer ? offer.productIds?.includes(p.id) : p.categoryId === category));
  const shown = (own.length ? own : ['p-disk-sandwich', 'p-duks-pro', 'p-bombol-abc'].flatMap((id) => cut.find((p) => p.id === id) ?? [])).slice(0, 3);
  const light = slide.image.includes('light');
  return (
    <span
      className={cn('flex h-11 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg px-1 ring-1 ring-line', className)}
      // the panel itself is neutral; the slide shows the shop's own colour
      style={{ backgroundColor: light ? `color-mix(in oklab, ${brand} 8%, white)` : `color-mix(in oklab, ${brand} 78%, black)` }}
    >
      {shown.map((p, i) => (
        <img key={p.id} src={`${import.meta.env.BASE_URL}images/boom/${CUTOUT[p.id]}.webp`} alt="" loading="lazy" className={cn('h-[82%] w-auto min-w-0 max-w-[46%] object-contain', i > 0 && '-ml-2')} />
      ))}
    </span>
  );
}
