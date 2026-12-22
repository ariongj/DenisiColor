import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { useActiveProducts } from '@/store/hooks';
import { useDb } from '@/store/db';
import { useL } from '@/i18n';
import { cn } from '@/lib/utils';

/**
 * The opening "explosion": products burst out of a splash of paint, then float. The pointer tilts the scene,
 * scrolling pushes everything further out, and a slide about one category brings its products to the front.
 * Positions are fractions of the scene from its centre; `d` is depth (parallax strength).
 */
const PIECES: { img: string; id?: string; to?: string; x: number; y: number; size: number; rot: number; d: number }[] = [
  { img: 'jakne', id: 'p-duks-pro', x: 0, y: 0.03, size: 0.56, rot: -4, d: 0.5 },
  { img: 'ngjyre', to: '/ngjyra', x: -0.36, y: 0.27, size: 0.33, rot: -8, d: 1.3 },
  { img: 'bombol', id: 'p-bombol-abc', x: 0.35, y: -0.2, size: 0.34, rot: 6, d: 1.1 },
  { img: 'disk', id: 'p-disk-sandwich', x: -0.34, y: -0.2, size: 0.3, rot: -10, d: 0.9 },
  { img: 'drite', id: 'p-ndricues-tavani-36w', x: 0.05, y: -0.38, size: 0.29, rot: 4, d: 0.8 },
  { img: 'shirit', id: 'p-led-shirit', x: 0.4, y: 0.17, size: 0.27, rot: 10, d: 1.5 },
  { img: 'prerese', id: 'p-prerese-shkurre', x: 0.13, y: 0.37, size: 0.36, rot: -6, d: 1.7 },
  { img: 'karroce', id: 'p-karroce-dore', x: -0.52, y: 0.02, size: 0.29, rot: -12, d: 0.7 },
  { img: 'rrugor', id: 'p-ndricues-rrugor-pro', x: 0.53, y: -0.03, size: 0.25, rot: 14, d: 0.7 },
];

export function useBurstReady() {
  const products = useActiveProducts();
  // The cut-outs show this example catalogue — with a client's own products the hero uses their photos instead
  return useMemo(() => PIECES.filter((p) => p.id && products.some((x) => x.id === p.id)).length >= 6, [products]);
}

export function ProductBurst({ focus, pulse, className }: { focus?: string; pulse: number; className?: string }) {
  const l = useL();
  const products = useActiveProducts();
  const categories = useDb((s) => s.categories);
  const root = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  // start once the main pictures are decoded, so nothing pops in half-way
  useEffect(() => {
    let live = true;
    const load = ['splash', 'jakne', 'ngjyre', 'bombol'].map((n) => {
      const im = new Image();
      im.src = `${import.meta.env.BASE_URL}images/boom/${n}.webp`;
      return im.decode().catch(() => undefined);
    });
    void Promise.race([Promise.all(load), new Promise((r) => setTimeout(r, 2500))]).then(() => live && setOn(true));
    return () => {
      live = false;
    };
  }, []);

  // pointer + scroll → CSS variables, eased in one animation frame loop that sleeps when nothing moves
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cur = { x: 0, y: 0, s: 0 };
    const goal = { x: 0, y: 0, s: 0 };
    let raf = 0;
    const tick = () => {
      let moving = false;
      for (const k of ['x', 'y', 's'] as const) {
        cur[k] += (goal[k] - cur[k]) * 0.09;
        if (Math.abs(goal[k] - cur[k]) > 0.0008) moving = true;
        el.style.setProperty(`--${k}`, cur[k].toFixed(4));
      }
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      goal.x = e.clientX / window.innerWidth - 0.5;
      goal.y = e.clientY / window.innerHeight - 0.5;
      wake();
    };
    const onScroll = () => {
      goal.s = Math.min(1, window.scrollY / 700);
      wake();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div ref={root} className={cn('burst', on && 'burst-on', className)}>
      <span key={`ring-${pulse}`} className="burst-ring" aria-hidden />
      <span key={`ring2-${pulse}`} className="burst-ring burst-ring-2" aria-hidden />
      <img src="/images/boom/splash.webp" alt="" className="burst-splash" draggable={false} />
      {PIECES.map((p, i) => {
        const product = products.find((x) => x.id === p.id);
        if (p.id && !product) return null;
        const cat = categories.find((c) => c.id === product?.categoryId)?.slug;
        const lead = !!focus && cat === focus;
        const dim = !!focus && !lead && PIECES.some((o) => categories.find((c) => c.id === products.find((x) => x.id === o.id)?.categoryId)?.slug === focus);
        const style = {
          '--tx': p.x * (dim ? 1.01 : lead ? 0.86 : 1),
          '--ty': p.y * (dim ? 1.01 : lead ? 0.86 : 1),
          '--rot': `${p.rot}deg`,
          '--depth': p.d,
          '--size': p.size * (lead ? 1.22 : dim ? 0.84 : 1),
          '--i': i,
          zIndex: lead ? 20 : i === 0 ? 5 : 6 + i,
        } as CSSProperties;
        const name = product ? l(product.name) : undefined;
        return (
          <div key={p.img} className={cn('burst-piece', dim && 'burst-dim')} style={style}>
            <Link to={product ? `/proizvod/${product.slug}` : (p.to ?? '/proizvodi')} aria-label={name} tabIndex={name ? undefined : -1} aria-hidden={name ? undefined : true} draggable={false}>
              <img src={`/images/boom/${p.img}.webp`} alt="" draggable={false} />
            </Link>
          </div>
        );
      })}
    </div>
  );
}
