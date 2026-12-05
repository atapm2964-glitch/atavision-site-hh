import { AnimatePresence, motion } from "motion/react";
import { Atom, ChevronUp, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Container, Reveal, SectionHeading } from "./ui";
import { Logo } from "./Header";
import { faqs, SITE_URL, VERSION } from "../data";
import { cn } from "../utils/cn";

export function About() {
  return (
    <Container>
      <Reveal>
        <div className="gborder card relative overflow-hidden rounded-[2rem] p-8 md:p-14">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-500/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-accent-500/20 blur-3xl" />
          <div className="relative grid items-center gap-10 md:grid-cols-[1fr_auto]">
            <div>
              <div className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-300" dir="ltr">ABOUT / ATAVISION</div>
              <h2 className="mb-5 text-[clamp(1.8rem,4vw,2.6rem)] font-black">دربارهٔ عطاویژن</h2>
              <p className="muted max-w-2xl text-lg leading-9">
                عطاویژن برنامه‌ای تعاملی برای مرور فیزیک پایه‌های دهم تا دوازدهم است. بخش‌های آموزشی پس از دریافت فایل‌های لازم آفلاین اجرا می‌شوند؛ فهرست کتاب‌ها به اینترنت نیاز دارد.
              </p>
              <div className="mt-8 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--mainframe-accent)] text-xl font-black text-[var(--mainframe-contrast)] shadow-lg shadow-black/20">ع</div>
                <div>
                  <div className="muted text-xs">طراح و توسعه‌دهنده</div>
                  <div className="gradient-text text-xl font-black">عطا حسین پور معتمد</div>
                </div>
              </div>
            </div>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
              className="mx-auto flex h-40 w-40 items-center justify-center rounded-full border-2 border-dashed border-brand-400/40 md:h-48 md:w-48"
            >
              <div className="flex h-28 w-28 items-center justify-center rounded-full bg-[var(--mainframe-accent)] shadow-2xl shadow-black/30 md:h-32 md:w-32">
                <motion.div animate={{ rotate: -360 }} transition={{ duration: 30, repeat: Infinity, ease: "linear" }}>
                  <Atom className="h-14 w-14 text-[var(--mainframe-contrast)]" strokeWidth={1.5} />
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </Reveal>
    </Container>
  );
}

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="mx-auto max-w-3xl px-5 py-20 md:py-28">
      <SectionHeading eyebrow="GOOD TO KNOW" title={<>پیش از دریافت، <span className="gradient-text">این نکته‌ها</span> را بررسی کن</>} />
      <div className="space-y-3">
        {faqs.map((f, i) => {
          const isOpen = open === i;
          return (
            <Reveal key={f.q} delay={i * 0.06}>
              <div className={cn("card overflow-hidden rounded-2xl", isOpen && "gborder")}>
                <h3>
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    className="flex w-full items-center justify-between gap-4 p-5 text-start text-base font-bold md:text-lg"
                  >
                    {f.q}
                    <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500/15 text-brand-500 transition-transform duration-300", isOpen && "rotate-45 bg-[var(--mainframe-accent)] text-[var(--mainframe-contrast)]")}>
                      <Plus className="h-5 w-5" />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-${i}`}
                      role="region"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="muted px-5 pb-6 leading-9">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 900);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.a
          href="#top"
          aria-label="بازگشت به بالا"
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          className="btn-primary fixed bottom-6 left-6 z-40 flex h-12 w-12 items-center justify-center rounded-full"
        >
          <ChevronUp className="h-5 w-5" />
        </motion.a>
      )}
    </AnimatePresence>
  );
}

export default function Footer() {
  return (
    <footer className="relative mt-10 overflow-hidden border-t hairline">
      <div
        aria-hidden
        className="pointer-events-none select-none text-center font-black leading-none tracking-tighter"
        dir="ltr"
        style={{
          fontSize: "clamp(4rem, 17vw, 14rem)",
          background: "linear-gradient(180deg, var(--border-strong), transparent 85%)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          marginBottom: "-0.12em",
          paddingTop: "0.1em",
        }}
      >
        ATAVISION
      </div>
      <div className="relative mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 px-5 py-10 md:flex-row">
        <Logo />
        <p className="muted text-center text-sm leading-8">
          طراح و توسعه‌دهنده: <b className="text-current">عطا حسین پور معتمد</b> ·{" "}
          <a href={SITE_URL} className="transition hover:text-brand-500" dir="ltr">atavision.ir</a>
        </p>
        <p className="muted font-mono text-xs" dir="ltr">AtaVision · v{VERSION}</p>
      </div>
    </footer>
  );
}
