/**
 * The concept's identity — the ONLY file to edit to re-skin the shop for a client.
 * It seeds Settings; everything after that (logo, texts, contact data, colours) follows Settings, so the
 * same change can also be made live in the CMS or with a personalised demo link (see lib/personalise.ts).
 *
 * All values are fictional placeholders: e-mail and domain use the reserved `.example` ending.
 */
export const BRAND = {
  name: 'Punëtoria',
  domain: 'punetoria.example',
  email: 'info@punetoria.example',
  phone: '+383 44 000 000',
  address: 'Rr. Shembull 1',
  city: 'Prishtinë',
  /** Brand colour (600 step); the 50–900 scale is derived from it — see lib/color.ts */
  color: '#1b736d',
  orderPrefix: 'DY-',
};
