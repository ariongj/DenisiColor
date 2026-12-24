import { lazy, Suspense, useEffect, useLayoutEffect, type ReactNode } from 'react';
import { createBrowserRouter, Navigate, Outlet, RouterProvider, ScrollRestoration, useLocation, type RouteObject } from 'react-router';
import { currentPath } from '@/lib/legacyPaths';
import { BASENAME } from '@/lib/paths';
import { Toaster, toast } from 'sonner';
import { SiteLayout } from '@/site/layout/SiteLayout';
import { useDb } from '@/store/db';
import { useUi } from '@/store/ui';
import { applyBrand, setAdminTheme } from '@/lib/color';
import { startCrossTabSync } from '@/store/sync';
import { defineDict } from '@/i18n';
import { Tour, useTourFromLink } from '@/site/components/tour/Tour';
// Storefront: the homepage ships with the app; the other pages are separate files, fetched while the visitor is idle
// (or on the way to them), so the first screen is light and later clicks are instant.
import Home from '@/site/pages/Home';
import { page, preloadPages } from '@/lib/page';
import { RequirePerm } from '@/admin/layout/RequirePerm';
import type { Action, Module } from '@/lib/permissions';

const Shop = page(() => import('@/site/pages/Shop'));
const ProductPage = page(() => import('@/site/pages/ProductPage'));
const CartPage = page(() => import('@/site/pages/CartPage'));
const Checkout = page(() => import('@/site/pages/Checkout'));
const OrderSuccess = page(() => import('@/site/pages/OrderSuccess'));
const Services = page(() => import('@/site/pages/Services'));
const About = page(() => import('@/site/pages/About'));
const Contact = page(() => import('@/site/pages/Contact'));
const Blog = page(() => import('@/site/pages/Blog'));
const PostPage = page(() => import('@/site/pages/PostPage'));
const CmsPageView = page(() => import('@/site/pages/CmsPageView'));
const SearchPage = page(() => import('@/site/pages/SearchPage'));
const Wishlist = page(() => import('@/site/pages/Wishlist'));
const CollectionPage = page(() => import('@/site/pages/CollectionPage'));
const OfferPage = page(() => import('@/site/pages/OfferPage'));
const NotFound = page(() => import('@/site/pages/NotFound'));
const QuoteListPage = page(() => import('@/site/pages/QuoteListPage'));
const ColorStudio = page(() => import('@/site/pages/ColorStudio'));
const LightPlanner = page(() => import('@/site/pages/LightPlanner'));

// CMS (lazy — separate bundle)
const AdminLayout = lazy(() => import('@/admin/layout/AdminLayout'));
const Login = lazy(() => import('@/admin/pages/Login'));
const Invoice = lazy(() => import('@/admin/pages/Invoice'));
// Overview, orders
const Dashboard = lazy(() => import('@/admin/pages/Dashboard'));
const Orders = lazy(() => import('@/admin/pages/Orders'));
const OrderDetail = lazy(() => import('@/admin/pages/OrderDetail'));
const DraftOrders = lazy(() => import('@/admin/pages/DraftOrders'));
const DraftOrderEdit = lazy(() => import('@/admin/pages/DraftOrderEdit'));
const Returns = lazy(() => import('@/admin/pages/Returns'));
// Products
const Products = lazy(() => import('@/admin/pages/Products'));
const ProductEdit = lazy(() => import('@/admin/pages/ProductEdit'));
const Collections = lazy(() => import('@/admin/pages/Collections'));
const CollectionEdit = lazy(() => import('@/admin/pages/CollectionEdit'));
const Categories = lazy(() => import('@/admin/pages/Categories'));
const Inventory = lazy(() => import('@/admin/pages/Inventory'));
const PurchaseOrders = lazy(() => import('@/admin/pages/PurchaseOrders'));
// Customers, growth, discounts
const Customers = lazy(() => import('@/admin/pages/Customers'));
const Segments = lazy(() => import('@/admin/pages/Segments'));
const Offers = lazy(() => import('@/admin/pages/Offers'));
const OfferEdit = lazy(() => import('@/admin/pages/OfferEdit'));
const Discounts = lazy(() => import('@/admin/pages/Discounts'));
const DiscountEdit = lazy(() => import('@/admin/pages/DiscountEdit'));
// Content
const Pages = lazy(() => import('@/admin/pages/Pages'));
const PageEdit = lazy(() => import('@/admin/pages/PageEdit'));
const Posts = lazy(() => import('@/admin/pages/Posts'));
const PostEdit = lazy(() => import('@/admin/pages/PostEdit'));
const ProjectsAdmin = lazy(() => import('@/admin/pages/ProjectsAdmin'));
const Menus = lazy(() => import('@/admin/pages/Menus'));
const ContentModels = lazy(() => import('@/admin/pages/ContentModels'));
const Media = lazy(() => import('@/admin/pages/Media'));
// Markets, analytics, contacts, appointments
const Markets = lazy(() => import('@/admin/pages/Markets'));
const Analytics = lazy(() => import('@/admin/pages/Analytics'));
const Inquiries = lazy(() => import('@/admin/pages/Inquiries'));
const Quotes = lazy(() => import('@/admin/pages/Quotes'));
const Appointments = lazy(() => import('@/admin/pages/Appointments'));
const AppointmentServices = lazy(() => import('@/admin/pages/AppointmentServices'));
// Sales channels, settings
const OnlineStore = lazy(() => import('@/admin/pages/OnlineStore'));
const ContentEditor = lazy(() => import('@/admin/pages/ContentEditor'));
const Slides = lazy(() => import('@/admin/pages/Slides'));
const SlideEdit = lazy(() => import('@/admin/pages/SlideEdit'));
const Integrations = lazy(() => import('@/admin/pages/Integrations'));
const SettingsPage = lazy(() => import('@/admin/pages/SettingsPage'));
const ModuleMap = lazy(() => import('@/admin/pages/ModuleMap'));

