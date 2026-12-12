import { useEffect, useRef } from "react";
import { tr } from "../utils/i18n";

export default function ScrollProgress() {
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const scroller = document.scrollingElement ?? document.documentElement;
        const maximum = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
        const ratio = maximum > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / maximum)) : 0;
        fillRef.current?.style.setProperty("transform", `scaleX(${ratio})`);
        trackRef.current?.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
      });
    };

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    if (document.body) observer?.observe(document.body);
    update();

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      observer?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={trackRef}
      className="scroll-progress"
      role="progressbar"
      aria-label={tr("پیشرفت پیمایش صفحه", "Page scroll progress")}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    >
      <span ref={fillRef} className="scroll-progress__fill" />
    </div>
  );
}
