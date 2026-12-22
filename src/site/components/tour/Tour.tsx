import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { defineDict, useDict } from '@/i18n';
import { useUi } from '@/store/ui';
import { useDb } from '@/store/db';
import { useTour } from './store';

/**
 * Self-guided tour of the concept: walks through the shop and the CMS, lighting up one thing at a time.
 * Started from the demo badge or by a personalised link with `&tur=1`.
 */
const T = defineDict({
  me: {
    next: 'Dalje', back: 'Nazad', close: 'Završi obilazak', done: 'Isprobajte sami', of: '{a} od {b}',
    s1: 'Ovo je {shop}', s1t: 'Online prodavnica sa vašim nazivom, bojama i kontaktima. Pokazaćemo vam šta može, korak po korak.',
    s2: 'Kupac bira sam', s2t: 'Boja, veličina, količina. Fotografija prati izabranu boju, a cena se računa odmah.',
    s3: 'Firme šalju spisak', s3t: 'Više proizvoda sa količinama u jednom zahtevu, umesto deset poruka.',
    s4: 'Porudžbina na WhatsApp', s4t: 'Kupac piše jednim dodirom, a poruka stiže već sastavljena.',
    s5: 'Isprobavanje boja', s5t: 'Fasada i soba se boje na ekranu. Izabrana kombinacija stiže vama kao upit.',
    s6: 'Koliko svetla treba', s6t: 'Kupac unese prostorije i dobije spisak vaših svetiljki.',
    s7: 'Vaš panel', s7t: 'Sve stiže ovde: porudžbine, upiti i ono što danas treba uraditi.',
    s8: 'Ponuda jednim klikom', s8t: 'Spisak kupca postaje ponuda. Vi upisujete samo cene koje nedostaju.',
    s9: 'Sajt menjate sami', s9t: 'Slike, tekstovi i redosled sekcija, sa pregledom pre objavljivanja.',
    s10: 'To je to', s10t: 'Proizvodi, cene i porudžbine su primeri. Slobodno kliknite, ne možete ništa pokvariti.',
  },
  sq: {
    next: 'Vazhdo', back: 'Mbrapa', close: 'Mbylle turin', done: 'Provojeni vetë', of: '{a} nga {b}',
    s1: 'Ky është {shop}', s1t: 'Dyqan online me emrin, ngjyrat dhe kontaktet tuaja. Po jua tregojmë hap pas hapi çfarë bën.',
    s2: 'Klienti zgjedh vetë', s2t: 'Ngjyra, madhësia, sasia. Fotoja ndjek ngjyrën e zgjedhur dhe çmimi llogaritet menjëherë.',
    s3: 'Firmat dërgojnë listë', s3t: 'Shumë produkte me sasi në një kërkesë të vetme, në vend të dhjetë mesazheve.',
    s4: 'Porosi në WhatsApp', s4t: 'Klienti ju shkruan me një prekje dhe mesazhi vjen i përgatitur.',
    s5: 'Provohen ngjyrat', s5t: 'Fasada dhe dhoma lyhen në ekran. Kombinimi i zgjedhur ju vjen si kërkesë.',
    s6: 'Sa drita duhen', s6t: 'Klienti shkruan hapësirat dhe merr një listë me dritat tuaja.',
    s7: 'Paneli juaj', s7t: 'Gjithçka vjen këtu: porositë, kërkesat dhe çfarë duhet bërë sot.',
    s8: 'Oferta me një klik', s8t: 'Lista e klientit bëhet ofertë. Ju shkruani vetëm çmimet që mungojnë.',
    s9: 'Faqen e ndryshoni vetë', s9t: 'Fotot, tekstet dhe renditja e seksioneve, me parapamje para publikimit.',
    s10: 'Kaq ishte', s10t: 'Produktet, çmimet dhe porositë janë shembuj. Klikoni lirshëm, nuk prishni asgjë.',
  },
  en: {
    next: 'Next', back: 'Back', close: 'End the tour', done: 'Try it yourself', of: '{a} of {b}',
    s1: 'This is {shop}', s1t: 'An online shop with your name, colours and contact details. We’ll show you what it does, step by step.',
    s2: 'Customers choose for themselves', s2t: 'Colour, size, quantity. The photo follows the colour and the price updates at once.',
    s3: 'Businesses send a list', s3t: 'Many products with quantities in one request, instead of ten messages.',
    s4: 'Orders on WhatsApp', s4t: 'Customers write to you with one tap and the message arrives ready-made.',
    s5: 'Trying colours', s5t: 'A facade and a room are painted on screen. The chosen combination reaches you as an enquiry.',
    s6: 'How many lights', s6t: 'Customers enter their rooms and get a list of your lights.',
    s7: 'Your panel', s7t: 'Everything arrives here: orders, enquiries and what needs doing today.',
    s8: 'A quote in one click', s8t: 'The customer’s list becomes a quote. You only type the prices that are missing.',
    s9: 'You change the site yourself', s9t: 'Pictures, texts and the order of sections, with a preview before publishing.',
    s10: 'That’s it', s10t: 'Products, prices and orders are examples. Click around freely, you can’t break anything.',
  },
});

