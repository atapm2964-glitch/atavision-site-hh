/** Safe wrappers for browser media-query APIs that may be absent in older or restricted contexts. */
export function getMediaQueryList(query: string): MediaQueryList | null {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return null;
  try {
    return window.matchMedia(query);
  } catch {
    return null;
  }
}

export function matchesMediaQuery(query: string): boolean {
  return getMediaQueryList(query)?.matches ?? false;
}

export function subscribeMediaQuery(
  mediaQuery: MediaQueryList | null,
  listener: (event: MediaQueryListEvent) => void,
): () => void {
  if (!mediaQuery) return () => undefined;
  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", listener);
    return () => mediaQuery.removeEventListener("change", listener);
  }
  if (typeof mediaQuery.addListener !== "function") return () => undefined;
  mediaQuery.addListener(listener);
  return () => {
    if (typeof mediaQuery.removeListener === "function") mediaQuery.removeListener(listener);
  };
}
