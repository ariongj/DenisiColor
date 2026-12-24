import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { useL } from '@/i18n';
import { cn } from '@/lib/utils';
import { useActiveProducts } from '@/store/hooks';
import { liveScene, type Scene } from './scenes';

/** Picks the scene when the shop still sells its products (otherwise the caller shows a photo). */
export function useScene(scene?: Scene) {
  const products = useActiveProducts();
  return useMemo(() => liveScene(scene, products), [scene, products]);
}

/**
 * Floating product cut-outs: they pop in when the scene comes into view, then hover gently and rest while off screen.
 * `drift` ties them to the page scroll (page headers). Give the box a height — sizes follow its shorter side.
 */
export function ProductScene({ scene, drift, links = true, className }: { scene: Scene; drift?: boolean; links?: boolean; className?: string }) {
  const l = useL();
  const products = useActiveProducts();
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((e) => {
      const seen = e[e.length - 1].isIntersecting;
      if (seen) setOn(true);
      el.classList.toggle('scene-rest', !seen);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn('scene', on && 'scene-on', drift && 'scene-drift', className)}>
      {scene.back === 'splash' && <img src="/images/boom/splash.webp" alt="" className="scene-back scene-splash" draggable={false} />}
      {scene.back === 'disc' && <span className="scene-back scene-disc" aria-hidden />}
      {scene.back === 'glow' && <span className="scene-back scene-glow" aria-hidden />}
      {scene.pieces.map((p, i) => {
        const product = p.id ? products.find((x) => x.id === p.id) : undefined;
        const to = links ? (product ? `/produkti/${product.slug}` : p.to) : undefined;
        const pic = <img src={`${import.meta.env.BASE_URL}images/boom/${p.img}.webp`} alt="" draggable={false} />;
        return (
          <div key={i} className="scene-piece" style={{ '--x': p.x, '--y': p.y, '--size': p.size, '--rot': `${p.rot ?? 0}deg`, '--d': p.d ?? 0.6, '--i': i } as CSSProperties}>
            {to ? (
              <Link to={to} className="scene-link" aria-label={product ? l(product.name) : undefined} aria-hidden={product ? undefined : true} tabIndex={product ? undefined : -1} draggable={false}>
                {pic}
              </Link>
            ) : (
              <span className="scene-link">{pic}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
