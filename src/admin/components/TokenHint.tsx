import { defineDict, useDict } from '@/i18n';

const TH = defineDict({
  me: { hint: '{a}, {b}… se popunjavaju same iz Konfiguracije (naziv, grad, telefon).' },
  sq: { hint: '{a}, {b}… plotësohen vetë nga Konfigurimet (emri, qyteti, telefoni).' },
  en: { hint: '{a}, {b}… are filled in automatically from Settings (name, town, phone).' },
});

/** Explains the shop tokens under a raw text field — only when the text uses one. */
export function TokenHint({ text, className = 'mt-1.5 text-[12px] text-muted' }: { text: string; className?: string }) {
  const t = useDict(TH, 'admin');
  return /\{shop\w*\}/.test(text) ? <p className={className}>{t('hint', { a: '{shop}', b: '{shopCity}' })}</p> : null;
}
