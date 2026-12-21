import { useCallback, useSyncExternalStore } from 'react';
import { BRAND } from '@/brand';
import { useUi } from '@/store/ui';
import type { L10n, Lang } from '@/lib/types';

/** Albanian is the shop's main language, English the second; `me` holds Serbian (off unless enabled in Settings). */
export const LANGS: { code: Lang; label: string; short: string; htmlLang: string }[] = [
  { code: 'sq', label: 'Shqip', short: 'SQ', htmlLang: 'sq' },
  { code: 'en', label: 'English', short: 'EN', htmlLang: 'en' },
  { code: 'me', label: 'Srpski', short: 'SR', htmlLang: 'sr-Latn' },
];

export type Scope = 'site' | 'admin';

type Vars = Record<string, string | number>;

/**
 * Define a typed dictionary. `me` is the source of truth; TypeScript enforces
 * that `sq` and `en` provide exactly the same keys.
 *
 *   const dict = defineDict({ me: { hello: 'Zdravo {name}' }, sq: { hello: 'Përshëndetje {name}' }, en: { hello: 'Hello {name}' } });
 *   const t = useDict(dict);   t('hello', { name: 'Ana' })
 */
export function defineDict<T extends Record<string, string>>(d: {
  me: T;
  sq: NoInfer<Record<keyof T, string>>;
  en: NoInfer<Record<keyof T, string>>;
}) {
  return d as { me: T; sq: Record<keyof T, string>; en: Record<keyof T, string> };
}

/* ---------------- Shop tokens ---------------- */
// Texts never spell out the shop: they use {shop}, {shopCity}, {shopAddress}, {shopPhone}, {shopEmail},
// {shopDomain} and {shopWa}. The values follow Settings, so renaming the shop re-brands every page.
type ShopSource = { companyName: string; city: string; address: string; phone: string; whatsapp?: string; email: string; adminEmail?: string };

const tokensFor = (s: ShopSource): Vars => ({
  shop: s.companyName || BRAND.name,
  shopCity: s.city,
  shopAddress: s.address,
  shopPhone: s.phone,
  shopEmail: s.email,
  shopDomain: s.adminEmail?.split('@')[1] || BRAND.domain,
  shopWa: (s.whatsapp || s.phone).replace(/\D/g, ''),
});

let shopTokens = tokensFor({ companyName: BRAND.name, city: BRAND.city, address: BRAND.address, phone: BRAND.phone, email: BRAND.email });
let shopKey = JSON.stringify(shopTokens);
const listeners = new Set<() => void>();

/** Called by the data store whenever Settings change. */
export function setShopTokens(s: ShopSource) {
  const next = tokensFor(s);
  const key = JSON.stringify(next);
  if (key === shopKey) return;
  shopTokens = next;
  shopKey = key;
  listeners.forEach((fn) => fn());
}

/** Re-renders the caller when the shop's name or contact data change. */
const useShopKey = () =>
  useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => shopKey,
  );

/** Fills {placeholders}: explicit vars first, then the shop tokens; unknown ones stay as written. */
export function interpolate(s: string, vars?: Vars) {
  if (!s.includes('{')) return s;
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars?.[k] ?? shopTokens[k] ?? `{${k}}`));
}

export function useLang(scope: Scope = 'site'): Lang {
  return useUi((s) => (scope === 'admin' ? s.adminLang : s.lang));
}

export function useDict<T extends Record<string, string>>(
  dict: { me: T; sq: Record<keyof T, string>; en: Record<keyof T, string> },
  scope: Scope = 'site',
) {
  const lang = useLang(scope);
  const shop = useShopKey();
  return useCallback(
    (key: keyof T & string, vars?: Vars) => interpolate((dict[lang][key] ?? dict.sq[key] ?? dict.me[key] ?? key) as string, vars),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dict, lang, shop],
  );
}

/** Pick the right language from a localized value (falls back to Albanian, then English, then Serbian). */
export function lt(v: L10n | null | undefined, lang: Lang): string {
  if (!v) return '';
  const code = ([lang, 'sq', 'en', 'me'] as const).find((c) => v[c]?.trim());
  return code ? interpolate(v[code]) : '';
}

export function useL(scope: Scope = 'site') {
  const lang = useLang(scope);
  const shop = useShopKey();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useCallback((v: L10n | null | undefined) => lt(v, lang), [lang, shop]);
}

export const emptyL10n = (): L10n => ({ me: '', sq: '', en: '' });
export const l10n = (me: string, sq: string, en: string): L10n => ({ me, sq, en });
