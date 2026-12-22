# Dyqan online + CMS — koncept white-label

A complete, clickable online-shop concept for **tools, lighting, workwear and paint shops in Kosovo**, with its own
management panel. It carries no client's brand: the shop name (`Punëtoria`), contact data, product lines, prices and
orders are fictional placeholders, and every product picture is an original render.

**Re-brand it in seconds.** The logo, texts, contact data and colours of every page follow one set of values:

| Way | Use it for |
| --- | --- |
| **Personalised link**: `/?dyqani=Hekurishte%20Gashi&qyteti=Gjilan&tel=%2B38344111222&ngjyra=9a3412` | Sending a prospect a demo that already looks like their shop |
| **Guided tour**: add `&tur=1` to any link, or press *Shiko si punon* | A client who opens the link alone: ten steps through shop and CMS |
| **CMS → Konfigurimet → Të dhënat demo → Personalizo konceptin** | Doing it live in a meeting; it also builds the link |
| **`src/brand.ts`** | Starting a real client's version |

A personalised link only changes the browser of whoever opens it. Link parameters: `dyqani`, `qyteti`, `adresa`, `tel`,
`email`, `ngjyra` (HEX without `#`).

## What is inside

- **Storefront** (Albanian, English switch): catalogue with filters, product pages with colours and sizes, cart,
  checkout (cash on delivery / bank / simulated card), search, wishlist, blog, info pages.
- **Four sales tools**
  - **Lista e ofertës**: many products with quantities in one price request, by form or WhatsApp; one click turns it into
    a B2B quote in the CMS.
  - **Porosi me WhatsApp**: floating button, plus cart, checkout and confirmation as a ready-made message.
  - **Provo ngjyrën**: paint a facade or a living room from 74 shades and send the combination.
  - **Planifiko ndriçimin**: rooms and m² become an estimated list of the shop's own lights.
- **CMS** (`/admin`): orders, drafts, returns, products, collections, inventory, purchasing, customers, discounts and
  offers, B2B quotes, appointments, homepage editor, menus, analytics, roles, settings.

Everything runs in the browser: demo data lives in `localStorage`, and open tabs stay in sync.
- **Showpieces on the homepage**: products bursting out of paint (`ProductBurst`), a ceiling light that opens up as you
  scroll (`ExplodedLamp`), and one room in three light colours (`LightRoom`). All respect *reduce motion*. The burst
  uses cut-outs of the example catalogue; with a client's own products the hero shows their photos instead.

## Run it

Node.js 20.19+.

```bash
npm install
npm run dev        # http://localhost:5173 · CMS: /admin
npm run build      # static files in dist/
```

CMS demo login (pre-filled): `admin@punetoria.example` / `demo2026`.

## Publish it

- **GitHub Pages**: every push to `main` builds and publishes to the `gh-pages` branch. The sub-path is taken from the
  repository name, so the workflow needs no editing in a new repository. The first time, choose *Settings → Pages →
  Deploy from a branch → gh-pages*, if GitHub has not switched it on by itself.
- **Vercel / Netlify**: works as is at the root.

## Placeholders to replace for a real client

Contact data, NUI / TVSH, bank account · product list, prices, sizes, stock · product lines Torvo, Ferrano, Karro and
Luvara (invented) · delivery zones and fees · return and warranty terms · paint codes `K-…` in the colour studio ·
product renders (their own photos). All orders, customers, enquiries and staff are generated; card payment is simulated.

## From concept to production

| Concept | Production |
| --- | --- |
| `localStorage` | Hosted database + API |
| Demo login | Real accounts with roles |
| Simulated card payment | A bank's e-commerce gateway |
| — | Courier, ATK fiscalisation, e-mail / WhatsApp notifications, own domain, SEO prerendering |

## Code map

```
src/brand.ts           the concept's identity (name, contacts, colour)
src/i18n/              dictionaries + shop tokens: {shop}, {shopCity}, {shopAddress}, {shopPhone}, {shopEmail}
src/lib/personalise.ts personalised links
src/data/              example catalogue, pages, blog, CMS demo data
src/site/              storefront        src/admin/   CMS
src/store/             data + cart stores (zustand)
public/images/         original renders and graphics (see CREDITS.md)
```

Tech: Vite · React 19 · TypeScript · Tailwind CSS v4 · React Router 7 · Zustand · Motion · Recharts · Lucide.
