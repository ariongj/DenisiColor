import { isHex } from './color';
import type { Settings } from './types';
import { slugify } from './utils';

/**
 * Personalised demo links: `/?dyqani=Emri&qyteti=Gjilan&tel=+383…&ngjyra=0f766e` opens the concept already
 * carrying a prospect's name, town, contact data and colour. The values are saved into Settings of that
 * browser only, exactly as if they were typed in the CMS.
 */
export interface Personal {
  name?: string;
  city?: string;
  address?: string;
  phone?: string;
  email?: string;
  color?: string;
}

const PARAMS: Record<keyof Personal, string> = { name: 'dyqani', city: 'qyteti', address: 'adresa', phone: 'tel', email: 'email', color: 'ngjyra' };
const KEYS = Object.keys(PARAMS) as (keyof Personal)[];
const MAX = 60;

export function readPersonal(search: string): Personal | null {
  const q = new URLSearchParams(search);
  const out: Personal = {};
  for (const k of KEYS) {
    const v = q.get(PARAMS[k])?.trim().slice(0, MAX);
    if (!v) continue;
    if (k === 'color') {
      const hex = `#${v.replace(/^#/, '')}`;
      if (isHex(hex)) out.color = hex;
    } else out[k] = v;
  }
  return Object.keys(out).length ? out : null;
}

export function personalQuery(p: Personal) {
  const q = new URLSearchParams();
  for (const k of KEYS) {
    const v = p[k]?.trim();
    if (v) q.set(PARAMS[k], k === 'color' ? v.replace(/^#/, '') : v);
  }
  return q.toString();
}

/** Settings changes for a personalised shop — related fields (map, pickup, main location) follow along. */
export function personalSettings(p: Personal, s: Settings): Partial<Settings> {
  const city = p.city ?? s.city;
  const address = p.address ?? s.address;
  return {
    ...(p.name ? { companyName: p.name, legalName: p.name } : {}),
    ...(p.phone ? { phone: p.phone, whatsapp: p.phone } : {}),
    // without an e-mail the placeholder at least carries the new name
    ...(p.email ? { email: p.email } : p.name && /\.example$/.test(s.email) ? { email: `info@${slugify(p.name) || 'dyqani'}.example` } : {}),
    ...(p.color ? { brandColor: p.color } : {}),
    ...(p.city || p.address
      ? {
          city,
          address,
          pickupAddress: `${address}, ${city}`,
          mapUrl: `https://maps.google.com/?q=${encodeURIComponent(`${city}, Kosovo`)}`,
          locations: s.locations.map((l) => (l.isDefault ? { ...l, city, address } : l)),
        }
      : {}),
  };
}

/** Removes the personalisation params from the address bar (the rest of the URL stays). */
export function cleanSearch(search: string) {
  const q = new URLSearchParams(search);
  for (const k of KEYS) q.delete(PARAMS[k]);
  const rest = q.toString();
  return rest ? `?${rest}` : '';
}
