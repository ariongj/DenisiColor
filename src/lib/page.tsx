import { use, type ComponentType } from 'react';

type Loader = () => Promise<{ default: ComponentType }>;
type Loaded = Promise<ComponentType> & { status?: 'fulfilled'; value?: ComponentType };
const waiting: (() => Loaded)[] = [];

/** Like React.lazy, but once its file is here the page renders straight away — no loading flash on navigation. */
export function page(load: Loader) {
  let pending: Loaded | undefined;
  const get = () => {
    if (!pending) {
      const p: Loaded = load().then(
        (m) => {
          // marking the promise as settled lets `use` read it without suspending
          p.status = 'fulfilled';
          return (p.value = m.default);
        },
        (e) => {
          pending = undefined; // a failed download can be tried again
          throw e;
        },
      );
      pending = p;
    }
    return pending;
  };
  waiting.push(get);
  return function Page() {
    const Ready = use(get() as Promise<ComponentType>);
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
