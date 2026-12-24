import { ArrowRight, BadgeCheck, Clock, Lightbulb, Mail, MapPin, MessageCircle, Phone, Truck } from 'lucide-react';
import { Accent, Reveal } from '@/components/ui/misc';
import { MapCard } from '@/site/components/content/MapCard';
import { Storefront } from '@/site/components/Storefront';
import { WhatsAppLink } from '@/site/components/quote';
import { ButtonLink, buttonClass } from '@/components/ui/Button';
import { LogoMark } from '@/components/brand/Logo';
import { Breadcrumbs, SectionHeading } from '@/site/components/SectionHeading';
import { usePageTitle } from '@/site/layout/SiteLayout';
import { CtaBand, ProcessSteps, StatsBand } from '@/site/components/company/Blocks';
import { pad2, telHref, useHomeData } from '@/site/components/company/data';
import { defineDict, useDict, useL } from '@/i18n';
import { site } from '@/i18n/site';
import { useSettings } from '@/store/hooks';
import { cn } from '@/lib/utils';

const T = defineDict({
  me: {
    eyebrow: 'O nama',
    title: 'Prodavnica u {shopCity} — *za celo Kosovo*.',
    ourWork: 'Pogledaj proizvode',
    country: 'Kosovo',
    floatSub: 'Prodaja · Dostava · Savet',
    valuesEyebrow: 'Kako radimo',
    valuesTitle: 'Ono na šta *možete računati*',
    valuesText: 'Mala prodavnica, direktan kontakt: pišete nam, mi odgovaramo i šaljemo.',
    v1t: 'Poznati brendovi',
    v1: 'Torvo, Ferrano, Karro, Luvara — alat, radna odeća i rasveta koje i sami prodajemo svaki dan.',
    v2t: 'Porudžbina kako vam odgovara',
    v2: 'Online, porukom na WhatsApp-u ili Facebook-u, telefonom ili u prodavnici — kako vam je lakše.',
    v3t: 'Dostava širom Kosova',
    v3: 'Šaljemo u svaki grad na Kosovu; u {shopCity} možete i lično preuzeti porudžbinu.',
    v4t: 'Iskren savet',
    v4: 'Pomažemo da izaberete pravu rasvetu, LED traku, alat ili boju — i kada vam treba manje nego što ste mislili.',
    allServices: 'Kako radimo',
    showEyebrow: 'Prodavnica',
    showTitle: 'Posetite nas u *{shopCity}*',
    showText: 'Svratite u prodavnicu, {shopAddress} — pogledajte robu, pitajte za cene i preuzmite porudžbinu.',
    address: 'Adresa',
    phone: 'Telefon i WhatsApp',
    email: 'E-mail',
    openMap: 'Otvori mapu',
  },
  sq: {
    eyebrow: 'Rreth nesh',
    title: 'Një dyqan — *për gjithë Kosovën*.',
    ourWork: 'Shiko produktet',
    country: 'Kosovë',
    floatSub: 'Shitje · Dërgesë · Këshillë',
    valuesEyebrow: 'Si punojmë',
    valuesTitle: 'Ajo për të cilën *mund të llogaritni*',
    valuesText: 'Dyqan i vogël, kontakt i drejtpërdrejtë: na shkruani, ne përgjigjemi dhe e dërgojmë.',
    v1t: 'Marka të njohura',
    v1: 'Torvo, Ferrano, Karro, Luvara — vegla, veshje pune dhe ndriçim që i shesim çdo ditë.',
    v2t: 'Porosi si t’ju përshtatet',
    v2: 'Online, me mesazh në WhatsApp ose Facebook, me telefon ose në dyqan — si e keni më lehtë.',
    v3t: 'Dërgesë në të gjithë Kosovën',
    v3: 'Dërgojmë në çdo qytet të Kosovës; në {shopCity} mund ta merrni porosinë edhe vetë.',
    v4t: 'Këshillë e sinqertë',
    v4: 'Ju ndihmojmë të zgjidhni ndriçimin, LED shiritin, veglën ose ngjyrën e duhur — edhe kur ju duhet më pak se sa menduat.',
    allServices: 'Si punojmë',
    showEyebrow: 'Dyqani',
    showTitle: 'Na vizitoni në *{shopCity}*',
    showText: 'Ejani në dyqan në {shopAddress} — shikoni mallin, pyetni për çmimet dhe merrni porosinë tuaj.',
    address: 'Adresa',
    phone: 'Telefoni dhe WhatsApp',
    email: 'E-mail',
    openMap: 'Hap hartën',
  },
  en: {
    eyebrow: 'About us',
    title: 'One shop — *for all of Kosovo*.',
    ourWork: 'Browse products',
    country: 'Kosovo',
    floatSub: 'Sales · Delivery · Advice',
    valuesEyebrow: 'How we work',
    valuesTitle: 'What you can *count on*',
    valuesText: 'A small shop with direct contact: you message us, we reply and ship.',
    v1t: 'Known brands',
    v1: 'Torvo, Ferrano, Karro, Luvara — tools, workwear and lighting we sell every day.',
    v2t: 'Order the way you like',
    v2: 'Online, by WhatsApp or Facebook message, by phone or in the shop — whatever is easiest.',
    v3t: 'Delivery across Kosovo',
    v3: 'We ship to every town in Kosovo; in {shopCity} you can also pick up your order yourself.',
    v4t: 'Honest advice',
    v4: 'We help you pick the right light, LED strip, tool or paint — even when you need less than you thought.',
    allServices: 'How we work',
    showEyebrow: 'The shop',
    showTitle: 'Visit us in *{shopCity}*',
    showText: 'Drop by the shop at {shopAddress} — see the stock, ask about prices and pick up your order.',
    address: 'Address',
    phone: 'Phone & WhatsApp',
    email: 'E-mail',
    openMap: 'Open map',
  },
});

