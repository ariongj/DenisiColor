import { useEffect, useRef, useState } from 'react';
import { Logo } from '@/components/brand/Logo';
import { Img } from '@/components/ui/misc';
import { defineDict, useDict } from '@/i18n';
import { useSettings } from '@/store/hooks';
import { cn } from '@/lib/utils';

const S = defineDict({ me: { note: 'Ilustracija' }, sq: { note: 'Pamje ilustruese' }, en: { note: 'Illustration' } });

/**
 * Rendered shop front at dusk whose sign carries the shop's own logo (Settings → company name).
 * The lights come on when it scrolls into view.
 */
export function Storefront({ className }: { className?: string }) {
  const t = useDict(S);
  const name = useSettings().companyName;
  const ref = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setLit(true);
      io.disconnect();
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn('relative aspect-[4/3] overflow-hidden bg-[#39434e] sm:aspect-video', className)}>
      {/* the picture keeps 16:9 and is cropped at the sides on phones, so the sign stays in place */}
      <div className="absolute inset-y-0 left-1/2 aspect-video h-full -translate-x-1/2">
        <Img src="/images/misc/dyqani.webp" eager alt={name} className="h-full w-full" />
        <div className="absolute bottom-[70.8%] left-[23.4%] right-[23.4%] top-[19.4%] grid place-items-center">
          <Logo tone="light" className="h-[70%]!" />
        </div>
        <div className={cn('absolute inset-0 bg-[#0a1420] transition-opacity delay-300 duration-[1600ms]', lit ? 'opacity-0' : 'opacity-60')} />
      </div>
      <span className="absolute bottom-3 right-3 rounded-full bg-black/45 px-3 py-1 text-[11px] font-medium text-white/80">{t('note')}</span>
    </div>
  );
}
