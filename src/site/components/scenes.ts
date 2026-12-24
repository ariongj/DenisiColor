import type { Product } from '@/lib/types';

/** One floating cut-out: x/y from the centre and size, all in % of the scene's shorter side. `d` = how far it drifts on scroll. */
export interface Piece {
  img: string;
  id?: string;
  to?: string;
  x: number;
  y: number;
  size: number;
  rot?: number;
  d?: number;
}
export interface Scene {
  back?: 'splash' | 'disc' | 'glow';
  pieces: Piece[];
}

/** Example-catalogue products that have a cut-out picture. */
export const CUTOUT: Record<string, string> = {
  'p-duks-pro': 'jakne',
  'p-jakne-softshell': 'softshell',
  'p-bombol-abc': 'bombol',
  'p-disk-sandwich': 'disk',
  'p-karroce-dore': 'karroce',
  'p-prerese-shkurre': 'prerese',
  'p-trimer-kopshti': 'trimer',
  'p-ndricues-tavani-36w': 'drite',
  'p-ndricues-muri-24w': 'muri',
  'p-ndricues-rrugor-pro': 'rrugor',
  'p-led-shirit': 'shirit',
  'p-profil-alumini-led': 'profil',
  'p-kamina-dru': 'kamina',
};

export const SCENES = {
  veshje: {
    back: 'disc',
    pieces: [
      { img: 'softshell', id: 'p-jakne-softshell', x: 27, y: 4, size: 72, rot: 9, d: 0.5 },
      { img: 'jakne', id: 'p-duks-pro', x: -17, y: 0, size: 88, rot: -6, d: 1 },
    ],
  },
  vegla: {
    back: 'disc',
    pieces: [
      { img: 'karroce', id: 'p-karroce-dore', x: 30, y: -2, size: 84, rot: 8, d: 0.5 },
      { img: 'disk', id: 'p-disk-sandwich', x: -20, y: 6, size: 74, rot: -8, d: 1.1 },
    ],
  },
  kopshti: {
    back: 'disc',
    pieces: [
      { img: 'trimer', id: 'p-trimer-kopshti', x: 20, y: -3, size: 94, rot: 4, d: 0.5 },
      { img: 'prerese', id: 'p-prerese-shkurre', x: -20, y: 16, size: 70, rot: -8, d: 1.2 },
    ],
  },
  ndricim: {
    back: 'glow',
    pieces: [
      { img: 'rrugor', id: 'p-ndricues-rrugor-pro', x: 44, y: -14, size: 50, rot: 12, d: 0.4 },
      { img: 'muri', id: 'p-ndricues-muri-24w', x: 24, y: 16, size: 56, rot: 6, d: 0.8 },
      { img: 'drite', id: 'p-ndricues-tavani-36w', x: -20, y: -6, size: 76, rot: -4, d: 1.1 },
    ],
  },
  led: {
    back: 'glow',
    pieces: [
      { img: 'profil', id: 'p-profil-alumini-led', x: 26, y: 18, size: 78, rot: 2, d: 0.6 },
      { img: 'shirit', id: 'p-led-shirit', x: -18, y: -8, size: 70, rot: -8, d: 1.1 },
    ],
  },
  ngrohje: { back: 'glow', pieces: [{ img: 'kamina', id: 'p-kamina-dru', x: 0, y: 0, size: 96, rot: 0, d: 0.7 }] },
  zjarr: {
    back: 'disc',
    pieces: [
      { img: 'bombol', x: -36, y: 14, size: 52, rot: -12, d: 0.5 },
      { img: 'bombol', x: 36, y: 14, size: 52, rot: 12, d: 0.5 },
      { img: 'bombol', id: 'p-bombol-abc', x: 0, y: -2, size: 88, rot: 2, d: 1 },
    ],
  },
  ngjyra: { back: 'splash', pieces: [{ img: 'ngjyre', to: '/ngjyra', x: 0, y: 4, size: 76, rot: -4, d: 1 }] },
  gjithe: {
    back: 'disc',
    pieces: [
      { img: 'karroce', id: 'p-karroce-dore', x: 66, y: -4, size: 62, rot: 9, d: 0.4 },
      { img: 'drite', id: 'p-ndricues-tavani-36w', x: 26, y: -30, size: 44, rot: 6, d: 0.5 },
      { img: 'jakne', id: 'p-duks-pro', x: 0, y: 4, size: 78, rot: -4, d: 0.8 },
      { img: 'disk', id: 'p-disk-sandwich', x: -50, y: -14, size: 50, rot: -10, d: 0.7 },
      { img: 'bombol', id: 'p-bombol-abc', x: 38, y: 20, size: 52, rot: 6, d: 1.2 },
      { img: 'prerese', id: 'p-prerese-shkurre', x: -38, y: 28, size: 52, rot: -8, d: 1.3 },
    ],
  },
  dergesa: {
    back: 'disc',
    pieces: [
      { img: 'drite', id: 'p-ndricues-tavani-36w', x: 34, y: -24, size: 48, rot: 8, d: 0.4 },
      { img: 'karroce', id: 'p-karroce-dore', x: -8, y: 0, size: 96, rot: -4, d: 0.8 },
      { img: 'bombol', id: 'p-bombol-abc', x: 36, y: 22, size: 46, rot: 10, d: 1.2 },
    ],
  },
  keshilla: {
    back: 'glow',
    pieces: [
      { img: 'softshell', id: 'p-jakne-softshell', x: 34, y: 14, size: 58, rot: 10, d: 0.6 },
      { img: 'drite', id: 'p-ndricues-tavani-36w', x: -8, y: -14, size: 72, rot: -4, d: 0.8 },
      { img: 'bombol', id: 'p-bombol-abc', x: -36, y: 22, size: 50, rot: -10, d: 1.2 },
    ],
  },
} satisfies Record<string, Scene>;

/** Default category pictures → scene. A picture changed in the CMS has no scene, so the shop's own photo is shown. */
const BY_IMAGE: Record<string, Scene> = {
  'veshje-pune': SCENES.veshje,
  vegla: SCENES.vegla,
  kopshti: SCENES.kopshti,
  ndricim: SCENES.ndricim,
  led: SCENES.led,
  ngrohje: SCENES.ngrohje,
  'kunder-zjarrit': SCENES.zjarr,
  koleksioni: SCENES.gjithe,
  ngjyra: SCENES.ngjyra,
};
export const sceneForImage = (src?: string): Scene | undefined => BY_IMAGE[/images\/(?:cat|misc)\/([a-z-]+)\.webp$/.exec(src ?? '')?.[1] ?? ''];

/** The scene without products the shop no longer sells; undefined when its main product is gone. */
export function liveScene(scene: Scene | undefined, products: Product[]): Scene | undefined {
  if (!scene) return undefined;
  const has = (p: Piece) => !p.id || products.some((x) => x.id === p.id);
  if (!scene.pieces.some((p) => p.id || p.to) || !scene.pieces.filter((p) => p.id || p.to).some(has)) return undefined;
  const pieces = scene.pieces.filter(has);
  return pieces.length ? { ...scene, pieces } : undefined;
}
