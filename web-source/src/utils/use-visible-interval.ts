import { useEffect, useRef } from "react";

/** Keep periodic UI work idle in background tabs and refresh immediately on return. */
export function useVisibleInterval(callback: () => void, delay: number | null) {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay === null || delay <= 0) return;
    let interval: number | undefined;

    const stop = () => {
      if (interval !== undefined) window.clearInterval(interval);
      interval = undefined;
    };
    const start = () => {
      stop();
      if (document.hidden) return;
      callbackRef.current();
      interval = window.setInterval(() => callbackRef.current(), delay);
    };
    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else start();
    };

    start();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [delay]);
}