const VALUES = [
  { icon: BadgeCheck, title: 'v1t', text: 'v1' },
  { icon: MessageCircle, title: 'v2t', text: 'v2' },
  { icon: Truck, title: 'v3t', text: 'v3' },
  { icon: Lightbulb, title: 'v4t', text: 'v4' },
] as const;

export default function About() {
  const ts = useDict(site);
  const t = useDict(T);
  const l = useL();
  const settings = useSettings();
  const stats = useHomeData('stats');
  const process = useHomeData('process');
  usePageTitle(ts('nav_about'));

  const hours = l(settings.hours)
    .split('·')
    .map((s) => s.trim())
    .filter(Boolean);

  const contactRows = [
    { icon: MapPin, label: t('address'), value: [settings.address, settings.city].filter(Boolean).join(', '), href: settings.mapUrl, external: true },
    { icon: Clock, label: ts('hours'), value: hours, href: undefined, external: false },
    { icon: Phone, label: t('phone'), value: settings.phone, href: telHref(settings.phone), external: false },
    { icon: Mail, label: t('email'), value: settings.email, href: `mailto:${settings.email}`, external: false },
  ];

  return (
    <>
      {/* Hero: the shop front with the shop's own name on the sign */}
      <section className="relative isolate overflow-hidden bg-brand-900 bg-linear-to-br from-brand-700 via-brand-800 to-brand-900">
        <div className="bg-stripes absolute inset-0 -z-10 opacity-70" />
        <div className="container-x pt-7 sm:pt-9">
          <Breadcrumbs items={[{ label: ts('nav_about') }]} tone="light" />
          <div className="mt-8 grid animate-fade-up gap-6 sm:mt-12 lg:grid-cols-[1.05fr_1fr] lg:items-end lg:gap-16">
            <div>
              <div className="eyebrow mb-3 text-amber-400!">{t('eyebrow')}</div>
              <h1 className="display text-[40px] leading-[1.02] text-white sm:text-[60px]">
                <Accent text={t('title')} accentClassName="text-amber-400!" />
              </h1>
            </div>
            <div>
              <p className="max-w-xl text-[16px] leading-relaxed text-paper/75 sm:text-[17px]">{l(settings.about)}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink to="/produktet" size="lg" iconRight={<ArrowRight className="h-4 w-4" />} className="bg-amber-400! text-brand-900! hover:bg-amber-300!">
                  {t('ourWork')}
                </ButtonLink>
                <ButtonLink to="/kontakt" size="lg" className="bg-white/10! text-white! ring-1 ring-inset ring-white/25 hover:bg-white/20!">
                  {ts('nav_contact')}
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
        <div className="relative mt-10 sm:container-x sm:mt-12">
          <Storefront className="shadow-[0_-30px_80px_-40px_rgb(0_0_0/0.6)] sm:rounded-t-[32px]" />
          <div className="absolute left-4 top-4 hidden items-center gap-3 rounded-2xl bg-white p-3 pr-5 shadow-xl sm:left-12 sm:flex lg:left-14">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-paper ring-1 ring-line">
              <LogoMark className="h-6" />
            </span>
            <span className="leading-tight">
              <span className="block font-display text-[15px] font-extrabold text-ink">{l(settings.tagline)}</span>
              <span className="mt-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-brand-700">{t('floatSub')}</span>
            </span>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 sm:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <Reveal className="lg:sticky lg:top-32 lg:self-start">
            <SectionHeading eyebrow={t('valuesEyebrow')} title={t('valuesTitle')} subtitle={t('valuesText')} />
          </Reveal>
          <div className="swipe grid gap-4 sm:grid-cols-2 lg:gap-5">
            {VALUES.map((v, i) => {
              const Icon = v.icon;
              const tone = i === 1 || i === 2;
              return (
                <Reveal key={v.title} delay={(i % 2) * 110} className="h-full">
                  <div className={cn('h-full', i % 2 === 1 && 'sm:translate-y-12')}>
                    <div className={cn('group flex h-full flex-col rounded-3xl p-7 ring-1 transition-[box-shadow,transform] duration-500 hover:-translate-y-1 hover:shadow-[0_28px_60px_-34px_rgba(19,36,59,0.4)] sm:p-8', tone ? 'bg-sand/70 ring-sand-2' : 'bg-white ring-line')}>
                      <div className="flex items-center justify-between">
                        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-600 text-white transition-transform duration-500 group-hover:-rotate-6">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="display text-[15px] text-muted">{pad2(i + 1)}</span>
                      </div>
                      <h3 className="display mt-10 text-[24px] leading-tight text-ink">{t(v.title)}</h3>
                      <p className="mt-3 text-[15px] leading-relaxed text-muted">{t(v.text)}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {stats && <StatsBand data={stats} />}

      {process && (
        <ProcessSteps
          data={process}
          action={
            <ButtonLink to="/sherbimet" variant="outline" iconRight={<ArrowRight className="h-4 w-4" />}>
              {t('allServices')}
            </ButtonLink>
          }
        />
      )}

      {/* Showroom */}
      <section className="pt-24 sm:pt-28">
        <div className="container-x">
          <Reveal>
            <div className="grid overflow-hidden rounded-[36px] bg-white ring-1 ring-line lg:grid-cols-[1.05fr_1fr]">
              <MapCard className="min-h-[420px] rounded-none! ring-0! lg:min-h-full" />
              <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
                <div className="eyebrow">{t('showEyebrow')}</div>
                <h2 className="display mt-3 text-[36px] leading-[1.05] text-ink sm:text-[48px]">
                  <Accent text={t('showTitle')} />
                </h2>
                <p className="mt-4 max-w-md text-[16px] leading-relaxed text-muted">{t('showText')}</p>
                <ul className="mt-8 divide-y divide-line border-y border-line">
                  {contactRows.map((r) => {
                    const Icon = r.icon;
                    const body = Array.isArray(r.value) ? (
                      r.value.map((line) => <span key={line} className="block">{line}</span>)
                    ) : (
                      r.value
                    );
                    return (
                      <li key={r.label} className="flex items-start gap-4 py-4">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
                          <Icon className="h-[18px] w-[18px]" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">{r.label}</div>
                          {r.href ? (
                            <a
                              href={r.href}
                              {...(r.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                              className="link-u mt-0.5 inline-block break-words text-[15.5px] font-semibold text-ink"
                            >
                              {body}
                            </a>
                          ) : (
                            <div className="mt-0.5 text-[15.5px] font-semibold text-ink">{body}</div>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a href={telHref(settings.phone)} className={buttonClass({ variant: 'outline', size: 'lg' })}>
                    <Phone className="h-4 w-4" /> {ts('callUs')}
                  </a>
                  <WhatsAppLink size="lg" label="WhatsApp" />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand image="/images/misc/koleksioni.webp" />
    </>
  );
}
