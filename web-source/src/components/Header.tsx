import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { Atom, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

const nav = [
  { href: "#lab", label: "آزمایشگاه" },
  { href: "#chapters", label: "فصل‌ها" },
  { href: "#download", label: "دریافت" },
  { href: "#books", label: "کتاب‌ها" },
  { href: "#faq", label: "پرسش‌ها" },
  { href: "/en/", label: "English", lang: "en" },
];

export function Logo({ className = "", forceWhite = false }: { className?: string; forceWhite?: boolean }) {
  return (
    <a href="#top" className={`group inline-flex items-center gap-2.5 ${forceWhite ? "text-white" : "text-[var(--text)]"} ${className}`} aria-label="عطاویژن - صفحهٔ اصلی">
      <span className="text-[23px] font-semibold tracking-tight sm:text-[26px]">عطاویژن</span>
      <Atom className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12" aria-hidden="true" />
    </a>
  );
}

export default function Header({ dark, toggle }: { dark: boolean; toggle: () => void }) {
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 24, restDelta: 0.001 });

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-5 py-3 sm:px-8 sm:py-4">
      <div className={`relative mx-auto flex h-12 max-w-6xl items-center justify-between ${dark || open ? "text-white" : "text-[#080808]"}`}>
        <Logo forceWhite={open} />

        <nav className={`absolute left-1/2 hidden -translate-x-1/2 items-center text-[17px] md:flex ${dark ? "text-white" : "text-[#080808]"}`} aria-label="ناوبری اصلی">
          {nav.map((item, index) => (
            <span key={item.href} className="whitespace-nowrap">
              <a
                href={item.href}
                lang={item.lang}
                hrefLang={item.lang}
                className="transition-opacity duration-200 hover:opacity-60"
              >
                {item.label}
              </a>
              {index < nav.length - 1 && <span aria-hidden="true" className={`px-2 ${dark ? "text-white/55" : "text-black/55"}`}>،</span>}
            </span>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <button
            onClick={toggle}
            aria-label={dark ? "فعال‌سازی تم روشن" : "فعال‌سازی تم تیره"}
            className={`flex h-10 w-10 items-center justify-center transition-opacity hover:opacity-60 ${dark || open ? "text-white" : "text-[#080808]"}`}
          >
            {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
          <a href="#download" className={`hidden text-[17px] underline underline-offset-4 transition-opacity hover:opacity-60 md:inline-flex ${dark ? "text-white" : "text-[#080808]"}`}>
            دریافت برنامه
          </a>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "بستن منو" : "باز کردن منو"}
            aria-expanded={open}
            aria-controls="mobile-site-nav"
            className={`relative z-50 flex h-10 w-10 flex-col items-center justify-center gap-[5px] md:hidden ${dark || open ? "text-white" : "text-[#080808]"}`}
          >
            <span className={`block h-[2px] w-6 bg-current transition-all duration-300 ${open ? "translate-y-[7px] rotate-45" : ""}`} />
            <span className={`block h-[2px] w-6 bg-current transition-opacity duration-300 ${open ? "opacity-0" : "opacity-100"}`} />
            <span className={`block h-[2px] w-6 bg-current transition-all duration-300 ${open ? "-translate-y-[7px] -rotate-45" : ""}`} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-site-nav"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            aria-hidden={!open}
            className="fixed inset-0 z-40 flex flex-col justify-center bg-[#080808]/95 px-8 text-white backdrop-blur-md md:hidden"
          >
            <nav aria-label="ناوبری موبایل" className="flex flex-col items-start gap-7">
              {nav.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  lang={item.lang}
                  hrefLang={item.lang}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setOpen(false)}
                  className="text-[clamp(1.75rem,8vw,2.4rem)] font-medium text-white transition-opacity hover:opacity-60"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="#download"
                onClick={() => setOpen(false)}
                className="btn-primary mt-2 inline-flex rounded-full px-6 py-3 font-bold"
                style={{ background: "#ffffff", color: "#080808" }}
              >
                دریافت برنامه
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        style={{ scaleX, transformOrigin: "100% 50%" }}
        className={`pointer-events-none fixed inset-x-0 top-0 h-[2px] ${dark ? "bg-white/75" : "bg-black/75"}`}
      />
    </header>
  );
}
