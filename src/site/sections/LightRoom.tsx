import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Power } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { Accent, Reveal } from '@/components/ui/misc';
import { defineDict, useDict } from '@/i18n';
import { cn } from '@/lib/utils';

/** The same room under 3000K, 4000K and 6500K — explains colour temperature better than a number can. */
const T = defineDict({
  me: {
    eyebrow: 'Boja svetla', title: 'Ista soba, *tri raspoloženja*', text: 'Broj sa slovom K govori koliko je svetlo toplo ili hladno. Dodirnite i uporedite.',
    off: 'Ugašeno', offT: 'Soba u sumrak, bez svetla.',
    k3000: 'Toplo', k3000T: 'Opuštajuće, žućkasto svetlo. Za dnevnu i spavaću sobu.',
    k4000: 'Neutralno', k4000T: 'Prirodno belo. Za kuhinju, kupatilo i kancelariju.',
    k6500: 'Hladno', k6500T: 'Vrlo jasno, plavičasto. Za radionicu, garažu i stepenište.',
    cta: 'Planirajte rasvetu', note: 'Ilustrativni prikaz.', alt: 'Dnevna soba, svetlo: {name}',
  },
  sq: {
    eyebrow: 'Ngjyra e dritës', title: 'E njëjta dhomë, *tri ndjesi*', text: 'Numri me K tregon sa e ngrohtë ose e ftohtë është drita. Prekni dhe krahasoni.',
    off: 'Fikur', offT: 'Dhoma në muzg, pa dritë.',
    k3000: 'E ngrohtë', k3000T: 'Dritë qetësuese, e verdhë. Për dhomë ndenjjeje dhe gjumi.',
    k4000: 'Neutrale', k4000T: 'E bardhë natyrale. Për kuzhinë, banjo dhe zyrë.',
    k6500: 'E ftohtë', k6500T: 'Shumë e qartë, me nuancë të kaltër. Për punëtori, garazh dhe shkallë.',
    cta: 'Planifiko ndriçimin', note: 'Pamje ilustruese.', alt: 'Dhomë ndenjjeje, drita: {name}',
  },
  en: {
    eyebrow: 'Light colour', title: 'Same room, *three moods*', text: 'The number with a K says how warm or cool the light is. Tap to compare.',
    off: 'Off', offT: 'The room at dusk, with no light on.',
    k3000: 'Warm', k3000T: 'Relaxing, yellowish light. For living rooms and bedrooms.',
    k4000: 'Neutral', k4000T: 'Natural white. For kitchens, bathrooms and offices.',
    k6500: 'Cool', k6500T: 'Very clear, slightly blue. For workshops, garages and stairs.',
    cta: 'Plan your lighting', note: 'Illustrative view.', alt: 'Living room, light: {name}',
  },
});

const MODES = [
  { k: 'k3000', img: '3000', label: '3000K', dot: '#ffb45c' },
  { k: 'k4000', img: '4000', label: '4000K', dot: '#ffe3bd' },
  { k: 'k6500', img: '6500', label: '6500K', dot: '#cfe3ff' },
] as const;
type Mode = 'off' | (typeof MODES)[number]['k'];

