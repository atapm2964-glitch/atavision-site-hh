import { motion } from "motion/react";
import { type PointerEvent, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { fa } from "../data";
import { isEnglish } from "../utils/i18n";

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
      initial={{ opacity: 0, y: Math.min(y, 20), scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.16, margin: "-40px" }}
      transition={{ duration: 0.58, delay, ease: [0.22, 1, 0.36, 1] }}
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
  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    e.currentTarget.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty("--tilt-x", `${((0.5 - y) * 4.8).toFixed(2)}deg`);
    e.currentTarget.style.setProperty("--tilt-y", `${((x - 0.5) * 4.8).toFixed(2)}deg`);
    e.currentTarget.style.setProperty("--shine-angle", `${(135 + (x - y) * 18).toFixed(1)}deg`);
  };
  const onLeave = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--tilt-x", "0deg");
    e.currentTarget.style.setProperty("--tilt-y", "0deg");
    e.currentTarget.style.setProperty("--shine-angle", "135deg");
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
}: {
  eyebrow: string;
  title: ReactNode;
  desc?: string;
  align?: "center" | "start";
}) {
  return (
    <Reveal className={cn("mb-14 max-w-2xl", align === "center" ? "mx-auto text-center" : "")}>
      <div
        className={cn("card mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-bold text-brand-600 dark:text-brand-300", isEnglish() ? "uppercase tracking-[0.16em]" : "tracking-normal")}
        dir={isEnglish() ? "ltr" : "rtl"}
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
