import { Check, CheckCheck } from 'lucide-react';
import { LogoMark } from '@/components/brand/Logo';
import { Img } from '@/components/ui/misc';
import { defineDict, useDict, useL, useLang } from '@/i18n';
import { useActiveProducts, useSettings } from '@/store/hooks';
import { needsQuote } from '@/site/components/quote';
import { basePrice } from '@/lib/pricing';
import { money } from '@/lib/format';

const C = defineDict({
  me: {
    example: 'Primer razgovora',
    online: 'odgovaramo u radno vreme',
    hi: 'Dobar dan! Da li imate ovaj proizvod? Treba mi {n} kom.',
    yes: 'Dobar dan! Da, imamo: {n} × {price} = {total}.',
    free: 'Dostava je besplatna. Gde da pošaljemo?',
    fee: 'Dostava: {fee}. Gde da pošaljemo?',
    ok: 'U {shopCity}, molim vas. Plaćam pri preuzimanju 👍',
  },
  sq: {
    example: 'Shembull bisede',
    online: 'përgjigjemi gjatë orarit të punës',
    hi: 'Përshëndetje! A e keni këtë? Më duhen {n} copë.',
    yes: 'Përshëndetje! Po, e kemi: {n} × {price} = {total}.',
    free: 'Dërgesa është falas. Ku t’jua sjellim?',
    fee: 'Dërgesa: {fee}. Ku t’jua sjellim?',
    ok: 'Në {shopCity}, ju lutem. Paguaj në dorëzim 👍',
  },
  en: {
    example: 'Example chat',
    online: 'we reply during opening hours',
    hi: 'Hello! Do you have this one? I need {n} pieces.',
    yes: 'Hello! Yes, we do: {n} × {price} = {total}.',
    free: 'Delivery is free. Where should we bring it?',
    fee: 'Delivery: {fee}. Where should we bring it?',
    ok: 'To {shopCity}, please. I’ll pay on delivery 👍',
  },
});

const N = 4;

/** How an order by message looks — with a real product, its price and the shop's delivery rules. */
export function ChatPreview() {
  const t = useDict(C);
  const l = useL();
  const lang = useLang();
  const settings = useSettings();
  const products = useActiveProducts();
  const product = products.find((p) => p.id === 'p-ndricues-tavani-36w' && !needsQuote(p)) ?? products.find((p) => !needsQuote(p));
  if (!product) return null;
  const price = basePrice(product);
  const total = price * N;
  const fee = settings.shippingZones[0]?.fee ?? 0;
  const free = fee === 0 || (settings.freeShippingThreshold > 0 && total >= settings.freeShippingThreshold);
  const mine = 'chat-in ml-auto max-w-[84%] rounded-2xl rounded-tr-md bg-[#d9fdd3] p-3 text-[14px] leading-snug text-[#111b21] shadow-sm';
  const shop = 'chat-in mr-auto max-w-[84%] rounded-2xl rounded-tl-md bg-white p-3 text-[14px] leading-snug text-[#111b21] shadow-sm';
  const time = (v: string, read?: boolean) => (
    <span className="mt-1 flex items-center justify-end gap-1 text-[10.5px] text-[#667781]">
      {v} {read && <CheckCheck className="h-3.5 w-3.5 text-[#53bdeb]" />}
    </span>
  );
  return (
    <div className="mx-auto w-full max-w-[400px]">
      <div className="overflow-hidden rounded-[28px] bg-[#efe7dd] shadow-[0_40px_80px_-30px_rgb(3_20_18/0.8)] ring-1 ring-white/10">
        <div className="flex items-center gap-3 bg-[#0b5f54] px-4 py-3 text-white">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white">
            <LogoMark className="h-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] font-bold">{settings.companyName}</span>
            <span className="block truncate text-[12px] text-white/70">{t('online')}</span>
          </span>
          <span className="shrink-0 rounded-full bg-amber-400 px-2.5 py-1 text-[10.5px] font-bold text-brand-900">{t('example')}</span>
        </div>
        <div className="space-y-2 p-3.5 sm:p-4">
          <div className={mine} style={{ animationDelay: '0.3s' }}>
            <span className="mb-2 flex items-center gap-2.5 rounded-xl bg-black/5 p-2">
              <Img src={product.images[0]} small eager alt="" className="h-11 w-11 rounded-lg object-cover" />
              <span className="min-w-0">
                <span className="line-clamp-1 block text-[13px] font-semibold">{l(product.name)}</span>
                <span className="block text-[12px] text-[#667781]">{money(price, lang)}</span>
              </span>
            </span>
            {t('hi', { n: N })}
            {time('10:24', true)}
          </div>
          <div className={shop} style={{ animationDelay: '1.1s' }}>
            {t('yes', { n: N, price: money(price, lang), total: money(total, lang) })}
            {time('10:26')}
          </div>
          <div className={shop} style={{ animationDelay: '1.7s' }}>
            {free ? t('free') : t('fee', { fee: money(fee, lang) })}
            {time('10:26')}
          </div>
          <div className={mine} style={{ animationDelay: '2.5s' }}>
            {t('ok')}
            <span className="mt-1 flex items-center justify-end gap-1 text-[10.5px] text-[#667781]">
              10:27 <Check className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