function Loader() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-ink/15 border-t-brand-600" />
    </div>
  );
}

function RequireAuth({ children }: { children: ReactNode }) {
  const authed = useUi((s) => s.adminAuthed);
  if (!authed) return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
}

const STORAGE_FULL = defineDict({
  me: { full: 'Prostor za demo podatke je pun — obrišite neke otpremljene slike ili resetujte demo.' },
  sq: { full: 'Hapësira për të dhënat e demos është plot — fshini disa imazhe të ngarkuara ose rivendosni demon.' },
  en: { full: 'Demo data storage is full — delete some uploaded images or reset the demo.' },
});

/** Old v1 CMS URLs → v2 screens, keeping ?query (e.g. /admin/kontaktet?id=inq_120 → /admin/kontaktet?id=inq_120). */
/** Old addresses go to their current page; anything else shows the fallback. */
function Moved({ fallback }: { fallback: ReactNode }) {
  const { pathname, search, hash } = useLocation();
  const to = currentPath(pathname);
  return to ? <Navigate to={`${to}${search}${hash}`} replace /> : fallback;
}

function Root() {
  const brand = useDb((s) => s.settings.brandColor);
  const { pathname } = useLocation();
  const admin = pathname === '/admin' || pathname.startsWith('/admin/');
  // Neutral CMS theme under /admin (PDF p.07); the storefront (and the builder's preview iframe) keeps the Default.
  useLayoutEffect(() => setAdminTheme(admin), [admin]);
  useEffect(() => applyBrand(brand), [brand]);
  useEffect(() => startCrossTabSync(), []);
  useTourFromLink();
  useEffect(() => preloadPages(), []);
  // A language switched off in Settings (e.g. Serbian) falls back to Albanian, the shop's main language
  const languages = useDb((s) => s.settings.languages);
  const lang = useUi((s) => s.lang);
  const adminLang = useUi((s) => s.adminLang);
  useEffect(() => {
    const on = (l: keyof typeof languages) => l === 'sq' || languages[l];
    if (!on(lang)) useUi.getState().setLang('sq');
    if (!on(adminLang)) useUi.getState().setAdminLang('sq');
  }, [languages, lang, adminLang]);
  useEffect(() => {
    const fn = () => {
      const ui = useUi.getState();
      const lang = document.documentElement.hasAttribute('data-admin') ? ui.adminLang : ui.lang;
      toast.error(STORAGE_FULL[lang].full);
    };
    window.addEventListener('koncept:storage-full', fn);
    return () => window.removeEventListener('koncept:storage-full', fn);
  }, []);
  return (
    <>
      <ScrollRestoration />
      <Tour />
      <Suspense fallback={<Loader />}>
        <Outlet />
      </Suspense>
      {/* top on the storefront: the drawers keep their buttons at the bottom */}
      <Toaster position={admin ? 'bottom-right' : 'top-center'} offset={admin ? undefined : 84} richColors closeButton toastOptions={{ className: 'font-sans' }} />
    </>
  );
}

/** CMS screen guarded by roles & permissions (PDF p.42): `module` + optional `action` (default view). */
const screen = (path: string, module: Module | null, element: ReactNode, action?: Action): RouteObject => ({
  path,
  element: module ? (
    <RequirePerm module={module} action={action}>
      {element}
    </RequirePerm>
  ) : (
    element
  ),
});

