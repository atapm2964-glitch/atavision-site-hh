import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react";

type PointerSample<T extends HTMLElement> = {
  target: T;
  clientX: number;
  clientY: number;
};

/** Coalesce high-frequency mouse movement to one latest-position update per animation frame. */
export function useRafPointerMove<T extends HTMLElement>(
  enabled: boolean,
  onFrame: (target: T, clientX: number, clientY: number) => void,
) {
  const frame = useRef(0);
  const pending = useRef<PointerSample<T> | null>(null);
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;

  const cancelPending = () => {
    if (frame.current) window.cancelAnimationFrame(frame.current);
    frame.current = 0;
    pending.current = null;
  };

  useEffect(() => () => cancelPending(), []);

  const onPointerMove = (event: ReactPointerEvent<T>) => {
    if (!enabled || event.pointerType !== "mouse") return;
    pending.current = { target: event.currentTarget, clientX: event.clientX, clientY: event.clientY };
    if (frame.current) return;
    frame.current = window.requestAnimationFrame(() => {
      frame.current = 0;
      const latest = pending.current;
      pending.current = null;
      if (latest) onFrameRef.current(latest.target, latest.clientX, latest.clientY);
    });
  };

  return { onPointerMove, cancelPending };
}
