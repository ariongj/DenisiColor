import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import type { Category, Post } from '@/lib/types';
import { Accent, Img } from '@/components/ui/misc';
import { defineDict, useDict, useL } from '@/i18n';
import { postHref, usePublishedPosts } from '@/site/components/content/posts';
import { WhatsAppLink } from '@/site/components/quote';
import { cn } from '@/lib/utils';

const G = defineDict({
  me: {
    studioTag: 'Studio boja',
    studio: 'Isprobajte boju *na kući*',
    studioCta: 'Otvori studio',
    planTag: 'Planer rasvete',
    plan: 'Koliko svetla *vam treba*?',
    planCta: 'Izračunaj',
    tip: 'Savet',
    read: 'Pročitaj',
    ask: 'Ne vidite ono što *tražite*?',
    askText: 'Pošaljite naziv ili fotografiju — javljamo se sa cenom i rokom.',
  },
  sq: {
    studioTag: 'Studio e ngjyrave',
    studio: 'Provoni ngjyrën *në shtëpi*',
    studioCta: 'Hap studion',
    planTag: 'Planifikuesi i ndriçimit',
    plan: 'Sa dritë *ju duhet*?',
    planCta: 'Llogarit',
    tip: 'Këshillë',
    read: 'Lexo',
    ask: 'Nuk e shihni atë që *kërkoni*?',
    askText: 'Na dërgoni emrin ose një foto — ju kthehemi me çmimin dhe afatin.',
  },
  en: {
    studioTag: 'Colour studio',
    studio: 'Try the colour *on a house*',
    studioCta: 'Open the studio',
    planTag: 'Lighting planner',
    plan: 'How much light do you *need*?',
    planCta: 'Work it out',
    tip: 'Tip',
    read: 'Read',
    ask: 'Can’t see what you’re *looking for*?',
    askText: 'Send us the name or a photo — we’ll reply with the price and delivery time.',
  },
});

/** Wide tile between the products that leads to one of the online tools. */
export function ToolTile({ kind, className }: { kind: 'studio' | 'planner'; className?: string }) {
  const t = useDict(G);
  const studio = kind === 'studio';
  return (
    <Link to={studio ? '/ngjyra' : '/ndricimi'} className={cn('group relative isolate col-span-2 flex min-h-[220px] overflow-hidden rounded-[20px] bg-brand-900 bg-linear-to-br from-brand-700 to-brand-900 p-5 sm:p-7', className)}>
      <span className="bg-stripes absolute inset-0 -z-10 opacity-70" />
      {studio ? (
        <img src="/images/boom/splash.webp" alt="" loading="lazy" className="absolute -right-[82px] top-1/2 -z-10 h-[290px] w-[290px] max-w-none -translate-y-1/2 sm:-right-14 sm:h-[340px] sm:w-[340px]" />
      ) : (
        <span className="absolute -right-24 top-1/2 -z-10 h-[440px] w-[440px] -translate-y-1/2 bg-[radial-gradient(closest-side,rgb(252_211_77/0.55),transparent)]" />
      )}
      <span className="absolute right-[-12px] top-1/2 -z-10 -translate-y-1/2 sm:right-3">
        <img src={studio ? '/images/boom/ngjyre.webp' : '/images/boom/drite.webp'} alt="" loading="lazy" className="pop block h-[180px] w-[180px] max-w-none sm:h-[200px] sm:w-[200px]" />
      </span>
      <span className="relative flex max-w-[54%] flex-col">
        <span className="eyebrow text-amber-400!">{t(studio ? 'studioTag' : 'planTag')}</span>
        <span className="display mt-2.5 text-[24px] leading-[1.08] text-white sm:text-[32px]">
          <Accent text={t(studio ? 'studio' : 'plan')} accentClassName={studio ? 'text-white!' : 'text-amber-400!'} />
        </span>
        <span className="mt-auto inline-flex h-10 items-center gap-2 self-start rounded-full bg-amber-400 px-4 text-[13.5px] font-bold text-brand-900 transition-colors group-hover:bg-amber-300">
          {t(studio ? 'studioCta' : 'planCta')} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </span>
    </Link>
  );
}

/** The article about this category, if there is one. */
export function useCategoryPost(category?: Category): Post | undefined {
  const posts = usePublishedPosts();
  if (!category) return undefined;
  const name = category.name.sq.toLowerCase();
  return posts.find((p) => name.startsWith(p.tag.sq.trim().toLowerCase()));
}

/** Closes the last row of a short category: its article, otherwise an invitation to ask. `span` = free columns per layout. */
export function LastTile({ post, span }: { post?: Post; span: string }) {
  const t = useDict(G);
  const l = useL();
  if (!post)
    return (
      <div className={cn('bg-stripes flex min-h-[220px] flex-col justify-center rounded-[20px] bg-brand-900 p-5 text-white sm:p-8', span)}>
        <div className="display max-w-md text-[24px] leading-[1.1] sm:text-[30px]">
          <Accent text={t('ask')} accentClassName="text-amber-400!" />
        </div>
        <p className="mt-3 max-w-sm text-[14.5px] leading-relaxed text-paper/70">{t('askText')}</p>
        <WhatsAppLink size="sm" label="WhatsApp" className="mt-5 self-start" />
      </div>
    );
  return (
    <Link to={postHref(post)} className={cn('group relative isolate flex min-h-[240px] flex-col justify-end overflow-hidden rounded-[20px] bg-ink p-5 sm:p-6', span)}>
      <Img src={post.cover} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover duration-[1.2s]! group-hover:scale-105" />
      <span className="absolute inset-0 -z-10 bg-linear-to-t from-brand-900 via-brand-900/70 to-brand-900/5" />
      <span className="self-start rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-brand-900">{t('tip')}</span>
      <span className="display mt-3 line-clamp-4 max-w-lg text-[19px] leading-[1.18] text-white sm:text-[22px]">{l(post.title)}</span>
      <span className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-amber-300">
        {t('read')} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}
