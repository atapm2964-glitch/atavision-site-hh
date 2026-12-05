import { animate, motion, useInView } from "motion/react";
import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { fa } from "../data";

export function handleTabKeyDown<T extends string>(
  event: ReactKeyboardEvent<HTMLButtonElement>,
  current: T,
  values: readonly T[],
  select: (value: T) => void
) {
  const currentIndex = values.indexOf(current);
  if (currentIndex < 0 || values.length === 0) return;

  const rtl = window.getComputedStyle(event.currentTarget).direction === "rtl";
  let nextIndex: number;
  switch (event.key) {
    case "ArrowRight":
      nextIndex = (currentIndex + (rtl ? -1 : 1) + values.length) % values.length;
      break;
    case "ArrowLeft":
      nextIndex = (currentIndex + (rtl ? 1 : -1) + values.length) % values.length;
      break;
    case "Home":
      nextIndex = 0;
      break;
    case "End":
      nextIndex = values.length - 1;
      break;
    default:
      return;
  }

  event.preventDefault();
  select(values[nextIndex]);
  event.currentTarget
    .closest('[role="tablist"]')
    ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[nextIndex]
    ?.focus();
}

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
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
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
  const onMove = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <Tag onMouseMove={onMove} className={cn("card spot", className)}>
      {children}
    </Tag>
  );
}

export function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, {
      duration: 2,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = fa(Math.round(v), 0) + suffix;
      },
    });
    return () => c.stop();
  }, [inView, to, suffix]);
  return <span ref={ref}>{fa(0, 0) + suffix}</span>;
}

export function SectionHeading({
  eyebrow,
  title,
  desc,
  align = "center",
}: {
  eyebrow: string;
  title: ReactNode;
  desc?: string;
  align?: "center" | "start";
}) {
  return (
    <Reveal className={cn("mb-14 max-w-2xl", align === "center" ? "mx-auto text-center" : "")}>
      <div
        className="card mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-300"
        dir="ltr"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
        {eyebrow}
      </div>
      <h2 className="text-[clamp(1.9rem,4.5vw,3rem)] font-black leading-[1.35] tracking-tight">{title}</h2>
      {desc && <p className="muted mt-5 text-base leading-9 md:text-lg">{desc}</p>}
    </Reveal>
  );
}

export function Container({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cn("mx-auto w-full max-w-6xl px-5 py-20 md:py-28", className)}>
      {children}
    </section>
  );
}
