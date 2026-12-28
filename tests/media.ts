type MediaListener = () => void;

const mediaRestores: Array<() => void> = [];

export function cleanupMedia() {
  while (mediaRestores.length > 0) mediaRestores.pop()?.();
}

export function installMatchMedia(initial: Record<string, boolean> = {}) {
  const matches = new Map(Object.entries(initial));
  const queried = new Set<string>();
  const listeners = new Map<string, Set<MediaListener>>();
  const original = window.matchMedia;
  const add = (query: string, listener: MediaListener) => {
    const set = listeners.get(query) ?? new Set<MediaListener>();
    set.add(listener);
    listeners.set(query, set);
  };
  const remove = (query: string, listener: MediaListener) => {
    listeners.get(query)?.delete(listener);
  };
  window.matchMedia = ((query: string) => {
    queried.add(query);
    return {
      get matches() {
        return matches.get(query) ?? false;
      },
      media: query,
      onchange: null,
      addEventListener: (_event: string, listener: MediaListener) => add(query, listener),
      removeEventListener: (_event: string, listener: MediaListener) => remove(query, listener),
      addListener: (listener: MediaListener) => add(query, listener),
      removeListener: (listener: MediaListener) => remove(query, listener),
      dispatchEvent: () => true,
    } as unknown as MediaQueryList;
  }) as typeof window.matchMedia;
  mediaRestores.push(() => {
    if (original) window.matchMedia = original;
    else Reflect.deleteProperty(window, 'matchMedia');
  });
  return {
    queries: () => [...queried],
    update(query: string, next: boolean) {
      matches.set(query, next);
      listeners.get(query)?.forEach((listener) => listener());
    },
  };
}
