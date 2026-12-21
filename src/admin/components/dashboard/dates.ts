import { date } from '@/lib/format';
import type { Lang } from '@/lib/types';

/** Dashboard dates — `date()` already handles browsers without Albanian locale data. */
export const fmtDate = (d: Date, lang: Lang, opts: Intl.DateTimeFormatOptions) => date(d, lang, opts);
