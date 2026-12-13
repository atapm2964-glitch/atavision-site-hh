import { AnimatePresence, m as mComponent } from "motion/react";
import { Menu, Monitor, Moon, Search, Sun, Type, X } from "lucide-react";
import { HeritageMark } from "./Heritage";
import { useEffect, useRef, useState } from "react";
import { cn } from "../utils/cn";
import { isEnglish, tr } from "../utils/i18n";
import CommandSearch from "./CommandSearch";
import { getMediaQueryList, subscribeMediaQuery } from "../utils/media";
import { parseReadingSize, READING_SIZE_STORAGE_KEY, type ReadingSize } from "../utils/reading-preferences.mjs";

const nav = [
  { href: "#lab", label: tr("آزمایشگاه", "Lab") },
  { href: "#formulas", label: tr("فرمول‌ها", "Formulas") },
  { href: "#chapters", label: tr("فصل‌ها", "Chapters") },
  { href: "#download", label: tr("دریافت", "Download") },
  { href: "#books", label: tr("کتاب‌ها", "Textbooks") },
  { href: "#heritage", label: tr("میراث بصری", "Heritage") },
  { href: "#about", label: tr("درباره", "About") },
  { href: "#contact", label: tr("ارتباط", "Contact") },
  { href: "#faq", label: tr("پرسش‌ها", "FAQ") },
];

export function Logo({ className }: { className?: string }) {
  return (
    <a href="#top" className={cn("group flex min-w-0 items-center gap-1.5 sm:gap-2.5", className)} aria-label={tr("عطاویژن - صفحهٔ اصلی", "AtaVision home")}>
      <span className="site-logo-mark relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 shadow-lg shadow-brand-500/40 transition-transform duration-500 group-hover:rotate-[20deg] sm:h-10 sm:w-10">
        <HeritageMark animated className="h-6 w-6 text-white sm:h-7 sm:w-7" />
      </span>
      <span className="text-base font-black tracking-tight sm:text-xl">
        {isEnglish() ? <>Ata<span className="gradient-text">Vision</span></> : <>عطا<span className="gradient-text">ویژن</span></>}
      </span>
    </a>
  );
}

