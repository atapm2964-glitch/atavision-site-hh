import { useCallback, useSyncExternalStore } from "react";
import { getScrollMetrics, subscribeScrollMetrics } from "./scroll-scheduler";

/** Share one frame-batched scroll measurement and rerender only when the threshold flips. */
export function useScrollThreshold(threshold: number) {
  const getSnapshot = useCallback(() => getScrollMetrics().scrollY > threshold, [threshold]);
  return useSyncExternalStore(subscribeScrollMetrics, getSnapshot, () => false);
}
