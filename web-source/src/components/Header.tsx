import { ChevronDown, Menu, Search, Type, X } from "lucide-react";
import { HeritageMark } from "./Heritage";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { cn } from "../utils/cn";
import { useScrollThreshold } from "../utils/use-scroll-threshold";
import { isEnglish, tr } from "../utils/i18n";
import { pageKeyForPath, pathFor } from "../routing";
const CommandSearch = lazy(() => import("./CommandSearch"));
import ThemeSwitch from "./ThemeSwitch";
import { parseReadingSize, READING_SIZE_STORAGE_KEY, type ReadingSize } from "../utils/reading-preferences.mjs";

const directNav = [
  { key: "home" as const, label: tr("خانه", "Home") },
  { key: "laboratory" as const, label: tr("آزمایشگاه", "Laboratory") },
  { key: "exams" as const, label: tr("آزمون‌ها", "Exams") },
  { key: "resources" as const, label: tr("منابع", "Resources") },
];
const gradeLinks = [10, 11, 12] as const;
const moreLinks = [
  { key: "formulas" as const, label: tr("کتابخانهٔ فرمول‌ها", "Formula library") },
  { key: "pages" as const, label: tr("نقشهٔ همهٔ صفحه‌ها", "All pages") },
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

function ReadingSizeChoices({ readingSize, onChange }: { readingSize: ReadingSize; onChange: (value: ReadingSize) => void }) {
  const choices = [
    ["normal", tr("معمولی", "Default"), "A"],
    ["large", tr("بزرگ", "Large"), "A+"],
    ["larger", tr("بزرگ‌تر", "Larger"), "A++"],
  ] as const;
  return <div className="grid grid-cols-3 gap-2">
    {choices.map(([value, label, sample]) => <button key={value} type="button" aria-pressed={readingSize === value} onClick={() => onChange(value)} className={cn("flex min-h-12 flex-col items-center justify-center rounded-xl border px-2 py-1 text-xs font-bold transition hover:border-brand-400", readingSize === value ? "border-brand-500 bg-brand-500/10 text-brand-600 dark:text-accent-300" : "hairline muted")}><span className="font-black" dir="ltr">{sample}</span><span>{label}</span></button>)}
  </div>;
}

export default function Header({ dark, onToggleAppearance }: {
  dark: boolean;
  onToggleAppearance: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchLoaded, setSearchLoaded] = useState(false);
  const [readingSize, setReadingSize] = useState<ReadingSize>(() => {
    try { return parseReadingSize(window.localStorage.getItem(READING_SIZE_STORAGE_KEY)); }
    catch { return "normal"; }
  });
  const [readingMenuOpen, setReadingMenuOpen] = useState(false);
  const readingMenuRef = useRef<HTMLDivElement>(null);
  const scrolled = useScrollThreshold(12);
  const headerRef = useRef<HTMLElement>(null);
  const english = isEnglish();
  const openSearch = () => {
    setSearchLoaded(true);
    setSearchOpen(true);
  };
  const current = pageKeyForPath();
  const languageHref = `${pathFor(current ?? "home", !english)}${window.location.search}${window.location.hash}`;
  const downloadHref = `${pathFor("home")}#download`;
  const isGrade = current === "physics" || current === "grade-10" || current === "grade-11" || current === "grade-12";
  const isMore = current === "formulas" || current === "pages" || current === "about" || current === "contact";

  useEffect(() => {
    const onSearchShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchLoaded(true);
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onSearchShortcut);
    return () => window.removeEventListener("keydown", onSearchShortcut);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.readingSize = readingSize;
    try { window.localStorage.setItem(READING_SIZE_STORAGE_KEY, readingSize); }
    catch { /* The current page still uses the selected size. */ }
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
    if (!open) return;
    const closeOnOutsidePointer = (event: PointerEvent) => { if (event.target instanceof Node && !headerRef.current?.contains(event.target)) setOpen(false); };
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); document.getElementById("mobile-menu-toggle")?.focus(); } };
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    window.addEventListener("keydown", closeOnEscape);
    return () => { document.removeEventListener("pointerdown", closeOnOutsidePointer); window.removeEventListener("keydown", closeOnEscape); };
  }, [open]);

  return <header ref={headerRef} className="site-header-shell fixed inset-x-0 top-0 z-50 px-2 pt-2 sm:px-3 sm:pt-3">
    <div className={cn("philosophy-header-panel mx-auto max-w-6xl rounded-2xl border transition-all duration-500 backdrop-blur-2xl", scrolled || open ? "shadow-2xl shadow-black/20" : "")}>
      <div className="flex min-h-14 items-center justify-between gap-2 px-2 sm:gap-3 sm:px-3 md:px-4">
        <Logo />
        <nav className="site-desktop-nav" aria-label={tr("ناوبری اصلی", "Main navigation")}>
          {directNav.map((item) => <a key={item.key} href={pathFor(item.key)} aria-current={current === item.key ? "page" : undefined} className={cn("site-nav-link", current === item.key && "is-current")}>{item.label}</a>)}
          <a href={downloadHref} className="site-nav-link" aria-label={tr("رفتن به بخش دریافت برنامه‌ها", "Go to app downloads")}>{tr("دریافت برنامه", "Download apps")}</a>
          <DesktopDropdown label={tr("فیزیک", "Physics")} active={isGrade}>
            <a href={pathFor("physics")} aria-current={current === "physics" ? "page" : undefined}>{tr("نمای کلی پایه‌ها", "All grade paths")}</a>
            {gradeLinks.map((grade) => <a key={grade} href={pathFor(`grade-${grade}` as "grade-10" | "grade-11" | "grade-12")} aria-current={current === `grade-${grade}` ? "page" : undefined}>{tr(`پایهٔ ${grade}`, `Grade ${grade}`)}</a>)}
          </DesktopDropdown>
          <DesktopDropdown label={tr("بیشتر", "Explore")} active={isMore}>
            {moreLinks.map((item) => <a key={item.key} href={pathFor(item.key)} aria-current={current === item.key ? "page" : undefined}>{item.label}</a>)}
          </DesktopDropdown>
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button type="button" onClick={openSearch} aria-label={tr("جست‌وجو در سایت", "Search this site")} title={tr("جست‌وجو · Ctrl+K", "Search · Ctrl+K")} className="card hidden h-10 w-10 items-center justify-center rounded-xl transition hover:text-brand-600 lg:inline-flex dark:hover:text-accent-300"><Search aria-hidden="true" className="h-[18px] w-[18px]" /></button>
          <a href={languageHref} lang={english ? "fa" : "en"} dir="ltr" className="muted rounded-lg px-1.5 py-2 text-[11px] font-bold hover:text-brand-500 sm:px-2 sm:text-xs">{english ? "فارسی" : "English"}</a>
          <div ref={readingMenuRef} className="relative hidden sm:block">
            <button type="button" onClick={() => setReadingMenuOpen((value) => !value)} aria-label={tr("تنظیم اندازهٔ نوشته", "Adjust text size")} aria-expanded={readingMenuOpen} aria-controls="reading-size-options" title={tr("اندازهٔ نوشته", "Text size")} className="reading-size-trigger card flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition hover:scale-105 sm:h-10 sm:w-10"><Type aria-hidden="true" className="h-[18px] w-[18px]" /></button>
            <div id="reading-size-options" hidden={!readingMenuOpen} className="absolute end-0 top-full z-[70] mt-3 w-64 max-w-[calc(100vw-2rem)] rounded-2xl border p-4 shadow-2xl card hairline" role="group" aria-label={tr("اندازهٔ نوشتهٔ سراسر سایت", "Site-wide text size")}>
              <p className="mb-3 text-sm font-black">{tr("اندازهٔ نوشته", "Text size")}</p>
              <ReadingSizeChoices readingSize={readingSize} onChange={(value) => { setReadingSize(value); setReadingMenuOpen(false); }} />
              <p className="muted mt-3 text-xs leading-5">{tr("این تنظیم روی متن تمام بخش‌های سایت اثر می‌گذارد.", "This changes text size across the whole site.")}</p>
            </div>
          </div>
          <ThemeSwitch dark={dark} onToggleAppearance={onToggleAppearance} />
          <button id="mobile-menu-toggle" type="button" onClick={() => setOpen((value) => !value)} aria-label={open ? tr("بستن منو", "Close menu") : tr("بازکردن منو", "Open menu")} aria-controls="mobile-navigation" aria-expanded={open} className="card flex h-10 w-10 shrink-0 items-center justify-center rounded-xl lg:hidden">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>
      <div id="mobile-navigation" className={cn("mobile-navigation lg:hidden", open && "is-open")} aria-hidden={!open} inert={!open}>
        <nav aria-label={tr("ناوبری همراه", "Mobile navigation")} className="flex flex-col gap-1 px-3 pb-4">
          <button type="button" onClick={() => { setOpen(false); openSearch(); }} className="card flex min-h-12 items-center gap-3 rounded-xl px-4 py-3 text-start font-semibold"><Search aria-hidden="true" className="h-4 w-4"/><span className="flex-1">{tr("جست‌وجو در سایت", "Search the site")}</span><kbd className="muted rounded-md border px-1.5 py-0.5 text-[10px] font-mono hairline" dir="ltr">Ctrl K</kbd></button>
          <section className="mobile-reading-settings sm:hidden rounded-xl border p-3 hairline" aria-label={tr("اندازهٔ نوشتهٔ سراسر سایت", "Site-wide text size")}>
            <p className="mb-2 text-sm font-black">{tr("اندازهٔ نوشته", "Text size")}</p>
            <ReadingSizeChoices readingSize={readingSize} onChange={setReadingSize} />
          </section>
          {directNav.map((item) => <a key={item.key} href={pathFor(item.key)} aria-current={current === item.key ? "page" : undefined} onClick={() => setOpen(false)} className={cn("mobile-nav-link", current === item.key && "is-current")}>{item.label}</a>)}
          <a href={downloadHref} onClick={() => setOpen(false)} className="mobile-nav-link" aria-label={tr("رفتن به بخش دریافت برنامه‌ها", "Go to app downloads")}>{tr("دریافت برنامه", "Download apps")}</a>
          <details className={cn("mobile-nav-group", isGrade && "is-active")}><summary>{tr("فیزیک", "Physics")}<ChevronDown aria-hidden="true" className="h-4 w-4"/></summary><div><a href={pathFor("physics")} aria-current={current === "physics" ? "page" : undefined} onClick={() => setOpen(false)}>{tr("نمای کلی پایه‌ها", "All grade paths")}</a>{gradeLinks.map((grade) => <a key={grade} href={pathFor(`grade-${grade}` as "grade-10" | "grade-11" | "grade-12")} aria-current={current === `grade-${grade}` ? "page" : undefined} onClick={() => setOpen(false)}>{tr(`پایهٔ ${grade}`, `Grade ${grade}`)}</a>)}</div></details>
          <details className="mobile-nav-group" open={isMore}><summary>{tr("بیشتر", "Explore")}<ChevronDown aria-hidden="true" className="h-4 w-4"/></summary><div>{moreLinks.map((item) => <a key={item.key} href={pathFor(item.key)} aria-current={current === item.key ? "page" : undefined} onClick={() => setOpen(false)}>{item.label}</a>)}</div></details>
        </nav>
      </div>
    </div>
    {searchLoaded && <Suspense fallback={null}><CommandSearch open={searchOpen} onOpenChange={setSearchOpen} /></Suspense>}
  </header>;
}