export function LightRoom() {
  const t = useDict(T);
  const [mode, setMode] = useState<Mode>('off');
  const [near, setNear] = useState(false);
  const touched = useRef(false);
  const ref = useRef<HTMLDivElement>(null);

  // switch the light on when the room scrolls into view, then show each colour once — until someone taps
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const timers: number[] = [];
    const load = new IntersectionObserver((e) => e[0].isIntersecting && setNear(true), { rootMargin: '900px 0px' });
    const play = new IntersectionObserver(
      (e) => {
        if (!e[0].isIntersecting) return;
        play.disconnect();
        const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const script: [Mode, number][] = calm ? [['k3000', 0]] : [['k3000', 700], ['k4000', 3300], ['k6500', 5900], ['k3000', 8500]];
        for (const [m, ms] of script) timers.push(window.setTimeout(() => !touched.current && setMode(m), ms));
      },
      { threshold: 0.45 },
    );
    load.observe(el);
    play.observe(el);
    return () => {
      load.disconnect();
      play.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  const pick = (m: Mode) => {
    touched.current = true;
    setMode(m);
  };

  return (
    <section className="bg-brand-900 pb-24 pt-10 text-white sm:pb-28" data-light-room>
      <div className="container-x">
        <Reveal>
          <div className="grid items-end gap-5 lg:grid-cols-[1fr_minmax(0,430px)]">
            <div>
              <div className="eyebrow text-amber-400!">{t('eyebrow')}</div>
              <h2 className="display mt-3 text-[34px] leading-[1.06] sm:text-[50px]">
                <Accent text={t('title')} accentClassName="text-amber-400!" />
              </h2>
            </div>
            <p className="text-[16px] leading-relaxed text-white/70">{t('text')}</p>
          </div>
        </Reveal>

        <div ref={ref} className="relative mt-9 overflow-hidden rounded-[26px] bg-black ring-1 ring-white/10 sm:rounded-[34px]">
          <div className="relative aspect-[4/5] sm:aspect-[16/10] lg:aspect-[16/9]">
            {near && (
              <>
                <img src="/images/room/off.webp" alt={mode === 'off' ? t('alt', { name: t('off') }) : ''} className="absolute inset-0 h-full w-full object-cover" />
                {MODES.map((m) => (
                  <img
                    key={m.k}
                    src={`/images/room/${m.img}.webp`}
                    alt={mode === m.k ? t('alt', { name: t(m.k) }) : ''}
                    aria-hidden={mode !== m.k}
                    className={cn('absolute inset-0 h-full w-full object-cover', mode === m.k ? 'z-[1] opacity-100' : 'opacity-0')}
                    // the outgoing picture stays lit underneath until the new one covers it, so the room never dips to dark
                    style={{ transition: mode === m.k || mode === 'off' ? 'opacity .8s ease-out' : 'opacity 0s .8s' }}
                  />
                ))}
              </>
            )}
            <div className="absolute inset-x-0 bottom-0 z-[2] h-2/5 bg-linear-to-t from-black/75 to-transparent" />
          </div>

          <div className="absolute inset-x-0 bottom-0 z-[3] flex flex-col gap-4 p-4 sm:p-7 lg:flex-row lg:items-end lg:justify-between">
            <div key={mode} className="animate-fade-in max-w-md" aria-live="polite">
              <div className="font-display text-[24px] font-extrabold leading-tight sm:text-[30px]">{t(mode)}</div>
              <p className="mt-1 text-[14.5px] leading-snug text-white/85 sm:text-[16px]">{t(`${mode}T`)}</p>
            </div>
            <div role="radiogroup" aria-label={t('eyebrow')} className="flex w-full gap-1 rounded-2xl bg-black/45 p-1.5 ring-1 ring-inset ring-white/15 backdrop-blur-md lg:w-auto">
              <button
                type="button"
                role="radio"
                aria-checked={mode === 'off'}
                aria-label={t('off')}
                onClick={() => pick('off')}
                className={cn('grid h-12 w-12 shrink-0 place-items-center rounded-xl transition-colors', mode === 'off' ? 'bg-white text-ink' : 'text-white/80 hover:bg-white/10')}
              >
                <Power className="h-[18px] w-[18px]" />
              </button>
              {MODES.map((m) => (
                <button
                  key={m.k}
                  type="button"
                  role="radio"
                  aria-checked={mode === m.k}
                  onClick={() => pick(m.k)}
                  className={cn('flex h-12 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-[14px] font-bold tabular-nums transition-colors lg:px-5', mode === m.k ? 'bg-white text-ink' : 'text-white/85 hover:bg-white/10')}
                >
                  <span className="h-3 w-3 rounded-full ring-1 ring-black/10" style={{ background: m.dot, boxShadow: `0 0 12px ${m.dot}` }} />
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <span className="text-[12px] text-white/45">{t('note')}</span>
          <ButtonLink to="/ndricimi" variant="light" iconRight={<ArrowRight className="h-4 w-4" />}>
            {t('cta')}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
