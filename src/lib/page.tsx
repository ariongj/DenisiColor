import { use, type ComponentType } from 'react';

type Loader = () => Promise<{ default: ComponentType }>;
const waiting: (() => Promise<unknown>)[] = [];

/** Like React.lazy, but once its file is here the page renders straight away — no loading flash on navigation. */
export function page(load: Loader) {
  let ready: ComponentType | undefined;
  let pending: Promise<void> | undefined;
  const get = () => (pending ??= load().then((m) => void (ready = m.default)).catch((e) => {
    pending = undefined; // a failed download can be tried again
    throw e;
  }));
  waiting.push(get);
  return function Page() {
    if (!ready) use(get());
    const Ready = ready!;
    return <Ready />;
  };
}

/** Fetches the pages one after another once the first screen has settled. */
export function preloadPages() {
  let stop = false;
  const run = async () => {
    for (const get of waiting) {
      if (stop) return;
      await get().catch(() => undefined);
    }
  };
  const id = window.setTimeout(run, 2500);
  return () => {
    stop = true;
    clearTimeout(id);
  };
}
