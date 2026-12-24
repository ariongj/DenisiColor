import { BRAND } from '@/brand';
import { useDb } from '@/store/db';
import { cn } from '@/lib/utils';

/**
 * Typographic logo generated from the shop's name (Settings → company name): a monogram tile with an amber
 * corner, then the wordmark on one or two lines. Renaming the shop re-draws the logo everywhere; a client's
 * own vector logo can replace this component later.
 */
const useName = () => useDb((s) => s.settings.companyName).trim() || BRAND.name;

/** Approximate advance widths of Montserrat 800 capitals, in em — enough to size the viewBox. */
const WIDE: Record<string, number> = { I: 0.36, J: 0.62, ' ': 0.3, '.': 0.32, '-': 0.45, '&': 0.8, M: 0.98, W: 1.18, O: 0.88, Q: 0.88, G: 0.85, N: 0.86, H: 0.86 };
export const widthOf = (text: string, size: number) => [...text].reduce((w, c) => w + (WIDE[c] ?? 0.75), 0) * size;

export function initials(name: string) {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? '?')[0]).toUpperCase();
}

/** Two balanced lines when the name has several words, otherwise one. */
function wordmark(name: string): string[] {
  const words = name.toUpperCase().split(/\s+/);
  if (words.length < 2) return [words[0]];
  let best = [words[0], words.slice(1).join(' ')];
  for (let i = 1; i < words.length; i++) {
    const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
    if (Math.max(pair[0].length, pair[1].length) < Math.max(best[0].length, best[1].length)) best = pair;
  }
  return best;
}

function Mark({ name, tone }: { name: string; tone: 'dark' | 'light' }) {
  const text = initials(name);
  return (
    <g>
      <rect x="2" y="4" width="56" height="56" rx="14" fill={tone === 'dark' ? 'var(--color-brand-700)' : '#ffffff'} />
      <path d="M58 40 V46 A14 14 0 0 1 44 60 H38 Z" fill="#fbbf24" />
      <text
        x="29"
        y={text.length > 1 ? 40 : 43}
        textAnchor="middle"
        fill={tone === 'dark' ? '#ffffff' : 'var(--color-brand-800)'}
        style={{ font: `800 ${text.length > 1 ? 24 : 34}px var(--font-display)` }}
      >
        {text}
      </text>
    </g>
  );
}

export function Logo({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  const name = useName();
  const lines = wordmark(name);
  const base = lines.length > 1 ? 24 : 29;
  const size = Math.min(base, (base * 210) / Math.max(...lines.map((l) => widthOf(l, base))));
  const width = 72 + Math.max(...lines.map((l) => widthOf(l, size))) + 6;
  const fill = tone === 'dark' ? 'var(--color-brand-800)' : '#ffffff';
  return (
    <svg viewBox={`0 0 ${width.toFixed(0)} 64`} className={cn('h-11 w-auto max-w-full', className)} role="img" aria-label={name}>
      <Mark name={name} tone={tone} />
      {lines.map((l, i) => (
        <text key={i} x="72" y={lines.length > 1 ? 29 + i * 27 : 32 + size * 0.36} fill={fill} style={{ font: `800 ${size.toFixed(1)}px var(--font-display)` }}>
          {l}
        </text>
      ))}
    </svg>
  );
}

export function LogoMark({ className, tone = 'dark' }: { className?: string; tone?: 'dark' | 'light' }) {
  const name = useName();
  return (
    <svg viewBox="0 0 60 64" className={cn('h-8 w-auto', className)} aria-hidden>
      <Mark name={name} tone={tone} />
    </svg>
  );
}
