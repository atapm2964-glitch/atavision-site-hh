import { m as mComponent, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { fa } from "../data";
import { isEnglish, tr } from "../utils/i18n";
import { ColumnFrieze } from "./HeritageAssets";
import { HeritageMark } from "./Heritage";
import { matchesMediaQuery } from "../utils/media";

export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const freezeMotion = Boolean(useReducedMotion());
  const safeDelay = Math.max(0, Math.min(delay, 0.36));
  const safeOffset = Math.max(0, Math.min(y, 28));
  return (
    <mComponent.div
      className={className}
      initial={freezeMotion ? false : { opacity: 0, y: safeOffset, scale: 0.985 }}
      whileInView={freezeMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12, margin: "-48px 0px" }}
      transition={{ duration: freezeMotion ? 0 : 0.58, delay: freezeMotion ? 0 : safeDelay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </mComponent.div>
  );
}

/** Card with cursor-follow spotlight */
export function Spot({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "article";
}) {
  const pointerHistory = useRef({ x: 0.5, y: 0.5, at: 0 });
  const pointerFrame = useRef(0);
  const pendingPointer = useRef<{ target: HTMLElement; clientX: number; clientY: number } | null>(null);
  useEffect(() => () => {
    if (pointerFrame.current) window.cancelAnimationFrame(pointerFrame.current);
  }, []);
  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || document.documentElement.classList.contains("performance-lite") || matchesMediaQuery("(prefers-reduced-motion: reduce)")) return;
    pendingPointer.current = { target: e.currentTarget, clientX: e.clientX, clientY: e.clientY };
    if (pointerFrame.current) return;
    pointerFrame.current = window.requestAnimationFrame(() => {
      pointerFrame.current = 0;
      const pending = pendingPointer.current;
      pendingPointer.current = null;
      if (!pending) return;
      const { target, clientX, clientY } = pending;
      const bounds = target.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width));
      const y = Math.max(0, Math.min(1, (clientY - bounds.top) / bounds.height));
      target.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      target.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      const now = performance.now();
      const previous = pointerHistory.current;
      const seconds = Math.max(0.016, (now - previous.at) / 1000);
      const velocity = Math.min(1, Math.hypot(x - previous.x, y - previous.y) / (seconds * 2.4));
      pointerHistory.current = { x, y, at: now };
      const radius = Math.hypot(x - 0.5, y - 0.5);
      const angle = radius < 0.025 ? 135 : (Math.atan2(y - 0.5, x - 0.5) * 180 / Math.PI + 90 + 360) % 360;
      target.style.setProperty("--tilt-x", `${((0.5 - y) * 6.4).toFixed(2)}deg`);
      target.style.setProperty("--tilt-y", `${((x - 0.5) * 6.4).toFixed(2)}deg`);
      target.style.setProperty("--shine-angle", `${angle.toFixed(1)}deg`);
      target.style.setProperty("--glint-strength", (0.24 + velocity * 0.38).toFixed(2));
      target.style.setProperty("--depth-burst", `${(velocity * 9).toFixed(2)}px`);
    });
  };
  const onLeave = (e: PointerEvent<HTMLElement>) => {
    if (pointerFrame.current) window.cancelAnimationFrame(pointerFrame.current);
    pointerFrame.current = 0;
    pendingPointer.current = null;
    pointerHistory.current = { x: 0.5, y: 0.5, at: performance.now() };
    e.currentTarget.style.setProperty("--tilt-x", "0deg");
    e.currentTarget.style.setProperty("--tilt-y", "0deg");
    e.currentTarget.style.setProperty("--shine-angle", "135deg");
    e.currentTarget.style.setProperty("--glint-strength", "0.24");
    e.currentTarget.style.setProperty("--depth-burst", "0px");
    e.currentTarget.style.setProperty("--mx", "50%");
    e.currentTarget.style.setProperty("--my", "50%");
  };
  return (
    <Tag onPointerMove={onMove} onPointerLeave={onLeave} className={cn("card spot liquid-card", className)}>
      <span className="liquid-card-glint" aria-hidden="true" />
      {children}
    </Tag>
  );
}

export function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  return <span>{fa(to, 0) + suffix}</span>;
}

export function SectionHeading({
  eyebrow,
  title,
  desc,
  align = "center",
  id,
}: {
  eyebrow: string;
  title: ReactNode;
  desc?: string;
  align?: "center" | "start";
  id?: string;
}) {
  return (
    <Reveal className={cn("section-heading mb-14 max-w-2xl", align === "center" ? "mx-auto text-center" : "")}>
      <div
        className={cn("section-eyebrow card mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-bold text-brand-600 dark:text-brand-300", isEnglish() ? "uppercase tracking-[0.16em]" : "tracking-normal")}
        dir={isEnglish() ? "ltr" : "rtl"}
      >
        <HeritageMark className="section-heading-mark" />
        {eyebrow}
      </div>
      <h2 id={id} className="section-heading-title text-[clamp(1.9rem,4.5vw,3rem)] font-black leading-[1.35] tracking-tight">{title}</h2>
      {desc && <p className="section-heading-description muted mt-5 text-base leading-9 md:text-lg">{desc}</p>}
    </Reveal>
  );
}

export function Container({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cn("site-container mx-auto w-full max-w-6xl px-5", className)}>
      {children}
    </section>
  );
}

/** Delay mounting costly below-fold tools until they are close to the viewport. */
export function DeferredMount({
  children,
  activationEvent,
  minHeight,
  placeholder,
  anchorId,
}: {
  children: ReactNode;
  activationEvent?: string;
  minHeight: string;
  placeholder?: ReactNode;
  anchorId?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const readyRef = useRef(false);
  const replaying = useRef(false);
  const pendingDetail = useRef<unknown>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const activate = () => setReady(true);
    const node = host.current;
    let observer: IntersectionObserver | undefined;
    if (node && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          activate();
          observer?.disconnect();
        }
      }, { rootMargin: "700px 0px" });
      observer.observe(node);
    } else {
      activate();
    }

    const onActivation = (event: Event) => {
      if (!activationEvent || replaying.current || readyRef.current) return;
      pendingDetail.current = (event as CustomEvent<unknown>).detail;
      activate();
    };
    if (activationEvent) window.addEventListener(activationEvent, onActivation);
    return () => {
      observer?.disconnect();
      if (activationEvent) window.removeEventListener(activationEvent, onActivation);
    };
  }, [activationEvent]);

  useEffect(() => {
    if (ready) readyRef.current = true;
  }, [ready]);

  useEffect(() => {
    if (!ready || pendingDetail.current === null || !activationEvent) return;
    const detail = pendingDetail.current;
    pendingDetail.current = null;
    const frame = window.requestAnimationFrame(() => {
      replaying.current = true;
      window.dispatchEvent(new CustomEvent(activationEvent, { detail }));
      replaying.current = false;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activationEvent, ready]);

  return (
    <div ref={host} data-anchor-id={anchorId} aria-busy={!ready} style={{ minHeight }}>
      {ready ? children : placeholder ?? <div className="deferred-lab-placeholder" role="status" aria-live="polite">
        <ColumnFrieze className="deferred-lab-architecture" />
        <span>{tr("آزمایشگاه در حال آماده‌سازی است…", "Preparing the physics lab…")}</span>
      </div>}
    </div>
  );
}
