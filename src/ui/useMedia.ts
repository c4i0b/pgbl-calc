import { useCallback, useSyncExternalStore } from 'react';
import { COARSE_POINTER_QUERY, MOBILE_VIEWPORT_QUERY, mediaMatches } from './media';

function subscribeMedia(query: string, onChange: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {};
  const queryList = window.matchMedia(query);
  if (typeof queryList.addEventListener === 'function') {
    queryList.addEventListener('change', onChange);
    return () => queryList.removeEventListener('change', onChange);
  }
  queryList.addListener(onChange);
  return () => queryList.removeListener(onChange);
}

export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback((onChange: () => void) => subscribeMedia(query, onChange), [query]);
  const getSnapshot = useCallback(
    () => mediaMatches(query, typeof window === 'undefined' ? undefined : window),
    [query],
  );
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

export function useIsMobileMedia(): boolean {
  const narrow = useMediaQuery(MOBILE_VIEWPORT_QUERY);
  const coarse = useMediaQuery(COARSE_POINTER_QUERY);
  return narrow || coarse;
}
