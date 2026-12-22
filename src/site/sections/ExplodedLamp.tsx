import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { Accent } from '@/components/ui/misc';
import { defineDict, useDict } from '@/i18n';
import { useProduct } from '@/store/hooks';
import { cn } from '@/lib/utils';
import FRAMES from './lampFrames.json';

/**
 * Scroll-driven exploded view: the ceiling light opens into its five parts, each explained in one line.
 * A pre-rendered sequence (public/images/lamp) is drawn on a canvas; lampFrames.json holds where every part
 * sits in every frame, so the callouts stay attached to it.
 */
const T = defineDict({
  me: {
    eyebrow: 'Pogledajte iznutra', title: 'Šta je *unutar svetla*?', hint: 'Skrolujte da ga otvorite', note: 'Ilustrativni prikaz delova.',
    base: 'Montažna ploča', baseT: 'Pričvršćuje se na plafon, a svetiljka se zatvara preko nje.',
    driver: 'Napajanje', driverT: 'Pretvara struju iz mreže u stabilnu struju za LED diode.',
    led: 'LED panel', ledT: 'Male tačke koje prave svetlo: toplo, neutralno ili hladno.',
    ring: 'Prsten', ringT: 'Telo koje drži sve delove zajedno — belo ili crno.',
    diffuser: 'Difuzor', diffuserT: 'Ravnomerno raspoređuje svetlo da ne blješti.',
    shop: 'Pogledajte svetiljku', plan: 'Koliko mi treba?',
  },
  sq: {
    eyebrow: 'Shikoni brenda', title: 'Çfarë ka *brenda një drite*?', hint: 'Zbritni poshtë për ta hapur', note: 'Pamje ilustruese e pjesëve.',
    base: 'Pllaka e montimit', baseT: 'Fiksohet në tavan dhe drita mbyllet mbi të.',
    driver: 'Ushqyesi', driverT: 'E kthen rrymën e rrjetit në rrymë të qëndrueshme për LED-et.',
    led: 'Paneli LED', ledT: 'Pikat e vogla që bëjnë dritën: e ngrohtë, neutrale ose e ftohtë.',
    ring: 'Unaza', ringT: 'Trupi që i mban pjesët bashkë — i bardhë ose i zi.',
    diffuser: 'Difuzori', diffuserT: 'E shpërndan dritën njëtrajtësisht, që të mos ju verbojë.',
    shop: 'Shikoni ndriçuesin', plan: 'Sa më duhen?',
  },
  en: {
    eyebrow: 'Look inside', title: 'What’s *inside a light*?', hint: 'Scroll to open it up', note: 'Illustrative view of the parts.',
    base: 'Mounting plate', baseT: 'Fixed to the ceiling; the light closes over it.',
    driver: 'Driver', driverT: 'Turns mains power into steady current for the LEDs.',
    led: 'LED panel', ledT: 'The small dots that make the light: warm, neutral or cool.',
    ring: 'Ring', ringT: 'The body that holds every part together — white or black.',
    diffuser: 'Diffuser', diffuserT: 'Spreads the light evenly so it doesn’t dazzle.',
    shop: 'See the light', plan: 'How many do I need?',
  },
});

const PARTS = ['base', 'driver', 'led', 'ring', 'diffuser'] as const;
type Part = (typeof PARTS)[number];
/** Per frame and part: left edge x, right edge x, centre y (0…1 of the picture). */
const POS = FRAMES as unknown as Record<Part, [number, number, number]>[];
const N = POS.length;
const src = (i: number) => `${import.meta.env.BASE_URL}images/lamp/${String(i).padStart(2, '0')}.webp`;
/** Share of the scroll used for opening; the rest lets people read. */
const OPEN = 0.72;

