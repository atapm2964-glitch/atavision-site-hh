export type ScrollMetrics = Readonly<{
  scrollY: number;
  maxScroll: number;
  progress: number;
}>;

const initialMetrics: ScrollMetrics = { scrollY: 0, maxScroll: 0, progress: 0 };
let metrics = initialMetrics;
let frame = 0;
let active = false;
let rangeNeedsMeasurement = true;
let bodyObserver: ResizeObserver | undefined;
const subscribers = new Set<() => void>();

function scheduleMeasure(refreshRange = false) {
  if (refreshRange) rangeNeedsMeasurement = true;
  if (frame) return;
  frame = window.requestAnimationFrame(() => {
    frame = 0;
    const scroller = document.scrollingElement ?? document.documentElement;
    let maxScroll = metrics.maxScroll;
    if (rangeNeedsMeasurement) {
      maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
      rangeNeedsMeasurement = false;
    }
    const scrollY = Math.max(0, scroller.scrollTop);
    const progress = maxScroll > 0 ? Math.min(1, scrollY / maxScroll) : 0;

    if (scrollY === metrics.scrollY && maxScroll === metrics.maxScroll && progress === metrics.progress) return;
    metrics = { scrollY, maxScroll, progress };
    subscribers.forEach((subscriber) => subscriber());
  });
}

function updateScrollPosition() {
  scheduleMeasure();
}

function refreshLayoutMetrics() {
  scheduleMeasure(true);
}

function startTracking() {
  if (active) return;
  active = true;
  window.addEventListener("scroll", updateScrollPosition, { passive: true });
  window.addEventListener("resize", refreshLayoutMetrics, { passive: true });
  window.addEventListener("pageshow", refreshLayoutMetrics);
  bodyObserver = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(refreshLayoutMetrics);
  bodyObserver?.observe(document.documentElement);
  if (document.body) bodyObserver?.observe(document.body);
  refreshLayoutMetrics();
}

function stopTracking() {
  if (!active) return;
  active = false;
  window.removeEventListener("scroll", updateScrollPosition);
  window.removeEventListener("resize", refreshLayoutMetrics);
  window.removeEventListener("pageshow", refreshLayoutMetrics);
  bodyObserver?.disconnect();
  bodyObserver = undefined;
  if (frame) window.cancelAnimationFrame(frame);
  frame = 0;
}

/** A single passive listener and animation-frame read serve all site scroll UI. */
export function subscribeScrollMetrics(subscriber: () => void) {
  subscribers.add(subscriber);
  startTracking();
  return () => {
    subscribers.delete(subscriber);
    if (!subscribers.size) stopTracking();
  };
}

export function getScrollMetrics() {
  return metrics;
}
