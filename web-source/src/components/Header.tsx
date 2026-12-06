import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { Atom, Menu, Monitor, Moon, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "../utils/cn";
import { isEnglish, tr } from "../utils/i18n";

const nav = [
  { href: "#lab", label: tr("آزمایشگاه", "Lab") },
  { href: "#chapters", label: tr("فصل‌ها", "Chapters") },
  { href: "#download", label: tr("دریافت", "Download") },
  { href: "#books", label: tr("کتاب‌ها", "Textbooks") },
  { href: "#faq", label: tr("پرسش‌ها", "FAQ") },
];

export function Logo({ className }: { className?: string }) {
  return (
    <a href="#top" className={cn("group flex items-center gap-2.5", className)} aria-label={tr("عطاویژن - صفحهٔ اصلی", "AtaVision home")}>
      <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 shadow-lg shadow-brand-500/40 transition-transform duration-500 group-hover:rotate-[20deg]">
        <Atom className="h-6 w-6 text-white" strokeWidth={1.8} />
      </span>
      <span className="text-xl font-black tracking-tight">
        {isEnglish() ? <>Ata<span className="gradient-text">Vision</span></> : <>عطا<span className="gradient-text">ویژن</span></>}
      </span>
    </a>
  );
}

export default function Header({ themeMode, toggle }: { themeMode: "system" | "light" | "dark"; toggle: () => void }) {
  const themeAction = themeMode === "system"
    ? tr("تم سیستم؛ برای تغییر به روشن فعال کن", "System theme; activate for Light")
    : themeMode === "light"
      ? tr("تم روشن؛ برای تغییر به تیره فعال کن", "Light theme; activate for Dark")
      : tr("تم تیره؛ برای بازگشت به سیستم فعال کن", "Dark theme; activate for System");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const transparentHeader = !scrolled && !open;
  const languageHref = `${isEnglish() ? "/" : "/en/"}${window.location.hash}`;
  const headerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 24, restDelta: 0.001 });

  useEffect(() => {
    const sections = nav.map((item) => document.getElementById(item.href.slice(1))).filter((node): node is HTMLElement => node instanceof HTMLElement);
    if (window.location.hash && nav.some((item) => item.href === window.location.hash)) setActiveSection(window.location.hash);
    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver((entries) => {
      const current = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (current) setActiveSection(`#${current.target.id}`);
    }, { rootMargin: "-22% 0px -62% 0px", threshold: [0, 0.15, 0.35, 0.6] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [open]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    desktop.addEventListener?.("change", closeOnDesktop);
    return () => desktop.removeEventListener?.("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        document.getElementById("mobile-menu-toggle")?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header ref={headerRef} className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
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
          <nav className="hidden items-center gap-1 md:flex" aria-label={tr("ناوبری اصلی", "Main navigation")}>
            {nav.map((n) => (
              <a
                key={n.href}
                href={n.href}
                aria-current={activeSection === n.href ? "location" : undefined}
                onClick={() => setActiveSection(n.href)}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-sm font-semibold transition",
                  transparentHeader ? "text-white/75 hover:bg-white/10 hover:text-white" : "muted hover:bg-brand-500/10 hover:text-brand-500",
                  activeSection === n.href && (transparentHeader ? "bg-white/10 text-white" : "bg-brand-500/10 text-brand-600 dark:text-brand-300"),
                )}
              >
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href={languageHref} lang={isEnglish() ? "fa" : "en"} dir="ltr" className={cn("rounded-lg px-2 py-2 text-xs font-bold", transparentHeader ? "text-white/75 hover:text-white" : "muted hover:text-brand-500")}>
              {isEnglish() ? "فارسی" : "English"}
            </a>
            <button
              type="button"
              onClick={toggle}
              aria-label={themeAction}
              title={themeAction}
              className="card flex h-10 w-10 items-center justify-center rounded-xl transition hover:scale-105"
              style={transparentHeader ? { background: "rgba(255,255,255,0.09)", borderColor: "rgba(255,255,255,0.2)", color: "#fff" } : undefined}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={themeMode}
                  initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                  transition={{ duration: 0.2 }}
                >
                  {themeMode === "system" ? <Monitor className="h-[18px] w-[18px]" /> : themeMode === "dark" ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
                </motion.span>
              </AnimatePresence>
            </button>
            <a href="#download" className="btn-primary hidden rounded-xl px-5 py-2.5 text-sm font-bold sm:block">
              {tr("دریافت برنامه", "Get the app")}
            </a>
            <button
              id="mobile-menu-toggle"
              type="button"
              onClick={() => setOpen((current) => !current)}
              aria-label={open ? tr("بستن منو", "Close menu") : tr("بازکردن منو", "Open menu")}
              aria-controls="mobile-navigation"
              aria-expanded={open}
              className="card flex h-10 w-10 items-center justify-center rounded-xl md:hidden"
              style={transparentHeader ? { background: "rgba(255,255,255,0.09)", borderColor: "rgba(255,255,255,0.2)", color: "#fff" } : undefined}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        <motion.div
          id="mobile-navigation"
          role="navigation"
          aria-label={tr("ناوبری همراه", "Mobile navigation")}
          aria-hidden={!open}
          inert={!open}
          initial={false}
          animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden md:hidden"
        >
          <div className="flex flex-col gap-1 px-3 pb-4">
            {nav.map((n) => (
              <a
                key={n.href}
                href={n.href}
                aria-current={activeSection === n.href ? "location" : undefined}
                onClick={() => { setActiveSection(n.href); setOpen(false); }}
                className={cn("rounded-xl px-4 py-3 font-semibold transition hover:bg-brand-500/10", activeSection === n.href && "bg-brand-500/10 text-brand-600 dark:text-brand-300")}
              >
                {n.label}
              </a>
            ))}
            <a href="#download" onClick={() => setOpen(false)} className="btn-primary mt-2 rounded-xl px-5 py-3 text-center font-bold">
              {tr("دریافت برنامه", "Get the app")}
            </a>
          </div>
        </motion.div>
      </div>
      <motion.div
        style={{ scaleX, transformOrigin: isEnglish() ? "0% 50%" : "100% 50%" }}
        className={cn("pointer-events-none fixed inset-x-0 top-0 h-[3px] bg-gradient-to-r from-brand-500 via-accent-400 to-violet-glow", !isEnglish() && "bg-gradient-to-l")}
      />
    </header>
  );
}
