import { useState } from 'react';
import { toast } from 'sonner';
import { Copy, ExternalLink, Wand2 } from 'lucide-react';
import { Button, buttonClass } from '@/components/ui/Button';
import { Checkbox, Input } from '@/components/ui/Field';
import { defineDict, useDict } from '@/i18n';
import { isHex } from '@/lib/color';
import { href } from '@/lib/paths';
import { personalQuery, personalSettings, type Personal } from '@/lib/personalise';
import type { Settings } from '@/lib/types';
import { useDb } from '@/store/db';
import { Block } from './ui';

const PC = defineDict({
  me: {
    title: 'Personalizujte koncept za klijenta',
    text: 'Unesite naziv, grad i boju klijenta. Logo, tekstovi, kontakti i boje se menjaju na celom sajtu — ovde odmah, ili preko linka koji šaljete klijentu.',
    name: 'Naziv prodavnice', city: 'Grad', address: 'Adresa', phone: 'Telefon / WhatsApp', email: 'E-mail', color: 'Boja brenda',
    tour: 'Pokreni vođeni obilazak kada klijent otvori link', tourHint: 'Deset kratkih koraka kroz prodavnicu i panel.',
    apply: 'Primeni ovde', copy: 'Kopiraj link', open: 'Otvori link',
    applied: 'Koncept je personalizovan', copied: 'Link je kopiran', copyFail: 'Link nije kopiran — označite ga ručno', badColor: 'Boja mora biti HEX, npr. #1B736D',
    linkHint: 'Link važi samo u pregledaču onoga ko ga otvori; ne menja vašu demo verziju.',
  },
  sq: {
    title: 'Personalizo konceptin për një klient',
    text: 'Shkruani emrin, qytetin dhe ngjyrën e klientit. Logoja, tekstet, kontaktet dhe ngjyrat ndryshojnë në gjithë faqen — këtu menjëherë, ose përmes linkut që ia dërgoni klientit.',
    name: 'Emri i dyqanit', city: 'Qyteti', address: 'Adresa', phone: 'Telefoni / WhatsApp', email: 'E-maili', color: 'Ngjyra e markës',
    tour: 'Nis turin e udhëhequr kur klienti e hap linkun', tourHint: 'Dhjetë hapa të shkurtër nëpër dyqan dhe panel.',
    apply: 'Zbato këtu', copy: 'Kopjo linkun', open: 'Hap linkun',
    applied: 'Koncepti u personalizua', copied: 'Linku u kopjua', copyFail: 'Linku nuk u kopjua — zgjidheni me dorë', badColor: 'Ngjyra duhet të jetë HEX, p.sh. #1B736D',
    linkHint: 'Linku vlen vetëm në shfletuesin e atij që e hap; nuk e ndryshon demon tuaj.',
  },
  en: {
    title: 'Personalise the concept for a client',
    text: 'Enter the client’s name, town and colour. The logo, texts, contact data and colours change across the whole site — here right away, or through a link you send to the client.',
    name: 'Shop name', city: 'Town', address: 'Address', phone: 'Phone / WhatsApp', email: 'E-mail', color: 'Brand colour',
    tour: 'Start the guided tour when the client opens the link', tourHint: 'Ten short steps through the shop and the panel.',
    apply: 'Apply here', copy: 'Copy link', open: 'Open link',
    applied: 'The concept is personalised', copied: 'Link copied', copyFail: 'The link wasn’t copied — select it by hand', badColor: 'The colour must be HEX, e.g. #1B736D',
    linkHint: 'The link only affects the browser of whoever opens it; it doesn’t change your demo.',
  },
});

const FIELDS = ['name', 'city', 'address', 'phone', 'email'] as const;

export function PersonaliseCard({ readOnly, onApplied }: { readOnly?: boolean; onApplied: (s: Settings) => void }) {
  const t = useDict(PC, 'admin');
  const updateSettings = useDb((s) => s.updateSettings);
  const [p, setP] = useState<Personal>({});
  const [tour, setTour] = useState(true);
  const put = (k: keyof Personal, v: string) => setP((x) => ({ ...x, [k]: v }));

  const color = p.color?.trim() ? `#${p.color.trim().replace(/^#/, '')}` : '';
  const colorOk = !color || isHex(color);
  const clean = Object.fromEntries(Object.entries({ ...p, color }).map(([k, v]) => [k, v?.trim()]).filter(([, v]) => v)) as Personal;
  const ready = Object.keys(clean).length > 0 && colorOk;
  const link = `${window.location.origin}${href('/')}${ready ? `?${personalQuery(clean)}${tour ? '&tur=1' : ''}` : ''}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success(t('copied'));
    } catch {
      toast.error(t('copyFail'));
    }
  };
  const apply = () => {
    updateSettings(personalSettings(clean, useDb.getState().settings));
    onApplied(useDb.getState().settings);
    toast.success(t('applied'));
  };

  return (
    <Block>
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-ink text-white">
          <Wand2 className="h-[17px] w-[17px]" />
        </span>
        <div>
          <div className="text-[14.5px] font-semibold text-ink">{t('title')}</div>
          <p className="mt-0.5 max-w-2xl text-[12.5px] leading-snug text-muted">{t('text')}</p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {FIELDS.map((k) => (
          <Input key={k} label={t(k)} value={p[k] ?? ''} maxLength={60} disabled={readOnly} onChange={(e) => put(k, e.target.value)} />
        ))}
        <Input
          label={t('color')}
          value={p.color ?? ''}
          maxLength={7}
          placeholder="#1B736D"
          disabled={readOnly}
          error={colorOk ? undefined : t('badColor')}
          onChange={(e) => put('color', e.target.value)}
          trailing={<input type="color" aria-label={t('color')} disabled={readOnly} value={/^#[0-9a-f]{6}$/i.test(color) ? color : '#1b736d'} onChange={(e) => put('color', e.target.value)} className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent p-0" />}
        />
      </div>

      <Checkbox className="mt-4" checked={tour} onChange={setTour} label={t('tour')} description={t('tourHint')} />

      <div className="mt-4 break-all rounded-lg bg-[#f6f6f6] px-3.5 py-2.5 font-mono text-[12px] leading-relaxed text-ink-soft ring-1 ring-inset ring-black/[0.05]" data-testid="personal-link">
        {link}
      </div>
      <p className="mt-1.5 text-[12px] text-muted">{t('linkHint')}</p>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" shape="rounded" disabled={!ready || readOnly} onClick={apply} icon={<Wand2 className="h-4 w-4" />}>
          {t('apply')}
        </Button>
        <Button size="sm" shape="rounded" variant="outline" disabled={!ready} onClick={() => void copy()} icon={<Copy className="h-4 w-4" />}>
          {t('copy')}
        </Button>
        {ready && (
          <a href={link} target="_blank" rel="noreferrer" className={buttonClass({ variant: 'ghost', size: 'sm', shape: 'rounded' })}>
            <ExternalLink className="h-4 w-4" /> {t('open')}
          </a>
        )}
      </div>
    </Block>
  );
}