// Route map — keep in sync with src/admin/layout/nav.ts (sidebar) and AGENT_BRIEF.md ("CMS v2 route map").
const adminRoutes: RouteObject[] = [
  { index: true, element: <RequirePerm module="overview"><Dashboard /></RequirePerm> },
  // Porositë
  screen('porosite', 'orders', <Orders />),
  screen('porosite/:id', 'orders', <OrderDetail />),
  screen('draftet', 'drafts', <DraftOrders />),
  screen('draftet/:id', 'drafts', <DraftOrderEdit />), // 'shto' = new draft
  screen('kthimet', 'returns', <Returns />),
  // Produktet
  screen('produktet', 'products', <Products />),
  screen('produktet/shto', 'products', <ProductEdit />),
  screen('produktet/:id', 'products', <ProductEdit />),
  screen('koleksionet', 'collections', <Collections />),
  screen('koleksionet/:id', 'collections', <CollectionEdit />),
  screen('kategorite', 'products', <Categories />),
  screen('inventari', 'inventory', <Inventory />),
  screen('furnizimet', 'purchasing', <PurchaseOrders />),
  // Klientët
  screen('klientet', 'customers', <Customers />),
  screen('segmentet', 'segments', <Segments />),
  // Rritja · Zbritjet
  screen('ofertat', 'offers', <Offers />),
  screen('ofertat/:id', 'offers', <OfferEdit />),
  screen('zbritjet', 'discounts', <Discounts />),
  screen('zbritjet/:id', 'discounts', <DiscountEdit />),
  // Përmbajtja
  screen('faqet', 'content', <Pages />),
  screen('faqet/:id', 'content', <PageEdit />),
  screen('blogu', 'content', <Posts />),
  screen('blogu/:id', 'content', <PostEdit />),
  screen('projektet', 'content', <ProjectsAdmin />),
  screen('menute', 'content', <Menus />),
  screen('modelet', 'content', <ContentModels />),
  screen('skedaret', 'content', <Media />),
  // Tregjet · Analitika
  screen('tregjet', 'markets', <Markets />),
  screen('analitika', 'analytics', <Analytics />),
  // Kontaktet · Terminet
  screen('kontaktet', 'contacts', <Inquiries />),
  screen('kontaktet/ofertat', 'quotes', <Quotes />),
  screen('terminet', 'appointments', <Appointments />),
  screen('terminet/sherbimet', 'appointments', <AppointmentServices />),
  // Kanale shitjeje
  screen('dyqani', 'onlineStore', <OnlineStore />),
  screen('dyqani/editori', 'onlineStore', <ContentEditor />),
  screen('dyqani/slajdet', 'onlineStore', <Slides />),
  screen('dyqani/slajdet/:id', 'onlineStore', <SlideEdit />),
  screen('integrimet', 'integrations', <Integrations />),
  // Konfigurimet · Harta e moduleve
  screen('konfigurimet', 'settings', <SettingsPage />),
  screen('konfigurimet/:section', 'settings', <SettingsPage />),
  screen('modulet', null, <ModuleMap />),
  // Unknown or old address
  { path: '*', element: <Moved fallback={<Navigate to="/admin" replace />} /> },
];

const router = createBrowserRouter([
  {
    element: <Root />,
    children: [
      {
        element: <SiteLayout />,
        children: [
          { index: true, element: <Home /> },
          { path: 'produktet', element: <Shop /> },
          { path: 'produktet/:category', element: <Shop /> },
          { path: 'produkti/:slug', element: <ProductPage /> },
          { path: 'koleksioni/:slug', element: <CollectionPage /> },
          { path: 'oferta/:slug', element: <OfferPage /> },
          { path: 'shporta', element: <CartPage /> },
          { path: 'pagesa', element: <Checkout /> },
          { path: 'porosia/:id', element: <OrderSuccess /> },
          { path: 'sherbimet', element: <Services /> },
          { path: 'rreth-nesh', element: <About /> },
          { path: 'kontakt', element: <Contact /> },
          { path: 'keshilla', element: <Blog /> },
          { path: 'keshilla/:slug', element: <PostPage /> },
          { path: 'faqe/uslovi-kupovine', element: <Moved fallback={<NotFound />} /> },
          { path: 'faqe/:slug', element: <CmsPageView /> },
          { path: 'kerko', element: <SearchPage /> },
          { path: 'te-preferuarat', element: <Wishlist /> },
          { path: 'lista-ofertes', element: <QuoteListPage /> },
          { path: 'ngjyra', element: <ColorStudio /> },
          { path: 'ndricimi', element: <LightPlanner /> },
          { path: '*', element: <Moved fallback={<NotFound />} /> },
        ],
      },
      { path: 'admin/login', element: <Login /> },
      {
        // Printable invoice — outside the CMS shell
        path: 'admin/fatura/:id',
        element: (
          <RequireAuth>
            <Invoice />
          </RequireAuth>
        ),
      },
      {
        path: 'admin',
        element: (
          <RequireAuth>
            <AdminLayout />
          </RequireAuth>
        ),
        children: adminRoutes,
      },
    ],
  },
], { basename: BASENAME });

export default function App() {
  return <RouterProvider router={router} />;
}
