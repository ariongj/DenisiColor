/**
 * The first versions of the concept had Serbian addresses. They are Albanian now; this table keeps
 * every link that was already sent out working, and updates links saved in a visitor's browser.
 */
const SITE: Record<string, string> = {
  proizvodi: 'produktet',
  proizvod: 'produkti',
  kolekcija: 'koleksioni',
  korpa: 'shporta',
  placanje: 'pagesa',
  narudzba: 'porosia',
  usluge: 'sherbimet',
  projekti: 'rreth-nesh',
  'o-nama': 'rreth-nesh',
  savjeti: 'keshilla',
  stranica: 'faqe',
  pretraga: 'kerko',
  'lista-zelja': 'te-preferuarat',
};

const ADMIN: Record<string, string> = {
  narudzbe: 'porosite',
  nacrti: 'draftet',
  povrati: 'kthimet',
  proizvodi: 'produktet',
  kolekcije: 'koleksionet',
  kategorije: 'kategorite',
  inventar: 'inventari',
  nabavke: 'furnizimet',
  kupci: 'klientet',
  segmenti: 'segmentet',
  ponude: 'ofertat',
  popusti: 'zbritjet',
  stranice: 'faqet',
  savjeti: 'blogu',
  projekti: 'projektet',
  meniji: 'menute',
  modeli: 'modelet',
  mediji: 'skedaret',
  trzista: 'tregjet',
  kontakti: 'kontaktet',
  termini: 'terminet',
  prodavnica: 'dyqani',
  integracije: 'integrimet',
  konfiguracija: 'konfigurimet',
  moduli: 'modulet',
  faktura: 'fatura',
  upiti: 'kontaktet',
  sadrzaj: 'dyqani/editori',
  kuponi: 'zbritjet',
  postavke: 'konfigurimet',
};

/** Second part of a CMS address: "/admin/kontakti/ponude" → "/admin/kontaktet/ofertat". */
const ADMIN_SUB: Record<string, string> = { ponude: 'ofertat', usluge: 'sherbimet', editor: 'editori', slajdovi: 'slajdet', novi: 'shto' };
const SLUGS: Record<string, string> = { 'uslovi-kupovine': 'kushtet-e-blerjes' };

const own = (map: Record<string, string>, key: string | undefined) => (key && Object.hasOwn(map, key) ? map[key] : undefined);

/** The current address for an old one, or null when the address is not an old one. */
export function currentPath(pathname: string): string | null {
  const parts = pathname.split('/').filter(Boolean);
  const admin = parts[0] === 'admin';
  const first = admin ? 1 : 0;
  const next = [...parts];
  next[first] = own(admin ? ADMIN : SITE, parts[first]) ?? parts[first];
  const second = parts[first + 1];
  const third = parts[first + 2];
  if (second) next[first + 1] = own(admin ? ADMIN_SUB : SLUGS, second) ?? second;
  if (admin && third) next[first + 2] = own(ADMIN_SUB, third) ?? third;
  const path = `/${next.filter(Boolean).join('/')}`;
  return path === `/${parts.join('/')}` ? null : path;
}

/** Saved data (menus, slides, texts…) → the same data with current addresses. */
export function withCurrentPaths<T>(data: T): T {
  const text = JSON.stringify(data)
    .replace(/(["(])(\/[a-z][\w/-]*)/g, (all, open: string, path: string) => {
      const next = currentPath(path);
      return next ? open + next : all;
    })
    .replaceAll('"uslovi-kupovine"', '"kushtet-e-blerjes"');
  return JSON.parse(text) as T;
}
