import { AnimatePresence, m as mComponent, useScroll, useSpring } from "motion/react";
import { ChevronDown, Menu, Monitor, Moon, Search, Sun, X } from "lucide-react";
import { HeritageMark } from "./Heritage";
import { useEffect, useRef, useState } from "react";
import { cn } from "../utils/cn";
import { isEnglish, tr } from "../utils/i18n";
import { pageKeyForPath, pathFor } from "../routing";
import CommandSearch from "./CommandSearch";

const directNav = [
  { key: "home" as const, label: tr("خانه", "Home") },
  { key: "laboratory" as const, label: tr("آزمایشگاه", "Laboratory") },
  { key: "exams" as const, label: tr("آزمون‌ها", "Exams") },
  { key: "resources" as const, label: tr("منابع", "Resources") },
];
const gradeLinks = [10, 11, 12] as const;
const moreLinks = [
  { key: "formulas" as const, label: tr("کتابخانهٔ فرمول‌ها", "Formula library") },
  { key: "about" as const, label: tr("درباره", "About") },
  { key: "contact" as const, label: tr("ارتباط", "Contact") },
];

export function Logo({ className }: { className?: string }) {
  return <a href={pathFor("home")} className={cn("group flex min-w-0 items-center gap-1.5 sm:gap-2.5", className)} aria-label={tr("عطاویژن - صفحهٔ اصلی", "AtaVision home")}>
    <span className="site-logo-mark relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 shadow-lg shadow-brand-500/40 transition-transform duration-500 group-hover:rotate-[20deg] sm:h-10 sm:w-10"><HeritageMark animated className="h-6 w-6 text-white sm:h-7 sm:w-7" /></span>
    <span className="text-base font-black tracking-tight sm:text-xl">{isEnglish() ? <>Ata<span className="gradient-text">Vision</span></> : <>عطا<span className="gradient-text">ویژن</span></>}</span>
  </a>;
}

function DesktopDropdown({ label, children, active = false }: { label: string; children: React.ReactNode; active?: boolean }) {
  return <details className={cn("site-nav-dropdown", active && "is-active")}>
    <summary>{label}<ChevronDown aria-hidden="true" className="h-3.5 w-3.5" /></summary>
    <div className="site-nav-popover">{children}</div>
  </details>;
}

