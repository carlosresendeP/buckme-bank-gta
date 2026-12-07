/** Tiny signal shared by the preloader and the sections that wait for it. */
let loaded = false;
const listeners = new Set<() => void>();

export const isLoaded = () => loaded;

export function onLoaded(cb: () => void) {
  if (loaded) {
    cb();
    return () => {};
  }
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function markLoaded() {
  if (loaded) return;
  loaded = true;
  listeners.forEach((cb) => cb());
  listeners.clear();
}
