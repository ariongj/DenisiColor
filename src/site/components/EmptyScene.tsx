import type { ReactNode } from 'react';
import { ProductScene } from './ProductScene';
import type { Scene } from './scenes';

/** Products floating around an empty cart, list or wishlist. */
const AROUND: Scene = {
  pieces: [
    { img: 'jakne', id: 'p-duks-pro', x: -92, y: 4, size: 78, rot: -10 },
    { img: 'drite', id: 'p-ndricues-tavani-36w', x: 78, y: -18, size: 56, rot: 8 },
    { img: 'bombol', id: 'p-bombol-abc', x: 112, y: 14, size: 62, rot: 10 },
    { img: 'disk', id: 'p-disk-sandwich', x: -50, y: -22, size: 48, rot: -8 },
  ],
};
export function EmptyScene({ icon }: { icon: ReactNode }) {
  return (
    <div className="relative -mx-4 w-[calc(100%+2rem)] shrink-0 overflow-x-clip sm:mx-0 sm:w-full sm:overflow-visible">
      <ProductScene scene={AROUND} className="h-[150px] w-full max-sm:scale-[0.82] sm:h-[200px]" />
      <span className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-brand-700 shadow-[0_18px_40px_-16px_rgb(5_30_28/0.55)] ring-1 ring-line sm:h-24 sm:w-24">{icon}</span>
    </div>
  );
}
