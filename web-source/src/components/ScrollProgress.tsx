import { useEffect, useRef } from "react";
import { tr } from "../utils/i18n";
import { getScrollMetrics, subscribeScrollMetrics } from "../utils/scroll-scheduler";

export default function ScrollProgress() {
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const announcedPercent = useRef(-1);

  useEffect(() => {
    const renderProgress = () => {
      const { progress } = getScrollMetrics();
      fillRef.current?.style.setProperty("transform", `scaleX(${progress})`);
      const percent = Math.round(progress * 100);
      if (percent !== announcedPercent.current) {
        announcedPercent.current = percent;
        trackRef.current?.setAttribute("aria-valuenow", String(percent));
      }
    };
    const unsubscribe = subscribeScrollMetrics(renderProgress);
    renderProgress();
    return unsubscribe;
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
