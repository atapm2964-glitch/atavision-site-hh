import { useEffect, useState } from "react";

/** Share scroll updates with animation frames and only rerender when the threshold changes. */
export function useScrollThreshold(threshold: number) {
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const next = window.scrollY > threshold;
        setPassed((current) => current === next ? current : next);
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("pageshow", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("pageshow", update);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [threshold]);

  return passed;
}
