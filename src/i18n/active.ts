import { useMemo } from 'react';
import type { L10n, Lang } from '@/lib/types';
import { useDb } from '@/store/db';
import { LANGS } from './index';

type Enabled = Record<Lang, boolean>;
const pick = (enabled: Enabled) => LANGS.filter((l) => l.code === 'sq' || enabled[l.code]);

/**
 * Languages switched on in Settings → Languages, Albanian always first and always on.
 * Every language switcher and translation tab (storefront and CMS) shows only these.
 */
export function useActiveLangs() {
  const enabled = useDb((s) => s.settings.languages);
  return useMemo(() => pick(enabled), [enabled]);
}

/** The same list outside React (checks, summaries). */
export const activeLangCodes = (): Lang[] => pick(useDb.getState().settings.languages).map((l) => l.code);

/**
 * Set one language of a text. Albanian is the base: while Serbian is switched off its hidden copy follows
 * the Albanian text (a real translation stays untouched), so it is never empty if the language is enabled later.
 */
export function withText(v: L10n, lang: Lang, text: string): L10n {
  const next = { ...v, [lang]: text };
  const follows = !v.me?.trim() || v.me === v.sq;
  if (lang === 'sq' && follows && !useDb.getState().settings.languages.me) next.me = text;
  return next;
}
