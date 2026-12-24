import { Check, MessageCircle, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Small pictures for the four ordering steps (choose · write · confirm · deliver); other step counts show none. */
export function StepArt({ index, count, className }: { index: number; count: number; className?: string }) {
  if (count !== 4) return null;
  const cut = index === 0 ? 'jakne' : index === 3 ? 'karroce' : '';
  return (
    <span className={cn('grid h-[92px] w-[92px] place-items-center', className)} aria-hidden>
      {cut ? (
        <img src={`${import.meta.env.BASE_URL}images/boom/${cut}.webp`} alt="" loading="lazy" className="pop h-[104px] w-[104px] max-w-none" />
      ) : index === 1 ? (
        <span className="pop grid h-[66px] w-[66px] -rotate-6 place-items-center rounded-[22px] rounded-bl-md bg-[#1f9d55] text-white shadow-[0_16px_26px_-14px_rgb(5_60_30/0.8)]">
          <MessageCircle className="h-8 w-8" />
        </span>
      ) : (
        <span className="pop relative grid h-[66px] w-[66px] rotate-6 place-items-center rounded-[22px] bg-amber-400 text-brand-900 shadow-[0_16px_26px_-14px_rgb(120_70_0/0.7)]">
          <Tag className="h-8 w-8" />
          <span className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-brand-600 text-white ring-4 ring-white">
            <Check className="h-3.5 w-3.5" strokeWidth={3.5} />
          </span>
        </span>
      )}
    </span>
  );
}
