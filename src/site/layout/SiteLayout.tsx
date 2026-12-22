import { Suspense, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { LayoutDashboard, Play } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';
import { CartDrawer } from './CartDrawer';
import { SearchOverlay } from './SearchOverlay';
import { useTour } from '@/site/components/tour/store';
import { FloatingWhatsApp } from '@/site/components/whatsapp/FloatingWhatsApp';
import { interpolate, useDict, LANGS, useLang } from '@/i18n';
import { site } from '@/i18n/site';
import { useSettings } from '@/store/hooks';
import { useDb } from '@/store/db';
import { useUi } from '@/store/ui';

/** Tool pages keep their phone screens free of floating chrome (colour strip, sticky plan bar). */
const TOOL_PAGE = /^\/(ngjyra|ndricimi|lista-ofertes)/;

function DemoBadge() {
  const t = useDict(site);
  const settings = useSettings();
  const { pathname } = useLocation();
  const startTour = useTour((s) => s.start);
  // not inside the CMS preview frame, where the tour would run in miniature
  if (!settings.demoBanner || window.self !== window.top) return null;
  return (
    <div className={`fixed bottom-4 left-4 z-30 ${TOOL_PAGE.test(pathname) ? 'max-lg:hidden ' : ''}flex items-center rounded-full bg-ink/90 p-1.5 text-[12.5px] font-semibold text-paper shadow-xl ring-1 ring-white/10`}>
      <button type="button" onClick={startTour} className="flex h-9 items-center gap-2 rounded-full bg-amber-400 pl-3 pr-4 font-bold text-ink transition-colors hover:bg-amber-300">
        <Play className="h-3.5 w-3.5 fill-current" /> {t('demoTour')}
      </button>
      <Link to="/admin" title={t('demoBanner')} className="flex h-9 items-center gap-2 rounded-full pl-3 pr-3.5 transition-colors hover:text-amber-400">
        <LayoutDashboard className="h-3.5 w-3.5" /> {t('demoBannerCta')}
      </Link>
    </div>
  );
}

export function SiteLayout() {
  const location = useLocation();
  const lang = useLang();

  const enabled = useDb((s) => s.settings.languages);
  const setLang = useUi((s) => s.setLang);

  // A language switched off in Settings (Serbian by default) falls back to the first enabled one.
  useEffect(() => {
    if (enabled[lang]) return;
    const next = LANGS.find((l) => enabled[l.code]);
    if (next) setLang(next.code);
  }, [enabled, lang, setLang]);

  useEffect(() => {
    document.documentElement.lang = LANGS.find((l) => l.code === lang)?.htmlLang ?? 'sq';
  }, [lang]);

  // Smooth-scroll to in-page anchors like /kontakt#kerkesa after navigation
  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    let tries = 0;
    let t = 0;
    const seek = () => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else if (tries++ < 30) t = window.setTimeout(seek, 100);
    };
    t = window.setTimeout(seek, 80);
    return () => clearTimeout(t);
  }, [location.pathname, location.hash]);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Solid header everywhere: hero slides can be light or dark */}
      <Header />
      <main className="flex-1">
        <Suspense fallback={<div className="min-h-[80vh]" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <CartDrawer />
      <SearchOverlay />
      <DemoBadge />
      <FloatingWhatsApp />
    </div>
  );
}

/** Page title helper for storefront pages. */
export function usePageTitle(title: string | undefined) {
  const settings = useSettings();
  useEffect(() => {
    document.title = title ? `${title} — ${settings.companyName}` : interpolate(settings.seo.title);
  }, [title, settings.companyName, settings.seo.title]);
}
