import type { Lang, Unit } from './types';

const LOCALE: Record<Lang, string> = { me: 'de-DE', sq: 'de-DE', en: 'en-IE' };
const DATE_LOCALE: Record<Lang, string> = { me: 'sr-Latn-ME', sq: 'sq-AL', en: 'en-GB' };

/** 1.249,00 € (ME/SQ) — €1,249.00 (EN) */
export function money(value: number, lang: Lang = 'me', opts: { decimals?: boolean } = {}) {
  const decimals = opts.decimals ?? true;
  return new Intl.NumberFormat(LOCALE[lang], {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: decimals ? 2 : 0,
  }).format(value);
}

/** Compact money for charts/KPIs: 12,4k € */
export function moneyCompact(value: number, lang: Lang = 'me') {
  if (Math.abs(value) < 10000) return money(value, lang, { decimals: false });
  return new Intl.NumberFormat(LOCALE[lang], {
    style: 'currency',
    currency: 'EUR',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);
}

export function num(value: number, lang: Lang = 'me', maxDecimals = 2) {
  return new Intl.NumberFormat(LOCALE[lang], { maximumFractionDigits: maxDecimals }).format(value);
}

/**
 * Chrome ships without Albanian Intl data, so `Intl.DateTimeFormat('sq-AL')` silently falls back to
 * English ("Sunday, 4 October"). `date()` spells the Albanian names out itself (CLDR forms) whenever the
 * browser cannot do it.
 */
const SQ_NATIVE = (() => {
  try {
    return Intl.DateTimeFormat.supportedLocalesOf(['sq']).length > 0;
  } catch {
    return false;
  }
})();

const SQ_MONTHS = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'];
const SQ_MONTHS_SHORT = ['jan', 'shk', 'mar', 'pri', 'maj', 'qer', 'korr', 'gush', 'sht', 'tet', 'nën', 'dhj'];
const SQ_DAYS = ['e diel', 'e hënë', 'e martë', 'e mërkurë', 'e enjte', 'e premte', 'e shtunë'];
const SQ_DAYS_SHORT = ['Die', 'Hën', 'Mar', 'Mër', 'Enj', 'Pre', 'Sht'];

function sqDate(d: Date, o: Intl.DateTimeFormatOptions) {
  const dm: string[] = [];
  const p2 = (n: number, f?: string) => (f === '2-digit' ? String(n).padStart(2, '0') : String(n));
  if (o.day) dm.push(p2(d.getDate(), o.day));
  if (o.month) {
    const m = d.getMonth();
    dm.push(o.month === 'long' ? SQ_MONTHS[m] : o.month === 'short' || o.month === 'narrow' ? SQ_MONTHS_SHORT[m] : p2(m + 1, o.month));
  }
  if (o.year) dm.push(String(d.getFullYear()));
  const numeric = o.month === 'numeric' || o.month === '2-digit';
  const wd = o.weekday ? (o.weekday === 'long' ? SQ_DAYS[d.getDay()] : SQ_DAYS_SHORT[d.getDay()]) : '';
  const time = o.hour || o.minute ? new Intl.DateTimeFormat('en-GB', { hour: o.hour, minute: o.minute }).format(d) : '';
  return [[wd, dm.join(numeric ? '.' : ' ')].filter(Boolean).join(', '), time].filter(Boolean).join(', ');
}

export function date(iso: string | Date, lang: Lang = 'me', opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) {
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  if (lang === 'sq' && !SQ_NATIVE && !Number.isNaN(d.getTime())) return sqDate(d, opts);
  try {
    return new Intl.DateTimeFormat(DATE_LOCALE[lang], opts).format(d);
  } catch {
    return new Intl.DateTimeFormat('en-GB', opts).format(d);
  }
}

export function dateTime(iso: string, lang: Lang = 'me') {
  return date(iso, lang, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

const REL: Record<Lang, { now: string; min: string; h: string; d: string; ago: (s: string) => string }> = {
  me: { now: 'upravo sada', min: 'min', h: 'h', d: 'd', ago: (s) => `prije ${s}` },
  sq: { now: 'tani', min: 'min', h: 'orë', d: 'ditë', ago: (s) => `para ${s}` },
  en: { now: 'just now', min: 'min', h: 'h', d: 'd', ago: (s) => `${s} ago` },
};

export function timeAgo(iso: string, lang: Lang = 'me') {
  const r = REL[lang];
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return r.now;
  if (diff < 3600) return r.ago(`${Math.floor(diff / 60)} ${r.min}`);
  if (diff < 86400) return r.ago(`${Math.floor(diff / 3600)} ${r.h}`);
  if (diff < 86400 * 30) return r.ago(`${Math.floor(diff / 86400)} ${r.d}`);
  return date(iso, lang);
}

const UNIT_LABEL: Record<Lang, Record<Unit, string>> = {
  me: { kom: 'kom', m2: 'm²', m: 'm', set: 'set' },
  sq: { kom: 'copë', m2: 'm²', m: 'm', set: 'set' },
  en: { kom: 'pc', m2: 'm²', m: 'm', set: 'set' },
};

export function unitLabel(unit: Unit, lang: Lang = 'me') {
  return UNIT_LABEL[lang][unit];
}

/** "/ m²" style suffix for prices */
export function perUnit(unit: Unit, lang: Lang = 'me') {
  return `/ ${unitLabel(unit, lang)}`;
}
