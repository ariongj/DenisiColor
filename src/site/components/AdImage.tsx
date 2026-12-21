import { Img } from '@/components/ui/misc';
import { cn } from '@/lib/utils';

/** Product or category picture filling a box of any ratio (studio shots keep a safe margin around the subject). */
export function AdImage({ src, alt = '', small, eager, className, imgClassName }: { src?: string; alt?: string; small?: boolean; eager?: boolean; className?: string; imgClassName?: string }) {
  if (!src) return <div className={cn('bg-sand', className)} />;
  return (
    // cn() has no tailwind-merge: only add `relative` when the caller doesn't position the box itself
    <div className={cn('overflow-hidden bg-sand', !/\b(absolute|fixed|sticky)\b/.test(className ?? '') && 'relative', className)}>
      <Img src={src} small={small} eager={eager} alt={alt} className={cn('absolute inset-0 h-full w-full object-cover', imgClassName)} />
    </div>
  );
}