export default function Header({ themeMode, toggle }: { themeMode: "system" | "light" | "dark"; toggle: () => void }) {
  const themeAction = themeMode === "system"
    ? tr("تم فعلی: سیستم. برای تغییر به روشن فعال کن", "Current theme: System. Activate to switch to Light")
    : themeMode === "light"
      ? tr("تم فعلی: روشن. برای تغییر به تیره فعال کن", "Current theme: Light. Activate to switch to Dark")
      : tr("تم فعلی: تیره. برای بازگشت به سیستم فعال کن", "Current theme: Dark. Activate to switch to System");
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 24, restDelta: 0.001 });
  const english = isEnglish();
  const current = pageKeyForPath();
  const languageHref = pathFor(current ?? "home", !english);
  const isGrade = current === "physics" || current === "grade-10" || current === "grade-11" || current === "grade-12";
  const isMore = current === "formulas" || current === "about" || current === "contact";

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePointer = (event: PointerEvent) => { if (event.target instanceof Node && !headerRef.current?.contains(event.target)) setOpen(false); };
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); document.getElementById("mobile-menu-toggle")?.focus(); } };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    window.addEventListener("keydown", closeOnEscape);
    return () => { document.removeEventListener("pointerdown", closeOnOutsidePointer); window.removeEventListener("keydown", closeOnEscape); };
  }, [open]);

  return <header ref={headerRef} className="fixed inset-x-0 top-0 z-50 px-2 pt-2 sm:px-3 sm:pt-3">
    <div className={cn("philosophy-header-panel mx-auto max-w-6xl rounded-2xl border transition-all duration-500 backdrop-blur-2xl", scrolled || open ? "shadow-2xl shadow-black/20" : "")}>
      <div className="flex min-h-14 items-center justify-between gap-2 px-2 sm:gap-3 sm:px-3 md:px-4">
        <Logo />
        <nav className="site-desktop-nav" aria-label={tr("ناوبری اصلی", "Main navigation")}>
          {directNav.map((item) => <a key={item.key} href={pathFor(item.key)} aria-current={current === item.key ? "page" : undefined} className={cn("site-nav-link", current === item.key && "is-current")}>{item.label}</a>)}
          <DesktopDropdown label={tr("فیزیک", "Physics")} active={isGrade}>
            <a href={pathFor("physics")} aria-current={current === "physics" ? "page" : undefined}>{tr("نمای کلی پایه‌ها", "All grade paths")}</a>
            {gradeLinks.map((grade) => <a key={grade} href={pathFor(`grade-${grade}` as "grade-10" | "grade-11" | "grade-12")} aria-current={current === `grade-${grade}` ? "page" : undefined}>{tr(`پایهٔ ${grade}`, `Grade ${grade}`)}</a>)}
          </DesktopDropdown>
          <DesktopDropdown label={tr("بیشتر", "Explore")} active={isMore}>
            {moreLinks.map((item) => <a key={item.key} href={pathFor(item.key)} aria-current={current === item.key ? "page" : undefined}>{item.label}</a>)}
          </DesktopDropdown>
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button type="button" onClick={() => setSearchOpen(true)} aria-label={tr("جست‌وجو در سایت", "Search this site")} title={tr("جست‌وجو · Ctrl+K", "Search · Ctrl+K")} className="card hidden h-10 w-10 items-center justify-center rounded-xl transition hover:text-brand-600 lg:inline-flex dark:hover:text-accent-300"><Search aria-hidden="true" className="h-[18px] w-[18px]" /></button>
          <a href={languageHref} lang={english ? "fa" : "en"} dir="ltr" className="muted rounded-lg px-1.5 py-2 text-[11px] font-bold hover:text-brand-500 sm:px-2 sm:text-xs">{english ? "فارسی" : "English"}</a>
          <button type="button" onClick={toggle} aria-label={themeAction} title={themeAction} className="card flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition hover:scale-105">
            <AnimatePresence mode="wait" initial={false}><mComponent.span key={themeMode} initial={{ rotate: -90, opacity: 0, scale: 0.5 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} exit={{ rotate: 90, opacity: 0, scale: 0.5 }} transition={{ duration: 0.2 }}>{themeMode === "system" ? <Monitor className="h-[18px] w-[18px]" /> : themeMode === "dark" ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}</mComponent.span></AnimatePresence>
          </button>
          <button id="mobile-menu-toggle" type="button" onClick={() => setOpen((value) => !value)} aria-label={open ? tr("بستن منو", "Close menu") : tr("بازکردن منو", "Open menu")} aria-controls="mobile-navigation" aria-expanded={open} className="card flex h-10 w-10 shrink-0 items-center justify-center rounded-xl lg:hidden">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>
      <div id="mobile-navigation" className={cn("mobile-navigation lg:hidden", open && "is-open")} aria-hidden={!open} inert={!open}>
        <nav aria-label={tr("ناوبری همراه", "Mobile navigation")} className="flex flex-col gap-1 px-3 pb-4">
          <button type="button" onClick={() => { setOpen(false); setSearchOpen(true); }} className="card flex min-h-12 items-center gap-3 rounded-xl px-4 py-3 text-start font-semibold"><Search aria-hidden="true" className="h-4 w-4"/><span className="flex-1">{tr("جست‌وجو در سایت", "Search the site")}</span><kbd className="muted rounded-md border px-1.5 py-0.5 text-[10px] font-mono hairline" dir="ltr">Ctrl K</kbd></button>
          {directNav.map((item) => <a key={item.key} href={pathFor(item.key)} aria-current={current === item.key ? "page" : undefined} onClick={() => setOpen(false)} className={cn("mobile-nav-link", current === item.key && "is-current")}>{item.label}</a>)}
          <details className={cn("mobile-nav-group", isGrade && "is-active")}><summary>{tr("فیزیک", "Physics")}<ChevronDown aria-hidden="true" className="h-4 w-4"/></summary><div><a href={pathFor("physics")} aria-current={current === "physics" ? "page" : undefined} onClick={() => setOpen(false)}>{tr("نمای کلی پایه‌ها", "All grade paths")}</a>{gradeLinks.map((grade) => <a key={grade} href={pathFor(`grade-${grade}` as "grade-10" | "grade-11" | "grade-12")} aria-current={current === `grade-${grade}` ? "page" : undefined} onClick={() => setOpen(false)}>{tr(`پایهٔ ${grade}`, `Grade ${grade}`)}</a>)}</div></details>
          <details className="mobile-nav-group" open={isMore}><summary>{tr("بیشتر", "Explore")}<ChevronDown aria-hidden="true" className="h-4 w-4"/></summary><div>{moreLinks.map((item) => <a key={item.key} href={pathFor(item.key)} aria-current={current === item.key ? "page" : undefined} onClick={() => setOpen(false)}>{item.label}</a>)}</div></details>
        </nav>
      </div>
    </div>
    <mComponent.div style={{ scaleX, transformOrigin: english ? "0% 50%" : "100% 50%" }} className={cn("pointer-events-none fixed inset-x-0 top-0 h-[3px] from-brand-500 via-accent-400 to-accent-glow", english ? "bg-gradient-to-r" : "bg-gradient-to-l")} />
    <CommandSearch open={searchOpen} onOpenChange={setSearchOpen} />
  </header>;
}