type N = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
/** `sel`: what to light up (first visible match); without it the card sits in the middle.
 *  `act`: a button pressed on arrival so the page shows something. */
const STEPS: { path: string; sel?: string; act?: string; n: N }[] = [
  { path: '/', n: 1 },
  { path: '/proizvod/jakne-pune-softshell', sel: '[data-tour="options"]', n: 2 },
  { path: '/proizvod/jakne-pune-softshell', sel: '[data-tour="quote"]', n: 3 },
  { path: '/', sel: '[data-tour="whatsapp"]', n: 4 },
  { path: '/ngjyra', sel: '[data-tour="studio"]', act: '[data-tour="studio-scheme"]', n: 5 },
  { path: '/ndricimi', sel: '[data-tour="planner"]', act: '[data-tour="planner-example"]', n: 6 },
  { path: '/admin', sel: 'main', n: 7 },
  { path: '/admin/kontakti/ponude?id=q-032', sel: 'main', n: 8 },
  { path: '/admin/prodavnica/editor', sel: 'main', n: 9 },
  { path: '/', n: 10 },
];

/** Last known path, readable from the stable `end` callback. */
const lastPath = { current: '/' };

interface Box { x: number; y: number; w: number; h: number }
const PAD = 10;

function visible(sel: string) {
  return [...document.querySelectorAll<HTMLElement>(sel)].find((e) => e.offsetWidth > 0 && e.offsetHeight > 0);
}

export function Tour() {
  const step = useTour((s) => s.step);
  return step >= 0 ? <TourLayer step={step} /> : null;
}

