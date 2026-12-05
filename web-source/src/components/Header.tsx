import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { Atom, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "../utils/cn";

const nav: { href: string; label: string; lang?: string }[] = [
  { href: "#lab", label: "آزمایشگاه" },
  { href: "#chapters", label: "فصل‌ها" },
  { href: "#download", label: "دریافت" },
  { href: "#books", label: "کتاب‌ها" },
  { href: "#faq", label: "پرسش‌ها" },
  { href: "/en/", label: "English", lang: "en" },
];

export function Logo({ className }: { className?: string }) {
  return (
    <a href="#top" className={cn("group flex items-center gap-2.5", className)} aria-label="عطاویژن - صفحهٔ اصلی">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 shadow-lg shadow-brand-500/40 transition-transform duration-500 group-hover:rotate-[20deg]">
        <Atom className="h-6 w-6 text-white" strokeWidth={1.8} />
      </span>
      <span className="text-xl font-black tracking-tight">
        عطا<span className="gradient-text">ویژن</span>
      </span>
    </a>
  );
}

export default function Header({ dark, toggle }: { dark: boolean; toggle: () => void }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 24, restDelta: 0.001 });

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
      <div
        className={cn(
          "mx-auto max-w-6xl rounded-2xl border transition-all duration-500",
          scrolled || open ? "shadow-2xl shadow-black/10 backdrop-blur-2xl" : "border-transparent"
        )}
        style={{
          borderColor: scrolled || open ? "var(--border)" : "transparent",
          background: scrolled || open ? "color-mix(in srgb, var(--bg) 72%, transparent)" : "transparent",
        }}
      >
        <div className="flex h-14 items-center justify-between px-3 md:px-4">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex" aria-label="ناوبری اصلی">
            {nav.map((n) => (
              <a
                key={n.href}
                href={n.href}
                lang={n.lang}
                hrefLang={n.lang}
                className="muted rounded-lg px-3.5 py-2 text-sm font-semibold transition hover:bg-brand-500/10 hover:text-brand-500"
              >
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button
              onClick={toggle}
              aria-label={dark ? "فعال‌سازی تم روشن" : "فعال‌سازی تم تیره"}
              className="card flex h-10 w-10 items-center justify-center rounded-xl transition hover:scale-105"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={dark ? "s" : "m"}
                  initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                  transition={{ duration: 0.2 }}
                >
                  {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
                </motion.span>
              </AnimatePresence>
            </button>
            <a href="#download" className="btn-primary hidden rounded-xl px-5 py-2.5 text-sm font-bold sm:block">
              دریافت برنامه
            </a>
            <button
              onClick={() => setOpen(!open)}
              aria-label="منو"
              aria-expanded={open}
              className="card flex h-10 w-10 items-center justify-center rounded-xl md:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden md:hidden"
            >
              <div className="flex flex-col gap-1 px-3 pb-4">
                {nav.map((n) => (
                  <a
                    key={n.href}
                    href={n.href}
                    lang={n.lang}
                    hrefLang={n.lang}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-4 py-3 font-semibold transition hover:bg-brand-500/10"
                  >
                    {n.label}
                  </a>
                ))}
                <a href="#download" onClick={() => setOpen(false)} className="btn-primary mt-2 rounded-xl px-5 py-3 text-center font-bold">
                  دریافت برنامه
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <motion.div
        style={{ scaleX, transformOrigin: "100% 50%" }}
        className="pointer-events-none fixed inset-x-0 top-0 h-[3px] bg-gradient-to-l from-brand-500 via-accent-400 to-violet-glow"
      />
    </header>
  );
}
