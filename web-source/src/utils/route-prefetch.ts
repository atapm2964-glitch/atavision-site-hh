const prefetchedDocuments = new Set<string>();
const maxPrefetchesPerPage = 3;

/** Warm a few same-origin route documents on deliberate pointer or keyboard intent. */
export function installRoutePrefetch(root: Document = document) {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (connection?.saveData || connection?.effectiveType === "slow-2g" || connection?.effectiveType === "2g") return () => undefined;
  const prefetchLimit = connection?.effectiveType === "3g" ? 1 : maxPrefetchesPerPage;

  const prefetchFromIntent = (event: Event) => {
    if (event.type === "pointerover" && (event as PointerEvent).pointerType !== "mouse") return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const anchor = target.closest<HTMLAnchorElement>("a[href]");
    if (!anchor || anchor.hasAttribute("download") || anchor.target === "_blank") return;
    const pointerEvent = event as PointerEvent;
    if (event.type === "pointerover" && pointerEvent.relatedTarget instanceof Node && anchor.contains(pointerEvent.relatedTarget)) return;

    const destination = new URL(anchor.href, window.location.href);
    if (destination.origin !== window.location.origin || destination.pathname === window.location.pathname) return;
    destination.hash = "";
    const key = `${destination.pathname}${destination.search}`;
    if (prefetchedDocuments.has(key) || prefetchedDocuments.size >= prefetchLimit) return;

    prefetchedDocuments.add(key);
    const hint = document.createElement("link");
    hint.rel = "prefetch";
    hint.href = destination.href;
    document.head.appendChild(hint);
  };

  root.addEventListener("pointerover", prefetchFromIntent, { passive: true });
  root.addEventListener("focusin", prefetchFromIntent);
  return () => {
    root.removeEventListener("pointerover", prefetchFromIntent);
    root.removeEventListener("focusin", prefetchFromIntent);
  };
}
