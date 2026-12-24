import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Clock, Mail, MapPin, Phone, ArrowUp, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Logo, widthOf } from '@/components/brand/Logo';
import { InstagramIcon, FacebookIcon, WhatsAppIcon } from '@/components/brand/Social';
import { useDict, useL } from '@/i18n';
import { site } from '@/i18n/site';
import { useCategories, useSettings } from '@/store/hooks';
import { useDb } from '@/store/db';
import { isPromo, type NavNode } from '@/admin/components/menus/links';
import { useNavMenu } from '@/admin/components/menus/useNav';
import { cn } from '@/lib/utils';
import { waHref } from '@/site/components/quote';
import { Stripes } from '@/site/components/Stripes';

export function Footer() {
  const t = useDict(site);
  const l = useL();
  const settings = useSettings();
  const menu = useNavMenu('footer');
  const [email, setEmail] = useState('');
  const wide = settings.companyName.trim().toUpperCase();
  const big = Math.min(220, 1130 / Math.max(1, widthOf(wide, 1)));
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-24 overflow-hidden bg-brand-900 text-paper">
      <div className="bg-stripes pointer-events-none absolute inset-0" />
      <Stripes className="absolute -right-24 -top-10 h-44 w-64 opacity-60 max-lg:hidden" />
      <div className="container-x relative">
        {/* Newsletter */}
        <div className="grid gap-8 border-b border-white/10 py-14 lg:grid-cols-2 lg:items-end">
          <div>
            <h2 className="display max-w-lg text-3xl leading-tight text-white sm:text-4xl">{t('newsTitle')}</h2>
            <p className="mt-3 max-w-md text-[15px] text-paper/60">{t('newsText')}</p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^\S+@\S+\.\S+$/.test(email)) return;
              toast.success(t('subscribed'));
              setEmail('');
            }}
            className="flex w-full max-w-lg gap-2 rounded-full bg-white/[0.07] p-1.5 ring-1 ring-white/10 focus-within:ring-white/30 lg:justify-self-end"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('newsPlaceholder')}
              className="min-w-0 flex-1 bg-transparent px-4 text-[15px] text-white outline-none placeholder:text-paper/40"
            />
            <button type="submit" className="inline-flex h-11 items-center gap-2 rounded-full bg-amber-400 px-5 text-sm font-bold text-brand-900 transition-colors hover:bg-amber-300">
              {t('subscribe')} <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Columns */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-14 lg:grid-cols-12 lg:gap-x-10">
          <div className="col-span-2 lg:col-span-3">
            <Logo tone="light" className="h-14" />
            <p className="mt-5 max-w-xs text-[14px] leading-relaxed text-paper/60">{t('footerAbout')}</p>
            <div className="mt-6 flex gap-2">
              {settings.instagram.trim() && (
                <a href={`https://www.instagram.com/${settings.instagram.trim()}/`} target="_blank" rel="noreferrer" className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.08] transition-colors hover:bg-white hover:text-ink" aria-label="Instagram">
                  <InstagramIcon className="h-[18px] w-[18px]" />
                </a>
              )}
              {settings.facebook && (
                <a href={settings.facebook} target="_blank" rel="noreferrer" className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.08] transition-colors hover:bg-white hover:text-ink" aria-label="Facebook">
                  <FacebookIcon className="h-[18px] w-[18px]" />
                </a>
              )}
              {settings.whatsapp && (
                <a href={waHref(settings, t('waGeneral'))} target="_blank" rel="noreferrer" className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.08] transition-colors hover:bg-white hover:text-ink" aria-label="WhatsApp">
                  <WhatsAppIcon className="h-[18px] w-[18px]" />
                </a>
              )}
            </div>
          </div>

          {menu.length ? <MenuColumns nodes={menu} /> : <DefaultColumns />}

          <div className="col-span-2 sm:col-span-1 lg:col-span-3">
            <h3 className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-paper/45">{t('footer_contact')}</h3>
            <ul className="space-y-4 text-[14.5px] text-paper/80">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
                <a href={settings.mapUrl} target="_blank" rel="noreferrer" className="hover:text-white">
                  {settings.address}, {settings.city}
                </a>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
                <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="hover:text-white">
                  {settings.phone}
                </a>
              </li>
              {settings.whatsapp && (
                <li className="flex gap-3">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
                  <a href={waHref(settings, t('waGeneral'))} target="_blank" rel="noreferrer" className="hover:text-white">
                    WhatsApp · {settings.whatsapp}
                  </a>
                </li>
              )}
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
                <a href={`mailto:${settings.email}`} className="hover:text-white">
                  {settings.email}
                </a>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-300" />
                <span>{l(settings.hours)}</span>
              </li>
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {[
                ...(settings.payments.cod ? [t('payCod')] : []),
                ...(settings.payments.bank ? [t('payBank')] : []),
                ...(settings.payments.card ? ['VISA', 'Mastercard'] : []),
              ].map((p) => (
                <span key={p} className="rounded-md border border-white/15 px-2.5 py-1 text-[11px] font-bold tracking-wide text-paper/70">
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* The shop's name, as wide as the page */}
        <svg viewBox={`0 0 1200 ${(big * 1.02).toFixed(0)}`} className="block w-full select-none" aria-hidden>
          <text x="600" y={(big * 0.95).toFixed(0)} textAnchor="middle" fill="#ffffff" fillOpacity="0.07" style={{ font: `800 ${big.toFixed(0)}px var(--font-display)` }}>
            {wide}
          </text>
        </svg>

        <div className="flex flex-col gap-3 border-t border-white/10 py-6 text-[12.5px] text-paper/45 sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {year} {settings.legalName} · {settings.city}, Kosovë · {t('rights')}
          </span>
          <span className="flex items-center gap-5">
            <Link to="/admin" className="hover:text-white">
              {t('adminLink')}
            </Link>
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="inline-flex items-center gap-1.5 hover:text-white">
              {t('backToTop')} <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </span>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* Link columns from the CMS footer menu (PDF p.36)                     */
/* ------------------------------------------------------------------ */
const headCls = 'mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-paper/45';

interface FooterGroup {
  id: string;
  heading: string;
  to: string;
  external: boolean;
  links: NavNode[];
}

/** Router link or external link with the footer styling. */
function FooterLink({ node, className, children }: { node: Pick<NavNode, 'to' | 'external'>; className: string; children: ReactNode }) {
  return node.external ? (
    <a href={node.to} target="_blank" rel="noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <Link to={node.to} className={className}>
      {children}
    </Link>
  );
}

/**
 * Top-level items with sub-links become columns (heading + links); loose top-level links share one column.
 * Columns fill the two middle slots of the grid like the original layout (1 | 2 stacked for three columns).
 */
function MenuColumns({ nodes }: { nodes: NavNode[] }) {
  const l = useL();
  const groups = useMemo(() => {
    const out: FooterGroup[] = nodes.filter((n) => n.children.length).map((n) => ({ id: n.id, heading: l(n.label), to: n.to, external: n.external, links: n.children }));
    const loose = nodes.filter((n) => !n.children.length);
    if (loose.length) out.push({ id: 'loose', heading: '', to: '', external: false, links: loose });
    return out;
  }, [nodes, l]);
  // up to three groups stand side by side; more are stacked in three columns
  const per = Math.ceil(groups.length / 3) || 1;
  const slots = Array.from({ length: Math.ceil(groups.length / per) }, (_, i) => groups.slice(i * per, (i + 1) * per));
  return (
    <>
      {slots.map((slot, si) => (
        <div key={si} className={['', 'lg:col-span-6', 'lg:col-span-3', 'lg:col-span-2'][slots.length]}>
          {slot.map((g, gi) => (
            <div key={g.id}>
              {g.heading && (
                <h3 className={cn(headCls, gi > 0 && 'mt-8')}>
                  {g.to ? (
                    <FooterLink node={g} className="transition-colors hover:text-paper/80">
                      {g.heading}
                    </FooterLink>
                  ) : (
                    g.heading
                  )}
                </h3>
              )}
              <ul className={cn('space-y-2.5 text-[14.5px]', !g.heading && gi > 0 && 'mt-8')}>
                {g.links.map((n) => (
                  <li key={n.id}>
                    <FooterLink node={n} className={isPromo(n) ? 'link-u font-semibold text-amber-400 hover:text-white' : 'link-u text-paper/80 hover:text-white'}>
                      {l(n.label)}
                    </FooterLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ))}
    </>
  );
}

/** Built-in columns, shown while the footer menu has no visible links. */
function DefaultColumns() {
  const t = useDict(site);
  const l = useL();
  const cats = useCategories();
  const allPages = useDb((s) => s.pages);
  const pages = useMemo(() => allPages.filter((p) => p.published && p.showInFooter && p.slug !== 'ngjyra-fasada'), [allPages]);
  return (
    <>
          <div className="lg:col-span-2">
            <h3 className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-paper/45">{t('footer_shop')}</h3>
            <ul className="space-y-2.5 text-[14.5px]">
              {cats.map((c) => (
                <li key={c.id}>
                  <Link to={`/produktet/${c.slug}`} className="link-u text-paper/80 hover:text-white">
                    {l(c.name)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-paper/45">{t('footer_company')}</h3>
            <ul className="space-y-2.5 text-[14.5px]">
              {[
                ['/rreth-nesh', t('nav_about')],
                ['/sherbimet', t('nav_services')],
                ['/faqe/ngjyra-fasada', t('nav_colors')],
                ['/keshilla', t('nav_blog')],
                ['/kontakt', t('nav_contact')],
              ].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="link-u text-paper/80 hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            {pages.length > 0 && <h3 className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-paper/45">{t('footer_help')}</h3>}
            <ul className="space-y-2.5 text-[14.5px]">
              {pages.map((p) => (
                <li key={p.id}>
                  <Link to={`/faqe/${p.slug}`} className="link-u text-paper/80 hover:text-white">
                    {l(p.title)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
    </>
  );
}