export default function Header({ themeMode, toggle }: { themeMode: "system" | "light" | "dark"; toggle: () => void }) {
  const themeAction = themeMode === "system"
    ? tr("تم فعلی: سیستم. برای تغییر به روشن فعال کن", "Current theme: System. Activate to switch to Light")
    : themeMode === "light"
      ? tr("تم فعلی: روشن. برای تغییر به تیره فعال کن", "Current theme: Light. Activate to switch to Dark")
      : tr("تم فعلی: تیره. برای بازگشت به سیستم فعال کن", "Current theme: Dark. Activate to switch to System");
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [readingSize, setReadingSize] = useState<ReadingSize>(() => {
    try { return parseReadingSize(window.localStorage.getItem(READING_SIZE_STORAGE_KEY)); }
    catch { return "normal"; }
  });
  const [readingMenuOpen, setReadingMenuOpen] = useState(false);
  const readingMenuRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const languageHref = `${isEnglish() ? "/" : "/en/"}${window.location.hash}`;
  const headerRef = useRef<HTMLElement>(null);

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
    document.documentElement.dataset.readingSize = readingSize;
    try { window.localStorage.setItem(READING_SIZE_STORAGE_KEY, readingSize); }
    catch { /* The current tab still honors the selected reading size. */ }
  }, [readingSize]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === READING_SIZE_STORAGE_KEY || event.key === null) {
        setReadingSize(parseReadingSize(event.key === null ? null : event.newValue));
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!readingMenuOpen) return;
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !readingMenuRef.current?.contains(event.target)) setReadingMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setReadingMenuOpen(false);
        readingMenuRef.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [readingMenuOpen]);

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
    const desktop = getMediaQueryList("(min-width: 1024px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    return subscribeMediaQuery(desktop, closeOnDesktop);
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
    <header ref={headerRef} className="site-header-shell fixed inset-x-0 top-0 z-50 px-2 pt-2 sm:px-3 sm:pt-3">
      <div
        className={cn(
          "philosophy-header-panel mx-auto max-w-6xl rounded-2xl border transition-all duration-500 backdrop-blur-2xl",
          scrolled || open ? "shadow-2xl shadow-black/20" : ""
        )}
      >
        <div className="legacy-header-row relative flex h-14 items-center justify-between gap-1 px-2 sm:gap-2 sm:px-3 md:px-4">
          <button
            id="mobile-menu-toggle"
            type="button"
            onClick={() => setOpen((current) => !current)}
            aria-label={open ? tr("بستن منو", "Close menu") : tr("بازکردن منو", "Open menu")}
            aria-controls="mobile-navigation"
            aria-expanded={open}
            className="card flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Logo className="legacy-header-logo" />
          <nav className="legacy-desktop-nav hidden items-center gap-1 lg:flex" aria-label={tr("ناوبری اصلی", "Main navigation")}>
            {nav.map((n) => (
              <a
                key={n.href}
                href={n.href}
                aria-current={activeSection === n.href ? "location" : undefined}
                onClick={() => setActiveSection(n.href)}
                className={cn("glass-nav-link muted relative isolate rounded-lg px-3.5 py-2 text-sm font-semibold transition hover:text-brand-500", activeSection === n.href && "text-brand-600 dark:text-brand-300")}
              >
                {activeSection === n.href && <span className="glass-nav-indicator selection-lens-enter" aria-hidden="true" />}
                {n.href === "#heritage" && <HeritageMark className="heritage-nav-mark relative z-[1]" />}
                <span className="relative z-[1]">{n.label}</span>
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={tr("جست‌وجو در سایت", "Search this site")}
            title={tr("جست‌وجو · Ctrl+K", "Search · Ctrl+K")}
            className="card hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl transition hover:-translate-y-0.5 hover:text-brand-600 lg:inline-flex dark:hover:text-accent-300"
          >
            <Search aria-hidden="true" className="h-[18px] w-[18px]" />
          </button>
          <div className="flex items-center gap-2">
            <a href={languageHref} lang={isEnglish() ? "fa" : "en"} dir="ltr" className="muted rounded-lg px-1.5 py-2 text-[11px] font-bold hover:text-brand-500 sm:px-2 sm:text-xs">
              {isEnglish() ? "فارسی" : "English"}
            </a>
            <div ref={readingMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setReadingMenuOpen((current) => !current)}
                aria-label={tr("تنظیم اندازهٔ نوشته", "Adjust text size")}
                aria-expanded={readingMenuOpen}
                aria-controls="reading-size-options"
                title={tr("اندازهٔ نوشته", "Text size")}
                className="reading-size-trigger card flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition hover:scale-105 sm:h-10 sm:w-10"
              >
                <Type aria-hidden="true" className="h-[18px] w-[18px]" />
              </button>
              <div id="reading-size-options" hidden={!readingMenuOpen} className="absolute end-0 top-full z-[70] mt-3 w-64 max-w-[calc(100vw-2rem)] rounded-2xl border p-4 shadow-2xl card hairline" role="group" aria-label={tr("اندازهٔ نوشتهٔ سراسر سایت", "Site-wide text size")}>
                  <p className="mb-3 text-sm font-black">{tr("اندازهٔ نوشته", "Text size")}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      ["normal", tr("معمولی", "Default"), "A"],
                      ["large", tr("بزرگ", "Large"), "A+"],
                      ["larger", tr("بزرگ‌تر", "Larger"), "A++"],
                    ] as const).map(([value, label, sample]) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={readingSize === value}
                        onClick={() => { setReadingSize(value); setReadingMenuOpen(false); }}
                        className={cn("flex min-h-12 flex-col items-center justify-center rounded-xl border px-2 py-1 text-xs font-bold transition hover:border-brand-400", readingSize === value ? "border-brand-500 bg-brand-500/10 text-brand-600 dark:text-accent-300" : "hairline muted")}
                      >
                        <span className="font-black" dir="ltr">{sample}</span>
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                  <p className="muted mt-3 text-xs leading-5">{tr("این تنظیم روی متن تمام بخش‌های سایت اثر می‌گذارد.", "This changes text size across the whole site.")}</p>
                </div>
            </div>
            <button
              type="button"
              onClick={toggle}
              aria-label={themeAction}
              title={themeAction}
              className="card flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition hover:scale-105 sm:h-10 sm:w-10"
            >
              <AnimatePresence mode="wait" initial={false}>
                <mComponent.span
                  key={themeMode}
                  initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
                  transition={{ duration: 0.2 }}
                >
                  {themeMode === "system" ? <Monitor className="h-[18px] w-[18px]" /> : themeMode === "dark" ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
                </mComponent.span>
              </AnimatePresence>
            </button>
            <a href="#download" className="legacy-header-download btn-primary hidden rounded-xl px-5 py-2.5 text-sm font-bold lg:inline-flex">
              {tr("دریافت برنامه", "Get the app")}
            </a>
          </div>
        </div>
        <mComponent.div
          id="mobile-navigation"
          role="navigation"
          aria-label={tr("ناوبری همراه", "Mobile navigation")}
          aria-hidden={!open}
          inert={!open}
          initial={false}
          animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden lg:hidden"
        >
          <div className="flex flex-col gap-1 px-3 pb-4">
            <button
              type="button"
              onClick={() => { setOpen(false); setSearchOpen(true); }}
              className="card flex items-center gap-3 rounded-xl px-4 py-3 text-start font-semibold"
            >
              <Search aria-hidden="true" className="h-4 w-4" />
              <span className="flex-1">{tr("جست‌وجو در سایت", "Search the site")}</span>
              <kbd className="muted rounded-md border px-1.5 py-0.5 text-[10px] font-mono hairline" dir="ltr">Ctrl K</kbd>
            </button>
            {nav.map((n) => (
              <a
                key={n.href}
                href={n.href}
                aria-current={activeSection === n.href ? "location" : undefined}
                onClick={() => { setActiveSection(n.href); setOpen(false); }}
                className={cn("flex items-center gap-2 rounded-xl px-4 py-3 font-semibold transition hover:bg-brand-500/10", activeSection === n.href && "bg-brand-500/10 text-brand-600 dark:text-brand-300")}
              >
                {n.href === "#heritage" && <HeritageMark className="heritage-nav-mark" />}
                <span>{n.label}</span>
              </a>
            ))}
            <a href="#download" onClick={() => setOpen(false)} className="btn-primary mt-2 rounded-xl px-5 py-3 text-center font-bold">
              {tr("دریافت برنامه", "Get the app")}
            </a>
          </div>
        </mComponent.div>
      </div>
      <CommandSearch open={searchOpen} onOpenChange={setSearchOpen} singlePage />
    </header>
  );
}