function TourLayer({ step }: { step: number }) {
  const admin = STEPS[step].path.startsWith('/admin');
  const t = useDict(T, admin ? 'admin' : 'site');
  const { go, stop } = useTour();
  const navigate = useNavigate();
  const location = useLocation();
  const [box, setBox] = useState<Box | null>(null);
  const [ready, setReady] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 360, h: 220 });
  const s = STEPS[step];
  const last = step === STEPS.length - 1;

  const end = useCallback(() => {
    stop();
    if (lastPath.current.startsWith('/admin')) navigate('/');
  }, [navigate, stop]);

  // keep the CMS in the visitor's language and let them in (demo login)
  useEffect(() => {
    const ui = useUi.getState();
    ui.setAdminLang(ui.lang);
    if (!ui.adminAuthed) ui.login();
  }, []);

  useEffect(() => {
    lastPath.current = location.pathname;
  }, [location.pathname]);

  // go to the step's page, wait for its target, bring it into view
  useEffect(() => {
    setReady(false);
    if (location.pathname + location.search !== s.path) navigate(s.path);
    let raf = 0;
    let tries = 0;
    let settle = 0;
    const seek = () => {
      const el = s.sel ? visible(s.sel) : null;
      if ((s.sel && !el) || window.location.pathname.slice(import.meta.env.BASE_URL.length - 1) !== s.path.split('?')[0]) {
        if (tries++ < 240) raf = requestAnimationFrame(seek);
        else setReady(true); // target missing: show the card on its own
        return;
      }
      if (s.act) visible(s.act)?.click();
      if (!el) window.scrollTo({ top: 0, behavior: 'instant' });
      else if (getComputedStyle(el).position !== 'fixed' && !el.closest('.fixed')) {
        const r = el.getBoundingClientRect();
        const room = window.innerHeight - Math.min(r.height, window.innerHeight * 0.6);
        window.scrollTo({ top: Math.max(0, window.scrollY + r.top - Math.max(96, room * 0.3)), behavior: 'instant' });
      }
      settle = window.setTimeout(() => setReady(true), 420);
    };
    settle = window.setTimeout(() => (raf = requestAnimationFrame(seek)), 60);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(settle);
    };
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  // follow the target while the page moves or reflows
  useEffect(() => {
    if (!ready) return;
    let raf = 0;
    const follow = () => {
      const el = s.sel ? visible(s.sel) : null;
      const r = el?.getBoundingClientRect();
      const b = r && { x: Math.max(6, r.left - PAD), y: Math.max(6, r.top - PAD), w: 0, h: 0 };
      if (r && b) {
        b.w = Math.min(window.innerWidth - 6, r.right + PAD) - b.x;
        b.h = Math.min(window.innerHeight - 6, r.bottom + PAD) - b.y;
      }
      setBox((o) => (b ? (o && Math.abs(o.x - b.x) + Math.abs(o.y - b.y) + Math.abs(o.w - b.w) + Math.abs(o.h - b.h) < 1 ? o : b) : null));
      raf = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(raf);
  }, [ready, s.sel]);

  useLayoutEffect(() => {
    if (card.current) setSize({ w: card.current.offsetWidth, h: card.current.offsetHeight });
  }, [step, ready]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') end();
      else if (e.key === 'ArrowRight' && !last) go(step + 1);
      else if (e.key === 'ArrowLeft' && step > 0) go(step - 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, last, go, end]);

  useEffect(() => {
    if (ready) card.current?.focus({ preventScroll: true });
  }, [ready, step]);

  // beside the target when there is room, otherwise pinned to the nearest free edge
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const phone = vw < 720;
  let x = (vw - size.w) / 2;
  let y = (vh - size.h) / 2;
  if (phone) y = box && box.y + box.h / 2 > vh * 0.55 ? 12 : vh - size.h - 12;
  else if (box) {
    if (vw - (box.x + box.w) > size.w + 34) { x = box.x + box.w + 18; y = box.y + box.h / 2 - size.h / 2; }
    else if (box.x > size.w + 34) { x = box.x - size.w - 18; y = box.y + box.h / 2 - size.h / 2; }
    else { x = vw - size.w - 28; y = vh - size.h - 28; }
  }
  x = Math.max(12, Math.min(vw - size.w - 12, x));
  y = Math.max(12, Math.min(vh - size.h - 12, y));

  return (
    <div className="fixed inset-0 z-[200]" data-tour-layer>
      {/* blocks the page and, around the target, dims it */}
      <div className="absolute inset-0" onClick={(e) => e.stopPropagation()} />
      {ready && box ? (
        <div className="pointer-events-none absolute rounded-[20px] ring-2 ring-amber-400 transition-[left,top,width,height] duration-300 ease-out" style={{ left: box.x, top: box.y, width: box.w, height: box.h, boxShadow: '0 0 0 200vmax rgb(6 14 14 / .62)' }} />
      ) : (
        <div className="absolute inset-0 bg-[rgb(6_14_14/.62)]" />
      )}
      <div
        ref={card}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        tabIndex={-1}
        className="absolute w-[min(380px,calc(100vw-24px))] rounded-[22px] bg-white p-6 text-[#121a24] shadow-[0_40px_90px_-30px_rgb(0_0_0/.7)] outline-none transition-[left,top,opacity] duration-300"
        style={{ left: x, top: y, opacity: ready ? 1 : 0 }}
      >
        <div className="flex items-center justify-between gap-3">
          <span className="text-[12px] font-bold tabular-nums text-[#5d6979]">{t('of', { a: step + 1, b: STEPS.length })}</span>
          <button type="button" onClick={end} aria-label={t('close')} title={t('close')} className="-mr-2 -mt-2 grid h-9 w-9 place-items-center rounded-full text-[#5d6979] hover:bg-black/5">
            <X className="h-[18px] w-[18px]" />
          </button>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-black/[0.08]">
          <div className="h-full rounded-full bg-amber-400 transition-[width] duration-500" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
        <h2 id="tour-title" className="mt-4 font-display text-[23px] font-extrabold leading-tight tracking-tight">{t(`s${s.n}`)}</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-[#4a5564]">{t(`s${s.n}t`)}</p>
        <div className="mt-5 flex items-center justify-between gap-3">
          <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-[14px] font-semibold text-[#4a5564] hover:bg-black/5 disabled:invisible">
            <ArrowLeft className="h-4 w-4" /> {t('back')}
          </button>
          <button type="button" onClick={() => (last ? end() : go(step + 1))} className="inline-flex h-11 items-center gap-2 rounded-full bg-amber-400 px-6 text-[14.5px] font-bold text-[#121a24] hover:bg-amber-300">
            {last ? t('done') : t('next')} {!last && <ArrowRight className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}

/** `?tur=1` on any storefront link starts the tour once the shop is on screen. */
let pending = new URLSearchParams(window.location.search).get('tur') === '1';

export function useTourFromLink() {
  const start = useTour((s) => s.start);
  const ready = useDb((s) => s.products.length > 0);
  useEffect(() => {
    if (!ready || !pending) return;
    const id = window.setTimeout(() => {
      pending = false;
      const q = new URLSearchParams(window.location.search);
      q.delete('tur');
      window.history.replaceState(window.history.state, '', window.location.pathname + (q.size ? `?${q}` : '') + window.location.hash);
      start();
    }, 1900); // let the opening burst play first
    return () => clearTimeout(id);
  }, [ready, start]);
}