export function ExplodedLamp() {
  const t = useDict(T);
  const product = useProduct('p-ndricues-tavani-36w');
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [frame, setFrame] = useState(0);
  const [step, setStep] = useState(-1);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const el = box.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setStill(calm);
    const imgs: (HTMLImageElement | undefined)[] = [];
    let want = calm ? N - 1 : 0;
    let raf = 0;
    let started = false;

    const draw = () => {
      raf = 0;
      // the nearest frame that has arrived
      let k = want;
      for (let d = 0; d < N; d++) {
        if (imgs[want - d]?.complete && imgs[want - d]?.naturalWidth) { k = want - d; break; }
        if (imgs[want + d]?.complete && imgs[want + d]?.naturalWidth) { k = want + d; break; }
      }
      const im = imgs[k];
      const c = cv.getContext('2d');
      if (!im?.naturalWidth || !c) return;
      if (cv.width !== im.naturalWidth) cv.width = cv.height = im.naturalWidth;
      c.clearRect(0, 0, cv.width, cv.height);
      c.drawImage(im, 0, 0);
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const load = () => {
      if (started) return;
      started = true;
      // ends first, then the gaps — a quick scroll still shows the movement
      const order = calm ? [N - 1] : [0, N - 1, ...Array.from({ length: N }, (_, i) => i).filter((i) => i % 4 === 0), ...Array.from({ length: N }, (_, i) => i)];
      for (const i of order) {
        if (imgs[i]) continue;
        const im = new Image();
        im.onload = ask;
        im.src = src(i);
        imgs[i] = im;
      }
    };
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - window.innerHeight)));
      const open = Math.min(1, p / OPEN);
      const f = Math.round(open * (N - 1));
      if (f !== want) {
        want = f;
        setFrame(f);
        ask();
      }
      setStep(p < 0.1 ? -1 : Math.min(PARTS.length - 1, Math.floor(((p - 0.1) / 0.86) * PARTS.length)));
    };
    const io = new IntersectionObserver((e) => e[0].isIntersecting && load(), { rootMargin: '1400px 0px' });
    io.observe(el);
    if (calm) {
      setFrame(N - 1);
      setStep(PARTS.length - 1);
    } else {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      onScroll();
    }
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const pos = POS[frame];
  const current = step >= 0 ? PARTS[step] : null;

  return (
    <section ref={box} className={cn('relative bg-brand-900 text-white', !still && 'h-[420vh]')} data-exploded>
      <div className={cn('flex flex-col overflow-hidden bg-linear-to-b from-brand-900 via-brand-800 to-brand-900 pt-24 pb-8 max-lg:pb-20', still ? 'py-24' : 'sticky top-0 h-[100svh]')}>
        <div className="bg-stripes pointer-events-none absolute inset-0 opacity-50" />
        <div className="container-x relative text-center">
          <div className="eyebrow text-amber-400!">{t('eyebrow')}</div>
          <h2 className="display mt-2 text-[30px] leading-[1.06] sm:text-[46px]">
            <Accent text={t('title')} accentClassName="text-amber-400!" />
          </h2>
        </div>

        <div className="container-x relative min-h-0 flex-1">
          <div className="relative mx-auto aspect-square h-full max-w-full max-lg:h-auto max-lg:w-[min(100%,46svh)] lg:max-h-[640px]" style={{ filter: 'drop-shadow(0 40px 50px rgb(0 0 0 / .35))' }}>
            <canvas ref={canvas} width={10} height={10} className="h-full w-full" role="img" aria-label={PARTS.map((k) => t(k)).join(', ')} />
            {/* callouts: attached to each part, left and right in turn */}
            {PARTS.map((k, i) => {
              const [x0, x1, y] = pos[k];
              const left = i % 2 === 1;
              const shown = step >= i;
              return (
                <div
                  key={k}
                  className={cn('absolute hidden w-[290px] transition-[opacity,transform] duration-500 lg:block', shown ? 'opacity-100' : 'opacity-0', left ? 'text-right' : '')}
                  style={left ? { right: `${(1 - x0) * 100}%`, top: `${y * 100}%`, transform: `translate(${shown ? 0 : -24}px,-50%)` } : { left: `${x1 * 100}%`, top: `${y * 100}%`, transform: `translate(${shown ? 0 : 24}px,-50%)` }}
                >
                  <span className={cn('absolute top-1/2 h-px w-[52px]', left ? 'right-0 bg-linear-to-l' : 'left-0 bg-linear-to-r', 'from-amber-400 to-amber-400/40')} />
                  <span className={cn('absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-amber-400', left ? '-right-1' : '-left-1')} />
                  <div className={cn('transition-opacity duration-500', left ? 'pr-[66px]' : 'pl-[66px]', current === k ? 'opacity-100' : 'opacity-60')}>
                    <div className="font-display text-[19px] font-extrabold leading-tight">{t(k)}</div>
                    <p className="mt-1 text-[14px] leading-snug text-white/75">{t(`${k}T`)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* phone + tablet: one card at a time */}
        <div className="container-x relative lg:hidden">
          <div className="min-h-[104px] rounded-2xl bg-white/[0.08] p-4 ring-1 ring-inset ring-white/15 backdrop-blur" aria-live="polite">
            {current ? (
              <div key={current} className="animate-fade-up">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display text-[13px] font-extrabold text-amber-400">{step + 1}/5</span>
                  <span className="font-display text-[19px] font-extrabold">{t(current)}</span>
                </div>
                <p className="mt-1 text-[14.5px] leading-snug text-white/80">{t(`${current}T`)}</p>
              </div>
            ) : (
              <p className="grid min-h-[72px] place-items-center text-center text-[14.5px] text-white/75">{t('hint')} ↓</p>
            )}
          </div>
        </div>

        <div className="container-x relative mt-4 flex min-h-[52px] flex-wrap items-center justify-center gap-3">
          {current === 'diffuser' || still ? (
            <div className="flex animate-fade-up flex-wrap justify-center gap-3">
              {product && (
                <ButtonLink to={`/proizvod/${product.slug}`} variant="light" iconRight={<ArrowRight className="h-4 w-4" />}>
                  {t('shop')}
                </ButtonLink>
              )}
              <ButtonLink to="/ndricimi" variant="outlineLight">
                {t('plan')}
              </ButtonLink>
            </div>
          ) : (
            <span className={cn('text-[13.5px] font-semibold text-white/60 transition-opacity max-lg:hidden', current && 'opacity-0')}>{t('hint')} ↓</span>
          )}
        </div>
        <p className="container-x relative mt-2 text-center text-[11.5px] text-white/45">{t('note')}</p>
      </div>
    </section>
  );
}
