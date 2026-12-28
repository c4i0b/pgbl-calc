export const MOBILE_VIEWPORT_QUERY = '(max-width: 640px)';
export const COARSE_POINTER_QUERY = '(pointer: coarse)';
export const MOBILE_MEDIA_QUERIES = [MOBILE_VIEWPORT_QUERY, COARSE_POINTER_QUERY] as const;

export interface MediaQueryListLike {
  readonly matches: boolean;
}

export interface MatchMediaWindow {
  matchMedia(query: string): MediaQueryListLike;
}

export function mediaMatches(query: string, win?: MatchMediaWindow | null): boolean {
  if (!win || typeof win.matchMedia !== 'function') return false;
  return win.matchMedia(query).matches;
}

export function isMobileMedia(win?: MatchMediaWindow | null): boolean {
  return MOBILE_MEDIA_QUERIES.some((query) => mediaMatches(query, win));
}
