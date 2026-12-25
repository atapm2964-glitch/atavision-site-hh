import { useDeferredValue, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import {
  Activity,
  ArrowLeft,
  BookOpen,
  BookOpenCheck,
  Download,
  HelpCircle,
  Landmark,
  Layers3,
  Rocket,
  Search,
  X,
  Ruler,
  Zap,
  Waves,
  Gauge,
  Scale,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { curriculum } from "../curriculum";
import { isEnglish, tr } from "../utils/i18n";
import { gradePath, labPath, pathFor } from "../routing";
import { normalizeSearch } from "../utils/search.mjs";

type SearchResult = {
  id: string;
  title: string;
  detail: string;
  href: string;
  terms: string;
  icon: LucideIcon;
  labTab?: string;
  chapterQuery?: string;
};
type IndexedSearchResult = SearchResult & { searchText: string };

const labResults: SearchResult[] = [
  { id: "density", title: tr("مدل چگالی", "Density model"), detail: tr("جرم، حجم و شناوری", "Mass, volume, and buoyancy"), href: labPath("density"), terms: "density rho mass volume چگالی جرم حجم شناوری", icon: Scale, labTab: "density" },
  { id: "coulomb", title: tr("نیروی کولن", "Coulomb force"), detail: tr("بار الکتریکی و فاصله", "Electric charge and distance"), href: labPath("coulomb"), terms: "coulomb electric charge force بار کولن الکتریکی نیرو", icon: Zap, labTab: "coulomb" },
  { id: "newton", title: tr("قانون دوم نیوتن", "Newton's second law"), detail: tr("رابطهٔ نیرو، جرم و شتاب", "Force, mass, and acceleration"), href: labPath("newton"), terms: "newton acceleration force mass نیوتن شتاب نیرو جرم", icon: Gauge, labTab: "newton" },
  { id: "converter", title: tr("تبدیل یکاهای فیزیک", "Physics unit converter"), detail: tr("طول، جرم، زمان، تندی و کمیت‌های دیگر", "Convert length, mass, time, speed, and more"), href: labPath("converter"), terms: "unit converter conversion length mass time speed energy pressure volume تبدیل یکا طول جرم زمان تندی انرژی فشار حجم", icon: Ruler, labTab: "converter" },
  { id: "projectile", title: tr("حرکت پرتابه", "Projectile motion"), detail: tr("برد، اوج مسیر و زمان پرواز", "Range, peak height, and flight time"), href: labPath("projectile"), terms: "projectile trajectory launch range height پرتابه مسیر پرتاب برد ارتفاع", icon: Rocket, labTab: "projectile" },
  { id: "pendulum", title: tr("آونگ و گرانش", "Pendulum and gravity"), detail: tr("دورهٔ نوسان، طول نخ و گرانش سیاره", "Oscillation period, string length, and planetary gravity"), href: labPath("pendulum"), terms: "pendulum oscillation period gravity length آونگ نوسان دوره گرانش طول", icon: Waves, labTab: "pendulum" },
  { id: "wave", title: tr("مدل موج", "Wave model"), detail: tr("دامنه، طول موج و بسامد", "Amplitude, wavelength, and frequency"), href: labPath("wave"), terms: "wave frequency wavelength amplitude موج بسامد طول دامنه", icon: Waves, labTab: "wave" },
  { id: "ohm", title: tr("قانون اهم", "Ohm's law"), detail: tr("ولتاژ، جریان و مقاومت", "Voltage, current, and resistance"), href: labPath("ohm"), terms: "ohm voltage current resistance اهم ولتاژ جریان مقاومت", icon: Zap, labTab: "ohm" },
  { id: "quiz", title: tr("آزمون کوتاه فیزیک", "Quick physics quiz"), detail: tr("چهار پرسش برای مرور", "Four questions for review"), href: pathFor("exams"), terms: "quiz questions practice آزمون پرسش تمرین", icon: HelpCircle, labTab: "quiz" },
];

const sectionResults: SearchResult[] = [
  { id: "start", title: tr("شروع سریع", "Quick start"), detail: tr("مسیر مطالعه در سه گام", "A three-step study path"), href: `${pathFor("home")}#start`, terms: "start guide how to شروع راهنما مسیر", icon: BookOpenCheck },
  { id: "progress", title: tr("برنامه و پیشرفت مطالعه", "Study plan and progress"), detail: tr("هدف روزانه و پیگیری محلی", "Daily goals and private progress tracking"), href: `${pathFor("home")}#progress`, terms: "progress study plan streak goals برنامه پیشرفت مطالعه هدف", icon: Activity },
  { id: "features", title: tr("امکانات عطاویژن", "What AtaVision includes"), detail: tr("نقشهٔ فصل‌ها، مدل‌های محلی و آزمون عمومی", "Chapter maps, local models, and a general quiz"), href: `${pathFor("home")}#features`, terms: "features account امکانات حساب", icon: Layers3 },
  { id: "chapters", title: tr("نقشهٔ فصل‌ها", "Chapter maps"), detail: tr("فصل‌ها و ریزموضوع‌های پایه‌های دهم تا دوازدهم", "Chapters and topic outlines for grades 10–12"), href: pathFor("physics"), terms: "chapters topics grade فصل مبحث پایه", icon: BookOpen },
  { id: "pages", title: tr("نقشهٔ همهٔ صفحه‌ها", "All site pages"), detail: tr("فهرست یک‌جای مسیرهای آموزشی، ابزارها و منابع", "A complete directory of learning paths, tools, and resources"), href: pathFor("pages"), terms: "pages directory sitemap site map navigation فهرست نقشه صفحات صفحه ها", icon: Layers3 },
  { id: "formulas", title: tr("کتابخانهٔ فرمول‌ها", "Formula library"), detail: tr("جست‌وجو، توضیح نمادها و نشان‌کردن رابطه‌ها", "Search, symbol notes, and saved expressions"), href: pathFor("formulas"), terms: "formulas library formula فرمول رابطه", icon: Zap },
  { id: "download", title: tr("دریافت برنامه‌ها", "Get the apps"), detail: tr("گزینه‌های دریافت اندروید و Windows", "Android and Windows download options"), href: pathFor("resources"), terms: "download android windows myket google drive دریافت دانلود اندروید ویندوز", icon: Download },
  { id: "books", title: tr("کد کتاب‌های فیزیک", "Physics textbook codes"), detail: tr("کد کتاب‌های پایه‌های دهم تا دوازدهم", "Textbook codes for grades 10–12"), href: pathFor("resources"), terms: "textbooks codes books کتاب کد کتاب درسی", icon: BookOpen },
  { id: "heritage", title: tr("ریشه‌های بصری و معماری ایرانی", "Iranian visual heritage"), detail: tr("ارجاع‌های مستند به تخت جمشید و پاسارگاد", "Documented references to Persepolis and Pasargadae"), href: pathFor("about"), terms: "heritage Persian Iran Achaemenid Persepolis Pasargadae میراث ایرانی هخامنشی تخت جمشید پاسارگاد", icon: Landmark },
  { id: "about", title: tr("دربارهٔ عطاویژن", "About AtaVision"), detail: tr("هدف آموزشی و هویت پروژه", "Educational purpose and project identity"), href: pathFor("about"), terms: "about project purpose about عطاویژن درباره", icon: BookOpen },
  { id: "contact", title: tr("اطلاعات تماس", "Contact information"), detail: tr("وضعیت راه ارتباط عمومی", "Public contact availability"), href: pathFor("contact"), terms: "contact support email ارتباط تماس ایمیل", icon: BookOpen },
];

const chapterResults: SearchResult[] = curriculum.map((chapter) => {
  const trackFa = chapter.track === "science" ? "علوم تجربی" : "ریاضی‌فیزیک";
  const trackEn = chapter.track === "science" ? "Science" : "Mathematics";
  const track = isEnglish() ? trackEn : trackFa;
  const gradeFa = chapter.grade === 10 ? "دهم" : chapter.grade === 11 ? "یازدهم" : "دوازدهم";
  const title = isEnglish() ? chapter.titleEn : chapter.titleFa;
  const allSearchTerms = [chapter.titleFa, chapter.titleEn, ...chapter.scopeFa, ...chapter.scopeEn, trackFa, trackEn, gradeFa, `پایهٔ ${chapter.grade}`, `Grade ${chapter.grade}`, chapter.grade].join(" ");
  return {
    id: `chapter-${chapter.id}`,
    title,
    detail: `${tr("پایهٔ", "Grade ")} ${chapter.grade} · ${track}`,
    href: `${gradePath(chapter.grade)}#${chapter.id}`,
    chapterQuery: title,
    terms: `${allSearchTerms} ${chapter.grade} ${track}`,
    icon: BookOpen,
  };
});

const results = [...sectionResults, ...labResults, ...chapterResults];
const singlePageTargets: Record<string, string> = {
  start: "#start",
  progress: "#progress",
  features: "#features",
  chapters: "#chapters",
  formulas: "#formulas",
  download: "#download",
  books: "#books",
  heritage: "#heritage",
  about: "#about",
  contact: "#contact",
};

export default function CommandSearch({ open, onOpenChange, singlePage = false }: { open: boolean; onOpenChange: (open: boolean) => void; singlePage?: boolean }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const normalizedQuery = normalizeSearch(deferredQuery);
  const pageResults = useMemo(() => singlePage
    ? results.map((item) => ({
      ...item,
      href: item.chapterQuery ? "#chapters" : item.labTab ? "#lab" : singlePageTargets[item.id] ?? item.href,
    }))
    : results, [singlePage]);
  const searchIndex = useMemo<IndexedSearchResult[]>(() => open
    ? pageResults.map((item) => ({
      ...item,
      searchText: normalizeSearch(`${item.title} ${item.detail} ${item.terms}`),
    }))
    : [], [open, pageResults]);
  const filtered = useMemo(() => {
    if (!normalizedQuery) return searchIndex.slice(0, 8);
    return searchIndex.filter((item) => item.searchText.includes(normalizedQuery)).slice(0, 10);
  }, [normalizedQuery, searchIndex]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(true);
      }
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, [onOpenChange]);

  const onInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && filtered.length) {
      event.preventDefault();
      document.getElementById("site-search-result-0")?.focus();
    }
  };

  const onResultsKeyDown = (event: ReactKeyboardEvent<HTMLUListElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>("a[href]"));
    const activeIndex = links.indexOf(document.activeElement as HTMLAnchorElement);
    const nextIndex = event.key === "ArrowDown"
      ? (activeIndex + 1) % links.length
      : (activeIndex <= 0 ? links.length - 1 : activeIndex - 1);
    if (links.length) {
      event.preventDefault();
      links[nextIndex]?.focus();
    }
  };

  const selectResult = (item: SearchResult) => {
    if (item.chapterQuery) window.dispatchEvent(new CustomEvent("atavision:search-chapter", { detail: item.chapterQuery }));
    if (item.labTab) window.dispatchEvent(new CustomEvent("atavision:open-lab", { detail: item.labTab }));
    onOpenChange(false);
    setQuery("");
  };

  return (
    <dialog
      ref={dialogRef}
      className="site-search-dialog"
      aria-labelledby="site-search-title"
      aria-describedby="site-search-hint"
      onClose={() => onOpenChange(false)}
      onClick={(event) => { if (event.target === dialogRef.current) onOpenChange(false); }}
    >
      <div className="site-search-panel">
        <div className="site-search-heading">
          <div>
            <p className="site-search-kicker">{tr("جست‌وجوی هوشمند", "QUICK FIND")}</p>
            <h2 id="site-search-title">{tr("کجا می‌خواهی بروی؟", "Where would you like to go?")}</h2>
          </div>
          <button type="button" className="site-search-close" aria-label={tr("بستن جست‌وجو", "Close search")} onClick={() => onOpenChange(false)}>
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
        <label className="site-search-field">
          <Search aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span className="sr-only">{tr("جست‌وجو در فصل‌ها، آزمایشگاه و بخش‌های سایت", "Search chapters, lab models, and site sections")}</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder={tr("مثلاً چگالی، موج، کتاب یا دریافت…", "Try density, waves, textbooks, or downloads…")}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />
          <kbd dir="ltr">ESC</kbd>
        </label>
        <div id="site-search-hint" className="site-search-meta">
          <span>{tr("جست‌وجو فقط در همین صفحه انجام می‌شود.", "Search stays on this page; nothing is sent anywhere.")}</span>
          <span dir="ltr">{isEnglish() ? "⌘ K / Ctrl K" : "Ctrl + K"}</span>
        </div>
        <div className="site-search-results-heading" role="status" aria-live="polite" aria-atomic="true">
          <span>{normalizedQuery ? tr("نتایج", "RESULTS") : tr("شروع از اینجا", "START HERE")}</span>
          {filtered.length > 0 && <span>{filtered.length}</span>}
        </div>
        {filtered.length ? (
          <ul className="site-search-results" onKeyDown={onResultsKeyDown}>
            {filtered.map((item, index) => {
              const Icon = item.icon;
              return (
                <li key={item.id}>
                  <a id={`site-search-result-${index}`} href={item.href} onClick={() => selectResult(item)}>
                    <span className="site-search-result-icon"><Icon aria-hidden="true" className="h-4 w-4" /></span>
                    <span className="site-search-result-copy">
                      <b>{item.title}</b>
                      <small>{item.detail}</small>
                    </span>
                    <ArrowLeft aria-hidden="true" className={isEnglish() ? "site-search-result-arrow is-english" : "site-search-result-arrow"} />
                  </a>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="site-search-empty" role="status">
            <Search aria-hidden="true" className="h-6 w-6" />
            <b>{tr("نتیجه‌ای پیدا نشد", "No results found")}</b>
            <span>{tr("نام مبحث یا عبارت کوتاه‌تری را امتحان کن.", "Try another topic or a shorter search.")}</span>
          </div>
        )}
        <div className="site-search-footer">
          <span>{tr("برای جابه‌جایی از کلیدهای جهت‌نما استفاده کن", "Use arrow keys to move through results")}</span>
          <span className="site-search-key" dir="ltr">↵ {tr("بازکردن", "open")}</span>
        </div>
      </div>
    </dialog>
  );
}
