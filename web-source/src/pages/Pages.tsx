import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Bookmark, BookmarkCheck, Check, CircleHelp, Clock3, Copy, FlaskConical, GraduationCap, Landmark, Mail, MessageCircle, MessageSquareText, MessagesSquare, Search, Send, Share2, ShieldCheck, Sigma, Sparkles, Trash2, X } from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useState, type ComponentType, type ReactNode } from "react";
import { DeferredMount } from "../components/ui";
import ErrorTelevision from "../components/ErrorTelevision";
type PlatformComponentModule = { default: ComponentType; QuickQuiz?: ComponentType };
const platformComponentLoaders = import.meta.glob<PlatformComponentModule>("../components/{Hero,PhysicsStudioCard,Features,StudyPath,LearningDashboard,Lab,FormulaLibrary,Download,Books,HeritageExperience}.tsx");
function loadPlatformComponent(name: string) {
  const load = platformComponentLoaders[`../components/${name}.tsx`];
  if (!load) return Promise.reject(new Error(`Unknown platform component: ${name}`));
  return load();
}
const Hero = lazy(() => loadPlatformComponent("Hero"));
const PhysicsStudioCard = lazy(() => loadPlatformComponent("PhysicsStudioCard"));
const Features = lazy(() => loadPlatformComponent("Features"));
const StudyPath = lazy(() => loadPlatformComponent("StudyPath"));
const LearningDashboard = lazy(() => loadPlatformComponent("LearningDashboard"));
const Lab = lazy(() => loadPlatformComponent("Lab"));
const QuickQuiz = lazy(() => loadPlatformComponent("Lab").then((module) => {
  if (!module.QuickQuiz) throw new Error("The platform lab chunk does not export QuickQuiz");
  return { default: module.QuickQuiz };
}));
const FormulaLibrary = lazy(() => loadPlatformComponent("FormulaLibrary"));
const DownloadSection = lazy(() => loadPlatformComponent("Download"));
const Books = lazy(() => loadPlatformComponent("Books"));
const HeritageExperience = lazy(() => loadPlatformComponent("HeritageExperience"));
import { HeritageMark } from "../components/Heritage";
import { SectionHeading } from "../components/ui";
import { CONTACT_EMAIL } from "../data";
import { curriculum, type CurriculumChapter } from "../curriculum";
import { formulaNotes } from "../formula-notes";
import { gradePath, labPath, pageKeyForPath, pathFor, routes, type PageKey } from "../routing";
import { isEnglish, tr } from "../utils/i18n";
import { isDoomsdayEdition } from "../utils/doomsday";
import { normalizeSearch } from "../utils/search.mjs";
import { clearRecentRouteHistory, readRecentRouteKeys, recordRecentRoute } from "../utils/route-history.mjs";
import { clearBookmarkedRoutes, readBookmarkedRouteKeys, ROUTE_BOOKMARK_STORAGE_KEY, toggleBookmarkedRoute } from "../utils/route-bookmarks.mjs";

const english = () => isEnglish();

function RouteChunkFallback({ className = "", id }: { className?: string; id?: string }) {
  return <div id={id} className={`route-chunk-fallback ${className}`} aria-hidden="true"><span /><span /><span /></div>;
}

function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="multipage-intro relative mx-auto mb-10 max-w-5xl overflow-hidden rounded-[2rem] border p-6 sm:p-9 md:p-12">
    <div className="multipage-intro-ornament" aria-hidden="true"><HeritageMark /></div>
    <div className="relative z-[1] max-w-3xl">
      <p className="multipage-eyebrow"><span className="multipage-eyebrow-mark"><HeritageMark /></span>{eyebrow}</p>
      <h1 className="mt-5 text-balance text-3xl font-black leading-tight sm:text-4xl md:text-5xl">{title}</h1>
      <p className="muted mt-4 max-w-2xl text-base leading-8 sm:text-lg">{description}</p>
    </div>
  </div>;
}

const pageLabels: Record<PageKey, { fa: string; en: string }> = {
  home: { fa: "خانه", en: "Home" },
  physics: { fa: "فیزیک", en: "Physics" },
  "grade-10": { fa: "پایهٔ دهم", en: "Grade 10" },
  "grade-11": { fa: "پایهٔ یازدهم", en: "Grade 11" },
  "grade-12": { fa: "پایهٔ دوازدهم", en: "Grade 12" },
  laboratory: { fa: "آزمایشگاه", en: "Laboratory" },
  exams: { fa: "آزمون‌ها", en: "Exams" },
  formulas: { fa: "فرمول‌ها", en: "Formulas" },
  resources: { fa: "منابع", en: "Resources" },
  pages: { fa: "نقشهٔ صفحات", en: "All pages" },
  about: { fa: "درباره", en: "About" },
  contact: { fa: "ارتباط", en: "Contact" },
};

function PageBreadcrumbs({ pageKey }: { pageKey: PageKey }) {
  if (pageKey === "home") return null;
  const parent: PageKey | null = pageKey.startsWith("grade-") ? "physics" : null;
  const journey = pageKey === "pages" || parent ? undefined : pageJourneys.find((group) => group.keys.includes(pageKey));
  const contextCrumb = parent
    ? { label: pageLabels[parent][english() ? "en" : "fa"], href: pathFor(parent) }
    : journey
      ? { label: english() ? journey.en : journey.fa, href: `${pathFor("pages")}?group=${journey.id}#directory-${journey.id}` }
      : undefined;
  return <nav className="multipage-breadcrumbs" aria-label={tr("مسیر صفحه", "Breadcrumb")}>
    <ol>
      <li><a href={pathFor("home")}>{english() ? pageLabels.home.en : pageLabels.home.fa}</a></li>
      {contextCrumb && <li><a href={contextCrumb.href}>{contextCrumb.label}</a></li>}
      <li><span aria-current="page">{english() ? pageLabels[pageKey].en : pageLabels[pageKey].fa}</span></li>
    </ol>
  </nav>;
}

const pageJourneys: { id: string; fa: string; en: string; keys: PageKey[] }[] = [
  { id: "learning", fa: "مسیرهای یادگیری", en: "Learning paths", keys: ["home", "physics", "grade-10", "grade-11", "grade-12"] },
  { id: "tools", fa: "ابزارهای تعاملی", en: "Interactive tools", keys: ["laboratory", "exams", "formulas"] },
  { id: "information", fa: "منابع و اطلاعات", en: "Resources & information", keys: ["resources", "about", "contact", "pages"] },
];

function PageShareActions({ saved, onToggleSaved, bookmarkStatus }: { saved: boolean; onToggleSaved: () => void; bookmarkStatus: string }) {
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);
  const copyAddress = async () => {
    setCopied(false);
    setStatus("");
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setStatus(tr("پیوند کامل با فیلترها و بخش انتخاب‌شده کپی شد.", "Full link copied, including filters and the selected section."));
    } catch {
      setStatus(tr("کپی خودکار در دسترس نیست؛ نشانی صفحه را از نوار مرورگر کپی کن.", "Copy is unavailable here; copy the address from your browser bar."));
    }
  };
  const sharePage = async () => {
    if (!navigator.share) { await copyAddress(); return; }
    setCopied(false);
    setStatus("");
    try {
      await navigator.share({ title: document.title, url: window.location.href });
      setStatus(tr("پیوند صفحه به‌اشتراک گذاشته شد.", "Page link shared."));
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      await copyAddress();
    }
  };
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  return <div className="multipage-share-actions" role="group" aria-label={tr("عملیات صفحه", "Page actions")}>
    <button type="button" aria-pressed={saved} aria-label={saved ? tr("برداشتن نشان از صفحه", "Remove page bookmark") : tr("ذخیره کردن این صفحه", "Save this page")} className={saved ? "is-bookmarked" : undefined} onClick={onToggleSaved}>{saved ? <BookmarkCheck aria-hidden="true" /> : <Bookmark aria-hidden="true" />}{saved ? tr("ذخیره‌شده", "Saved") : tr("ذخیرهٔ صفحه", "Save page")}</button>
    {canShare && <button type="button" onClick={sharePage}><Share2 aria-hidden="true" />{tr("اشتراک‌گذاری", "Share")}</button>}
    <button type="button" onClick={copyAddress}>{copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}{tr("کپی پیوند", "Copy link")}</button>
    <span role="status" aria-live="polite" aria-atomic="true">{status}</span>
    <span role="status" aria-live="polite" aria-atomic="true">{bookmarkStatus}</span>
  </div>;
}

function PageJourney({ pageKey }: { pageKey: PageKey }) {
  if (pageKey === "home" || pageKey === "pages") return null;
  const group = pageJourneys.find((item) => item.keys.includes(pageKey));
  if (!group) return null;
  const index = group.keys.indexOf(pageKey);
  const previousKey = group.keys[index - 1];
  const nextKey = group.keys[index + 1];
  const language = english() ? "en" : "fa";
  const directoryHref = `${pathFor("pages")}?group=${group.id}#directory-${group.id}`;
  const previousRoute = previousKey ? routes.find((route) => route.key === previousKey) : undefined;
  const nextRoute = nextKey ? routes.find((route) => route.key === nextKey) : undefined;
  return <nav className="multipage-journey" aria-label={tr("ادامه در این مسیر", "Continue in this section")}>
    <a className="multipage-journey-step multipage-journey-previous" href={previousRoute ? contextualPathFor(previousRoute.key) : directoryHref}>
      <ArrowLeft aria-hidden="true" />
      <span><small>{previousRoute ? tr("قبلی", "PREVIOUS") : tr("نمای کلی", "OVERVIEW")}</small><b>{previousRoute ? previousRoute.title[language] : tr("فهرست همهٔ صفحه‌ها", "All pages")}</b></span>
    </a>
    <a className="multipage-journey-progress" href={directoryHref} aria-label={`${language === "en" ? group.en : group.fa}: ${index + 1} / ${group.keys.length}`}>
      <span className="multipage-journey-label">{language === "en" ? group.en : group.fa}</span>
      <span className="multipage-journey-track" aria-hidden="true"><span style={{ width: `${((index + 1) / group.keys.length) * 100}%` }} /></span>
      <small>{index + 1} / {group.keys.length} · {tr("همهٔ مسیر", "view all")}</small>
    </a>
    <a className="multipage-journey-step multipage-journey-next" href={nextRoute ? contextualPathFor(nextRoute.key) : directoryHref}>
      <span><small>{nextRoute ? tr("بعدی", "NEXT") : tr("پایان مسیر", "END OF SECTION")}</small><b>{nextRoute ? nextRoute.title[language] : tr("بازگشت به فهرست", "Back to directory")}</b></span>
      <ArrowRight aria-hidden="true" />
    </a>
  </nav>;
}

function contextualPathFor(key: PageKey) {
  const href = pathFor(key);
  if (!key.startsWith("grade-")) return href;
  const track = new URLSearchParams(window.location.search).get("track");
  return track === "science" || track === "math" ? `${href}?track=${encodeURIComponent(track)}` : href;
}

const relatedPageKeys: Record<Exclude<PageKey, "home">, PageKey[]> = {
  physics: ["grade-10", "grade-11", "grade-12"],
  "grade-10": ["grade-11", "laboratory", "formulas"],
  "grade-11": ["grade-10", "grade-12", "laboratory"],
  "grade-12": ["grade-11", "laboratory", "exams"],
  laboratory: ["physics", "formulas", "exams"],
  exams: ["laboratory", "grade-10", "resources"],
  formulas: ["laboratory", "physics", "resources"],
  resources: ["grade-10", "grade-11", "grade-12"],
  pages: ["physics", "laboratory", "resources"],
  about: ["physics", "laboratory", "contact"],
  contact: ["about", "resources", "home"],
};

function RelatedPages({ pageKey }: { pageKey: PageKey }) {
  if (pageKey === "home") return null;
  const language = english() ? "en" : "fa";
  const related = relatedPageKeys[pageKey]
    .map((key) => routes.find((route) => route.key === key))
    .filter((route) => route !== undefined);
  return <section className="multipage-related" aria-labelledby="multipage-related-title">
    <div className="multipage-related-heading">
      <p className="multipage-eyebrow">{tr("ادامهٔ مسیر", "CONTINUE EXPLORING")}</p>
      <h2 id="multipage-related-title">{tr("صفحه‌های مرتبط", "Related pages")}</h2>
    </div>
    <div className="multipage-related-grid">
      {related.map((route) => <a className="multipage-card multipage-related-card" href={contextualPathFor(route.key)} key={route.key}>
        <span>{route.title[language]}</span>
        <small>{route.description[language]}</small>
        <ArrowLeft aria-hidden="true" />
      </a>)}
    </div>
  </section>;
}

function getSessionRouteStorage(): Storage | null {
  try { return window.sessionStorage; } catch { return null; }
}

function getLocalRouteStorage(): Storage | null {
  try { return window.localStorage; } catch { return null; }
}

function RecentPages({ pageKey }: { pageKey: PageKey }) {
  const allowedKeys = routes.map((route) => route.key);
  const [recentKeys, setRecentKeys] = useState<PageKey[]>(() => {
    const storage = getSessionRouteStorage();
    return readRecentRouteKeys(storage, allowedKeys).filter((key) => key !== pageKey);
  });
  const language = english() ? "en" : "fa";

  useEffect(() => {
    const recent = recordRecentRoute(getSessionRouteStorage(), pageKey, allowedKeys);
    setRecentKeys(recent.filter((key) => key !== pageKey));
  }, [pageKey]);

  if (!recentKeys.length) return null;
  return <section className="multipage-recent" aria-labelledby="multipage-recent-title">
    <div className="multipage-recent-heading">
      <div><p className="multipage-eyebrow"><Clock3 aria-hidden="true" />{tr("فقط در همین زبانه", "THIS TAB ONLY")}</p><h2 id="multipage-recent-title">{tr("صفحه‌هایی که اخیراً دیدی", "Recently visited pages")}</h2></div>
      <button type="button" onClick={() => { clearRecentRouteHistory(getSessionRouteStorage()); setRecentKeys([]); }}><Trash2 aria-hidden="true" />{tr("پاک‌کردن سابقه", "Clear history")}</button>
    </div>
    <nav aria-label={tr("صفحه‌های بازدیدشده در همین زبانه", "Pages visited in this tab")}>
      <ul>{recentKeys.map((key) => <li key={key}><a href={pathFor(key)}><span>{language === "en" ? pageLabels[key].en : pageLabels[key].fa}</span><ArrowUpRight aria-hidden="true" /></a></li>)}</ul>
    </nav>
    <p className="multipage-recent-privacy">{tr("این فهرست کوتاه فقط در حافظهٔ نشست همین زبانه نگه‌داری می‌شود؛ چیزی به سرور فرستاده نمی‌شود.", "This short list stays in this tab's session storage; nothing is sent to a server.")}</p>
  </section>;
}

function SavedPagesPanel({ savedKeys, onRemove, onClear }: { savedKeys: PageKey[]; onRemove: (key: PageKey) => void; onClear: () => void }) {
  const language = english() ? "en" : "fa";
  if (!savedKeys.length) return null;
  return <section className="multipage-bookmarks" aria-labelledby="multipage-bookmarks-title">
    <div className="multipage-bookmarks-heading">
      <div><p className="multipage-eyebrow"><BookmarkCheck aria-hidden="true" />{tr("فهرست شخصی روی همین دستگاه", "SAVED ON THIS DEVICE")}</p><h2 id="multipage-bookmarks-title">{tr("صفحه‌های نشان‌شده", "Your saved pages")} <span>{savedKeys.length}</span></h2></div>
      <button type="button" onClick={onClear}><Trash2 aria-hidden="true" />{tr("پاک‌کردن همه", "Clear all")}</button>
    </div>
    <ul>{savedKeys.map((key) => <li key={key}>
      <a href={contextualPathFor(key)}><BookmarkCheck aria-hidden="true" /><span>{language === "en" ? pageLabels[key].en : pageLabels[key].fa}</span><ArrowUpRight aria-hidden="true" /></a>
      <button type="button" onClick={() => onRemove(key)} aria-label={tr(`حذف ${pageLabels[key].fa} از نشان‌شده‌ها`, `Remove ${pageLabels[key].en} from saved pages`)}><X aria-hidden="true" /></button>
    </li>)}</ul>
    <p>{tr("فهرست روی همین دستگاه ذخیره می‌شود و به حساب یا سرور فرستاده نمی‌شود.", "This list is saved on this device and is not sent to an account or server.")}</p>
  </section>;
}

function PageLayout({ children }: { children: ReactNode }) {
  const pageKey = pageKeyForPath();
  const allowedKeys = routes.map((route) => route.key);
  const [savedKeys, setSavedKeys] = useState<PageKey[]>(() => readBookmarkedRouteKeys(getLocalRouteStorage(), allowedKeys));
  const [bookmarkStatus, setBookmarkStatus] = useState("");

  useEffect(() => {
    const syncBookmarks = (event: StorageEvent) => {
      if (event.key !== ROUTE_BOOKMARK_STORAGE_KEY && event.key !== null) return;
      setSavedKeys(readBookmarkedRouteKeys(getLocalRouteStorage(), allowedKeys));
    };
    window.addEventListener("storage", syncBookmarks);
    return () => window.removeEventListener("storage", syncBookmarks);
  }, []);

  const changeBookmark = (key: PageKey) => {
    const result = toggleBookmarkedRoute(getLocalRouteStorage(), key, allowedKeys);
    if (!result.persisted) {
      setBookmarkStatus(tr("ذخیره‌سازی مرورگر در دسترس نیست؛ فهرست تغییر نکرد.", "Browser storage is unavailable; the saved list was not changed."));
      return;
    }
    setSavedKeys(result.keys as PageKey[]);
    setBookmarkStatus(result.saved ? tr("صفحه روی این دستگاه ذخیره شد.", "Page saved on this device.") : tr("صفحه از فهرست ذخیره‌شده حذف شد.", "Page removed from saved pages."));
  };

  const clearBookmarks = () => {
    if (!clearBookmarkedRoutes(getLocalRouteStorage())) {
      setBookmarkStatus(tr("پاک‌کردن فهرست ممکن نشد.", "Could not clear the saved-page list."));
      return;
    }
    setSavedKeys([]);
    setBookmarkStatus(tr("فهرست صفحه‌های نشان‌شده پاک شد.", "Saved pages cleared."));
  };

  return <div className="multipage-shell site-container mx-auto w-full max-w-6xl px-4 sm:px-6">
    {pageKey && <PageBreadcrumbs pageKey={pageKey} />}
    {pageKey && <PageJourney pageKey={pageKey} />}
    {pageKey && <PageShareActions saved={savedKeys.includes(pageKey)} onToggleSaved={() => changeBookmark(pageKey)} bookmarkStatus={bookmarkStatus} />}
    {pageKey && pageKey !== "home" && isDoomsdayEdition() && <div className="doomsday-route-marker"><span aria-hidden="true" />{tr("عطاویژن · نسخهٔ رویداد DOOMSDAY", "ATAVISION · DOOMSDAY EVENT EDITION")}</div>}
    {children}
    {pageKey && <SavedPagesPanel savedKeys={savedKeys} onRemove={changeBookmark} onClear={clearBookmarks} />}
    {pageKey && <RecentPages pageKey={pageKey} />}
    {pageKey && <RelatedPages pageKey={pageKey} />}
  </div>;
}

function PageLink({ href, children, secondary = false }: { href: string; children: ReactNode; secondary?: boolean }) {
  return <a href={href} className={secondary ? "multipage-link multipage-link-secondary" : "multipage-link multipage-link-primary"}>{children}<ArrowLeft aria-hidden="true" className="h-4 w-4" /></a>;
}

function HomePage() {
  const featured = curriculum.filter((item) => item.grade === 10 && item.track === "science").slice(0, 3);
  return <>
    <Suspense fallback={<RouteChunkFallback id="top" className="route-chunk-fallback-hero" />}><Hero /></Suspense>
    <DeferredMount minHeight="22rem" placeholder={<RouteChunkFallback id="features" className="route-chunk-fallback-section" />}><Suspense fallback={<RouteChunkFallback id="features" className="route-chunk-fallback-section" />}><Features /></Suspense></DeferredMount>
    <DeferredMount minHeight="22rem" placeholder={<RouteChunkFallback id="start" className="route-chunk-fallback-section" />}><Suspense fallback={<RouteChunkFallback id="start" className="route-chunk-fallback-section" />}><StudyPath /></Suspense></DeferredMount>
    <DeferredMount minHeight="28rem" placeholder={<RouteChunkFallback id="progress" className="route-chunk-fallback-dashboard" />}><Suspense fallback={<RouteChunkFallback id="progress" className="route-chunk-fallback-dashboard" />}><LearningDashboard /></Suspense></DeferredMount>
    <DeferredMount minHeight="22rem" placeholder={<RouteChunkFallback id="physics-studio-title" className="route-chunk-fallback-feature" />}><Suspense fallback={<RouteChunkFallback id="physics-studio-title" className="route-chunk-fallback-feature" />}><PhysicsStudioCard /></Suspense></DeferredMount>
    <PageLayout>
      <section className="multipage-home-block" aria-labelledby="home-grades">
        <SectionHeading eyebrow={tr("مسیرهای آموزشی", "LEARNING PATHS")} title={<>{tr("فیزیک را ", "Physics for ")}<span className="gradient-text">{tr("پایه‌به‌پایه", "grades 10–12")}</span></>} desc={tr("نقشهٔ هر پایه جداست؛ فصل‌ها و دامنهٔ موضوعی از فهرست آموزشی عطاویژن آمده‌اند.", "Each grade has its own chapter map. Chapter names and topic outlines follow AtaVision’s curriculum outline.")} />
        <div id="home-grades" className="grid gap-4 md:grid-cols-3">
          {([10,11,12] as const).map((grade) => <a key={grade} href={gradePath(grade)} className="multipage-card group">
            <span className="multipage-card-number">{grade}</span><h3>{tr(`فیزیک پایهٔ ${grade}`, `Grade ${grade} physics`)}</h3>
            <p className="muted">{tr(`${curriculum.filter((chapter) => chapter.grade === grade).length} فصل در دو رشته؛ نقشهٔ موضوعی و پیوند به مدل‌های مرتبط.`, `${curriculum.filter((chapter) => chapter.grade === grade).length} chapters across two tracks, with topic maps and related models.`)}</p>
            <span className="multipage-card-action">{tr("دیدن مسیر پایه", "Open grade path")}<ArrowLeft aria-hidden="true" className="h-4 w-4" /></span>
          </a>)}
        </div>
      </section>
      <section className="multipage-home-block grid gap-5 lg:grid-cols-2">
        <div className="multipage-feature-panel"><p className="multipage-eyebrow"><BookOpen aria-hidden="true"/>{tr("از نقشهٔ فصل‌ها", "FROM THE CHAPTER MAP")}</p><h2>{tr("نقشهٔ فصل‌های هر پایه", "Chapter maps for each grade")}</h2><p className="muted">{tr("از چند فصل منتخب پایهٔ دهم شروع کن یا نقشهٔ کامل پایه‌ها و رشته‌ها را ببین.", "Start with selected Grade 10 chapters or browse the full map for every grade and track.")}</p><ul className="multipage-topic-list">{featured.map((chapter) => <li key={chapter.id}><span>{english()?chapter.titleEn:chapter.titleFa}</span><span className="muted">{(english()?chapter.scopeEn:chapter.scopeFa).slice(0,2).join(" · ")}</span></li>)}</ul><PageLink href={gradePath(10)}>{tr("همهٔ فصل‌های دهم", "All Grade 10 chapters")}</PageLink></div>
        <div className="multipage-feature-panel exam-preview"><p className="multipage-eyebrow"><CircleHelp aria-hidden="true"/>{tr("مرور کوتاه", "QUICK REVIEW")}</p><h2>{tr("یک آزمون چهارپرسشی", "A four-question quiz")}</h2><p className="muted">{tr("پاسخ‌ها با توضیح همراه‌اند؛ در نسخهٔ وب آزمون پایه‌ای یا فصل‌بندی‌شده نداریم.", "Answers include explanations. The web edition does not offer grade- or chapter-specific tests.")}</p><PageLink href={pathFor("exams")}>{tr("رفتن به مرکز آزمون", "Open practice center")}</PageLink></div>
      </section>
      <section className="multipage-home-block grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center"><div><p className="multipage-eyebrow"><Landmark aria-hidden="true"/>{tr("علم امروز · ریشه‌های ایرانی", "MODERN SCIENCE · PERSIAN HERITAGE")}</p><h2 className="mt-3 text-2xl font-black">{tr("هویت سرمه‌ای و شامپاینی، میراث با ارجاع روشن", "Royal Navy & Champagne, with clearly attributed heritage references")}</h2><p className="muted mt-3 max-w-3xl leading-8">{tr("جزئیات هخامنشی و هندسهٔ ایرانی الهام‌بخش زبان بصری‌اند؛ طرح‌های معاصر به‌عنوان بازسازی تاریخی معرفی نمی‌شوند.", "Achaemenid and Persian geometric references inform the visual language; contemporary motifs are not presented as historical reconstructions.")}</p></div><PageLink href={pathFor("about")} secondary>{tr("دربارهٔ پروژه", "About the project")}</PageLink></section>
    </PageLayout>
    <DeferredMount minHeight="18rem" placeholder={<RouteChunkFallback id="download" className="route-chunk-fallback-download" />}><Suspense fallback={<RouteChunkFallback id="download" className="route-chunk-fallback-download" />}><DownloadSection /></Suspense></DeferredMount>
  </>;
}

const formulaLabels: Record<string, string> = { density:"ρ = m / V", energy:"K = ½ m v²", pressure:"p = F⊥ / A", coulomb:"F = k·|q₁q₂| / r²", ohm:"V = I · R", kinematics:"Δx = v₀t + ½at²", newton:"ΣF = m · a", wave:"v = λ · f", period:"T = 1 / f", spring:"T = 2π √(m / k)" };

function GradeRouteNavigation({ grade }: { grade: 10 | 11 | 12 }) {
  const previousHref = grade === 10 ? pathFor("physics") : contextualPathFor(`grade-${grade - 1}` as PageKey);
  const nextHref = grade === 12 ? pathFor("physics") : contextualPathFor(`grade-${grade + 1}` as PageKey);
  const previousLabel = grade === 10 ? tr("همهٔ پایه‌ها", "All grades") : tr(`پایهٔ ${grade - 1}`, `Grade ${grade - 1}`);
  const nextLabel = grade === 12 ? tr("همهٔ پایه‌ها", "All grades") : tr(`پایهٔ ${grade + 1}`, `Grade ${grade + 1}`);
  return <nav className="grade-route-nav" aria-label={tr("رفتن به صفحهٔ پایهٔ دیگر", "Move between grade pages")}>
    <a href={previousHref} className="grade-route-nav-previous"><ArrowLeft aria-hidden="true" />{previousLabel}</a>
    <a href={pathFor("physics")} className="grade-route-nav-overview">{tr("نمای کلی پایه‌ها", "All grade paths")}</a>
    <a href={nextHref} className="grade-route-nav-next">{nextLabel}<ArrowLeft aria-hidden="true" /></a>
  </nav>;
}

function GradePage({ grade }: { grade: 10 | 11 | 12 }) {
  const [track, setTrack] = useState<"all" | "science" | "math">(() => {
    const requested = new URLSearchParams(window.location.search).get("track");
    return requested === "science" || requested === "math" ? requested : "all";
  });
  const chapters = useMemo(() => curriculum.filter((chapter) => chapter.grade === grade && (track === "all" || chapter.track === track)), [grade, track]);

  useEffect(() => {
    const restoreTrackFromUrl = () => {
      const requested = new URLSearchParams(window.location.search).get("track");
      setTrack(requested === "science" || requested === "math" ? requested : "all");
    };
    window.addEventListener("popstate", restoreTrackFromUrl);
    return () => window.removeEventListener("popstate", restoreTrackFromUrl);
  }, []);

  const selectTrack = (nextTrack: "all" | "science" | "math") => {
    if (nextTrack === track) return;
    const url = new URL(window.location.href);
    if (nextTrack === "all") url.searchParams.delete("track");
    else url.searchParams.set("track", nextTrack);
    window.history.pushState(null, "", `${url.pathname}${url.search}${url.hash}`);
    setTrack(nextTrack);
  };
  const formulaIds = grade === 10 ? ["density","energy","pressure"] : grade === 11 ? ["coulomb","ohm"] : ["kinematics","newton","wave","period","spring"];

  useEffect(() => {
    const targetId = window.location.hash.slice(1);
    if (!targetId) return;
    window.requestAnimationFrame(() => document.getElementById(targetId)?.scrollIntoView({ block: "start" }));
  }, [grade]);
  return <PageLayout>
    <PageIntro eyebrow={tr(`پایهٔ ${grade} · نقشهٔ یادگیری`, `GRADE ${grade} · LEARNING MAP`)} title={tr(`فیزیک پایهٔ ${grade}`, `Grade ${grade} Physics`)} description={tr("نقشهٔ فصل‌ها و محورهای هر دو رشته را ببین و از پیوندها به مدل‌ها یا منابع موجود برو. نام فصل‌ها و ریزموضوع‌ها بر پایهٔ فهرست آموزشی عطاویژن ۸۸.۰.۰.۱۳ است؛ برای نسخهٔ تازه‌تر کتاب درسی، پایگاه رسمی را بررسی کن.", "Browse the chapter map for both study tracks and follow links to related models and resources. Chapter titles and topic lists follow AtaVision's 88.0.0.13 curriculum outline; check the official portal for the latest textbook edition.")} />
    <GradeRouteNavigation grade={grade} />
    <div className="multipage-grade-toolbar" role="group" aria-label={tr("فیلتر رشته", "Filter by track")}>{(["all","science","math"] as const).map((value) => <button key={value} type="button" aria-pressed={track===value} onClick={() => selectTrack(value)}>{value === "all" ? tr("هر دو رشته","Both tracks") : value === "science" ? tr("علوم تجربی","Science") : tr("ریاضی‌فیزیک","Mathematics")}</button>)}</div>
    <p className="muted mb-5" role="status" aria-live="polite">{chapters.length} {tr("فصل در این فیلتر", "chapters in this view")}</p>
    <div className="grid gap-4 md:grid-cols-2">
      {chapters.map((chapter) => <ChapterCard key={chapter.id} chapter={chapter} />)}
    </div>
    <section className="multipage-home-block">
      <SectionHeading eyebrow={tr("روابط مرتبط", "RELATED EXPRESSIONS")} title={<>{tr("فرمول‌های منتخب پایهٔ ", "Selected Grade ")}<span className="gradient-text">{grade}</span></>} desc={tr("فهرست کوتاهی از روابط موجود در برنامه؛ تعاریف نمادها و یکاها در کتابخانهٔ فرمول‌ها آمده است.", "A small set of expressions already included in the app. See the formula library for symbol definitions and units.")} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{formulaIds.map((id) => { const note = formulaNotes[id]; const formula = formulaLabels[id]; return <a className="multipage-formula-link" href={pathFor("formulas")} key={id}><code dir="ltr">{formula}</code><span>{tr(note.noteFa,note.noteEn)}</span></a>; })}</div>
    </section>
    <section className="multipage-feature-panel"><h2>{tr("محدودهٔ محتوای وب", "What the web edition includes")}</h2><p className="muted leading-8">{tr("این صفحه نقشهٔ فصل‌هاست، نه درس‌نامهٔ کامل. نسخهٔ وب فعلی مدل‌های تعاملی منتخب و یک آزمون کوتاه عمومی دارد؛ پیشرفت فصل‌به‌فصل و آزمون اختصاصی هر فصل در این رابط ارائه نمی‌شود.", "This page is a chapter map, not a complete textbook. The current web app includes selected interactive models and one general short quiz; chapter-by-chapter progress and dedicated chapter tests are not provided.")}</p><div className="mt-5"><PageLink href={pathFor("exams")} secondary>{tr("آزمون کوتاه", "Short quiz")}</PageLink></div></section>
  </PageLayout>;
}

function ChapterCard({ chapter }: { chapter: CurriculumChapter }) {
  const title = english() ? chapter.titleEn : chapter.titleFa;
  const scope = english() ? chapter.scopeEn : chapter.scopeFa;
  return <article id={chapter.id} className="multipage-chapter-card"><div className="multipage-chapter-index" dir="ltr">{chapter.id.slice(-1)}</div><div className="min-w-0"><div className="multipage-chapter-track">{chapter.track === "science" ? tr("علوم تجربی","Science") : tr("ریاضی‌فیزیک","Mathematics")}</div><h2>{title}</h2><ul>{scope.map((item) => <li key={item}>{item}</li>)}</ul>{chapter.experiments.length > 0 ? <div className="multipage-chapter-links">{chapter.experiments.map((id) => <a key={id} href={labPath(id)}>{english() ? `${labLabels[id].en} model` : `مدل ${labLabels[id].fa}`}</a>)}</div> : <p className="muted mt-3 text-xs">{tr("در آزمایشگاه وب فعلی مدل اختصاصی این فصل موجود نیست.","No dedicated model for this chapter is currently available in the web laboratory.")}</p>}</div></article>;
}

const labTopics = [
  { titleFa:"ماده و اندازه‌گیری",titleEn:"Matter & measurement",items:["density","converter"] },
  { titleFa:"حرکت و نیرو",titleEn:"Motion & forces",items:["newton","projectile","pendulum"] },
  { titleFa:"موج و نور",titleEn:"Waves & optics",items:["wave","optics"] },
  { titleFa:"الکتریسیته",titleEn:"Electricity",items:["coulomb","ohm"] },
  { titleFa:"مرور و الگو",titleEn:"Review & patterns",items:["quiz","symmetry"] },
];
const labLabels: Record<string,{fa:string;en:string}> = {
  density:{fa:"چگالی",en:"Density"},converter:{fa:"تبدیل یکا",en:"Unit converter"},newton:{fa:"قانون دوم نیوتون",en:"Newton's second law"},projectile:{fa:"پرتابه",en:"Projectile motion"},pendulum:{fa:"آونگ",en:"Pendulum"},wave:{fa:"موج",en:"Wave"},optics:{fa:"بازتاب نور",en:"Light reflection"},coulomb:{fa:"نیروی کولن",en:"Coulomb force"},ohm:{fa:"قانون اهم",en:"Ohm's law"},quiz:{fa:"آزمون چهارپرسشی",en:"Four-question quiz"},symmetry:{fa:"تقارن هندسی · نمایش ریاضی، نه آزمایش",en:"Geometric symmetry · a math demo, not an experiment"}
};

function LaboratoryPage() {
  return <PageLayout>
    <PageIntro eyebrow={tr("آزمایشگاه دیجیتال · مدل‌های محلی", "DIGITAL LAB · LOCAL MODELS")} title={tr("با تغییر کمیت‌ها، مدل را بررسی کن", "Explore each model by changing its inputs")} description={tr("مدل‌های زیر همان شبیه‌سازی‌های تعاملی موجود در برنامه‌اند؛ پارامترها در مرورگر محاسبه می‌شوند و به سرویس بیرونی نیاز ندارند.", "These are the interactive models already present in AtaVision. Parameters are calculated in the browser; no external simulation service is required.")} />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{labTopics.map((topic) => <section className="multipage-lab-topic" key={topic.titleEn}><h2><HeritageMark aria-hidden="true"/>{tr(topic.titleFa,topic.titleEn)}</h2><ul>{topic.items.map((id) => <li key={id}><a href={`#lab-simulations`} onClick={() => window.dispatchEvent(new CustomEvent("atavision:open-lab",{detail:id}))}>{english()?labLabels[id].en:labLabels[id].fa}<ArrowLeft aria-hidden="true" className="h-3.5 w-3.5"/></a></li>)}</ul></section>)}</div>
    <section id="lab-simulations" className="multipage-home-block scroll-mt-28"><SectionHeading eyebrow={tr("انتخاب فعالیت", "CHOOSE AN ACTIVITY")} title={<>{tr("همهٔ مدل‌های ", "All interactive ")}<span className="gradient-text">{tr("تعاملی", "models")}</span></>} desc={tr("زبانه‌ها مدل را عوض می‌کنند؛ در مدل‌های فیزیکی، کمیت‌ها را تغییر بده و نتیجه را ببین. تقارن هندسی یک نمایش ریاضی است و آزمون، چهار پرسش مستقل دارد.", "Tabs switch between activities. Adjust parameters in physics models. Symmetry is a mathematical demonstration, and the quiz contains four standalone questions.")} /><DeferredMount activationEvent="atavision:open-lab" minHeight="clamp(32rem, 70vh, 46rem)" placeholder={<RouteChunkFallback className="route-chunk-fallback-lab" />}><Suspense fallback={<RouteChunkFallback className="route-chunk-fallback-lab" />}><Lab /></Suspense></DeferredMount></section>
  </PageLayout>;
}

function ExamsPage() {
  return <PageLayout>
    <PageIntro eyebrow={tr("مرکز تمرین · نسخهٔ وب", "PRACTICE CENTER · WEB EDITION")} title={tr("تمرین کوتاه فیزیک", "Short physics practice")} description={tr("این صفحه آزمون چهارپرسشی موجود در عطاویژن را دارد. پاسخ‌ها توضیح دارند؛ امتیاز فقط در همین صفحه محاسبه می‌شود و ذخیره یا ارسال نمی‌شود.", "This page contains AtaVision's four-question quiz. Answers include explanations; the score exists only on this page and is not saved or sent.")} />
    <div className="multipage-quiz-disclosure"><ShieldCheck aria-hidden="true"/><p>{tr("آزمون تفکیک‌شده بر اساس پایه یا فصل، دسته‌بندی پرسش‌ها، کارنامهٔ پایدار و مرور آزمون رسمی در نسخهٔ وب موجود نیست؛ بنابراین این صفحه آن‌ها را شبیه‌سازی نمی‌کند.","Grade- or chapter-specific tests, question banks, persistent reports, and formal exam review are not part of the current web quiz, so this page does not imitate them.")}</p></div>
    <div className="mx-auto max-w-3xl"><Suspense fallback={<RouteChunkFallback className="route-chunk-fallback-quiz" />}><QuickQuiz /></Suspense></div>
    <div className="multipage-feature-panel mt-6"><h2>{tr("برای تمرین موضوعی", "For topic-based practice")}</h2><p className="muted">{tr("مدل‌های تعاملی را در آزمایشگاه باز کن؛ هر مدل بازخورد عددی و بصری متناسب با پارامترهای خودش می‌دهد.","Explore the interactive laboratory; each model provides numerical and visual feedback for its own parameters.")}</p><PageLink href={pathFor("laboratory")} secondary>{tr("رفتن به آزمایشگاه", "Open laboratory")}</PageLink></div>
  </PageLayout>;
}

function FormulaPage() {
  return <PageLayout><PageIntro eyebrow={tr("کتابخانهٔ فرمول‌ها", "FORMULA LIBRARY")} title={tr("فرمول‌ها، نمادها و یکاها", "Formulas, symbols, and units")} description={tr("ده رابطهٔ موجود در عطاویژن با نمایش ریاضی KaTeX و خروجی MathML، معنی نمادها، یکاهای SI و فیلتر موضوعی. فرمول‌ها در فایل محلی‌اند و برای نمایش به شبکه نیاز ندارند.", "Ten expressions from AtaVision, rendered locally with KaTeX and MathML, with symbol definitions, SI units, search, and topic filters. No remote math service is used.")} /><Suspense fallback={<RouteChunkFallback className="route-chunk-fallback-formulas" />}><FormulaLibrary /></Suspense></PageLayout>;
}

function ResourcesPage() {
  return <PageLayout><PageIntro eyebrow={tr("منابع آموزشی", "LEARNING RESOURCES")} title={tr("کتاب‌های فیزیک", "Physics textbooks")} description={tr("کد کتاب‌های فیزیک پایه‌های دهم تا دوازدهم و پیوند پایگاه رسمی کتاب‌های درسی.", "Physics textbook codes for grades 10–12, with a link to the official textbook portal.")} /><Suspense fallback={<RouteChunkFallback id="books" className="route-chunk-fallback-feature" />}><Books /></Suspense><Suspense fallback={<RouteChunkFallback className="route-chunk-fallback-download" />}><DownloadSection /></Suspense></PageLayout>;
}

function AboutPage() {
  const capabilities = [
    {
      icon: BookOpen,
      href: pathFor("physics"),
      titleFa: "نقشهٔ فصل‌ها",
      titleEn: "Chapter maps",
      detailFa: "۲۶ عنوان فصل از فیزیک دهم تا دوازدهم، در دو رشتهٔ علوم تجربی و ریاضی‌فیزیک؛ همراه با پیوند به مدل‌های مرتبطِ موجود.",
      detailEn: "Twenty-six chapter entries across Grades 10–12 and both study tracks, with links to related models that are available.",
      actionFa: "دیدن مسیرهای پایه",
      actionEn: "Browse grade paths",
    },
    {
      icon: FlaskConical,
      href: pathFor("laboratory"),
      titleFa: "آزمایشگاه تعاملی",
      titleEn: "Interactive laboratory",
      detailFa: "کمیت‌ها را در مدل‌های فیزیکی تغییر بده و نتیجه را در همان مرورگر ببین؛ ابزار تبدیل یکا و نمایش تقارن هندسی هم در آزمایشگاه هستند.",
      detailEn: "Adjust quantities in physics models and see results in the browser. The lab also includes a unit converter and a geometric-symmetry demonstration.",
      actionFa: "رفتن به آزمایشگاه",
      actionEn: "Open the laboratory",
    },
    {
      icon: Sigma,
      href: pathFor("formulas"),
      titleFa: "کتابخانهٔ فرمول‌ها",
      titleEn: "Formula library",
      detailFa: "ده رابطهٔ فیزیکی با معنی نمادها، یکاهای SI، جست‌وجو و دسته‌بندی؛ نمایش ریاضی به‌صورت محلی انجام می‌شود.",
      detailEn: "Ten physics expressions with symbol definitions, SI units, search, and filters; mathematical rendering is handled locally.",
      actionFa: "جست‌وجوی فرمول‌ها",
      actionEn: "Explore the formulas",
    },
    {
      icon: CircleHelp,
      href: pathFor("exams"),
      titleFa: "مرور کوتاه",
      titleEn: "Quick review",
      detailFa: "یک آزمون عمومی چهارپرسشی با توضیح پاسخ‌ها؛ امتیاز در همان صفحه محاسبه می‌شود و برای ارسال یا ذخیره به سرور فرستاده نمی‌شود.",
      detailEn: "One general four-question quiz with answer explanations. Its score is calculated on the page and is not sent to or stored on a server.",
      actionFa: "شروع مرور",
      actionEn: "Start the quiz",
    },
  ];

  return <PageLayout>
    <PageIntro
      eyebrow={tr("دربارهٔ پروژه", "ABOUT THE PROJECT")}
      title={tr("دربارهٔ عطاویژن", "About AtaVision")}
      description={tr(
        "عطاویژن یک ابزار آموزشی مکمل برای مرور فیزیک پایه‌های دهم تا دوازدهم است؛ مسیر فصل‌ها، مدل‌های تعاملی و منابع را کنار هم می‌آورد تا بتوانی رابطه‌های فیزیکی را بخوانی، تغییر بدهی و بررسی کنی.",
        "AtaVision is a supplementary physics-learning tool for Grades 10–12. It brings chapter maps, interactive models, and resources together so learners can read, change, and explore physical relationships."
      )}
    />

    <section className="multipage-home-block" aria-labelledby="about-capabilities">
      <SectionHeading
        eyebrow={tr("در نسخهٔ وب", "THE WEB EDITION")}
        title={<>{tr("چه چیزهایی در ", "What you can ")}<span className="gradient-text">{tr("دسترس است", "explore")}</span></>}
        desc={tr("هر بخش به ابزار یا محتوای موجود پیوند می‌دهد؛ این صفحه قابلیت‌هایی را که در نسخهٔ فعلی واقعاً ارائه می‌شوند از هم جدا می‌کند.", "Each item links to an existing tool or resource and describes what the current web edition actually provides.")}
      />
      <div id="about-capabilities" className="grid gap-4 sm:grid-cols-2">
        {capabilities.map(({ icon: Icon, href, titleFa, titleEn, detailFa, detailEn, actionFa, actionEn }) => (
          <a key={href} href={href} className="multipage-feature-panel group transition-transform duration-300 hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-accent-400">
            <Icon aria-hidden="true" className="h-6 w-6 text-brand-600 dark:text-accent-300" />
            <h2 className="mt-4">{tr(titleFa, titleEn)}</h2>
            <p className="muted mt-2 leading-8">{tr(detailFa, detailEn)}</p>
            <span className="multipage-card-action mt-4 inline-flex items-center gap-2">{tr(actionFa, actionEn)}<ArrowLeft aria-hidden="true" className="h-4 w-4" /></span>
          </a>
        ))}
      </div>
    </section>

    <section className="multipage-home-block" aria-labelledby="about-principles">
      <SectionHeading
        eyebrow={tr("چگونه ساخته شده", "HOW IT IS BUILT")}
        title={<>{tr("اصول و ", "Principles and ")}<span className="gradient-text">{tr("محدودهٔ پروژه", "project scope")}</span></>}
        desc={tr("هدف، ابزار مکمل و شفاف است: امکانات و محدودیت‌های نسخهٔ وب را همان‌طور که هستند معرفی می‌کنیم.", "The goal is a transparent supplementary tool: the web edition is described with its actual capabilities and limitations.")}
      />
      <div id="about-principles" className="grid gap-4 md:grid-cols-2">
        <article className="multipage-feature-panel">
          <Sparkles aria-hidden="true" className="h-6 w-6 text-brand-600 dark:text-accent-300" />
          <h2 className="mt-4">{tr("یادگیری با مشاهده و آزمودن", "Learn by observing and testing")}</h2>
          <p className="muted mt-2 leading-8">{tr("مدل‌ها برای تغییر ورودی‌ها و دیدن پیامد آن‌ها طراحی شده‌اند؛ نقشهٔ فصل‌ها به سازمان‌دهی مرور کمک می‌کند و کتابخانهٔ فرمول‌ها تعریف نمادها و یکاها را کنار رابطه‌ها قرار می‌دهد. رابط فارسی و انگلیسی، جهت نوشتار هر زبان را پشتیبانی می‌کند.", "Models let learners change inputs and observe the result. Chapter maps organize review, while the formula library pairs equations with symbol and unit explanations. Persian and English interfaces use the appropriate writing direction.")}</p>
        </article>
        <article className="multipage-feature-panel">
          <ShieldCheck aria-hidden="true" className="h-6 w-6 text-brand-600 dark:text-accent-300" />
          <h2 className="mt-4">{tr("حریم خصوصی و فناوری", "Privacy and technology")}</h2>
          <p className="muted mt-2 leading-8">{tr("رابط وب با React، TypeScript و Vite ساخته شده است. محاسبهٔ مدل‌ها در مرورگر انجام می‌شود؛ حساب کاربری یا API اختصاصی برای استفاده لازم نیست. گام‌های مطالعه، اگر ذخیره‌سازی مرورگر در دسترس باشد، فقط روی همان دستگاه نگه داشته می‌شوند.", "The web interface uses React, TypeScript, and Vite. Model calculations run in the browser; no account or project API is required. Study check-ins, when browser storage is available, stay on that device.")}</p>
        </article>
        <article className="multipage-feature-panel">
          <BookOpen aria-hidden="true" className="h-6 w-6 text-brand-600 dark:text-accent-300" />
          <h2 className="mt-4">{tr("مبنای نقشهٔ درسی", "Curriculum basis")}</h2>
          <p className="muted mt-2 leading-8">{tr("عنوان فصل‌ها و ریزموضوع‌ها بر پایهٔ فهرست آموزشی عطاویژن ۸۸.۰.۰.۱۳ تنظیم شده‌اند؛ این نقشه جای متن کامل کتاب درسی را نمی‌گیرد. برای ویرایش‌های تازه‌تر، پایگاه رسمی کتاب‌های درسی را بررسی کن.", "Chapter titles and topic outlines follow the AtaVision 88.0.0.13 curriculum outline. This map is not a full textbook; consult the official textbook portal for newer editions.")}</p>
          <PageLink href={pathFor("resources")} secondary>{tr("دیدن منابع آموزشی", "View learning resources")}</PageLink>
        </article>
        <article className="multipage-feature-panel">
          <CircleHelp aria-hidden="true" className="h-6 w-6 text-brand-600 dark:text-accent-300" />
          <h2 className="mt-4">{tr("محدودیت‌های نسخهٔ وب", "Web edition limitations")}</h2>
          <p className="muted mt-2 leading-8">{tr("آزمون فعلی عمومی و کوتاه است؛ آزمون اختصاصی هر فصل، بانک پرسش جامع یا کارنامهٔ همگام‌شده ارائه نمی‌شود.", "The current quiz is short and general; chapter-specific tests, a comprehensive question bank, and synchronized reports are not provided.")}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <PageLink href={pathFor("exams")} secondary>{tr("آزمون موجود", "Available quiz")}</PageLink>
            <PageLink href={pathFor("home")} secondary>{tr("بازگشت به خانه", "Back to home")}</PageLink>
          </div>
        </article>
      </div>
    </section>

    <section className="multipage-home-block" aria-labelledby="about-visual-identity">
      <SectionHeading
        eyebrow={tr("هویت بصری", "VISUAL IDENTITY")}
        title={<>{tr("امروز، با الهام از ", "Contemporary design, informed by ")}<span className="gradient-text">{tr("میراث ایران", "Iranian heritage")}</span></>}
        desc={tr("سرمه‌ای و شامپاینی با جزئیات طلایی محدود، سطوح نیمه‌شفاف و نقش‌های هندسی زبان بصری معاصر پروژه را می‌سازند. ارجاع‌های تاریخی در بخش زیر همراه با منبع آمده‌اند؛ نقش‌های معاصر بازسازی تاریخی معرفی نمی‌شوند.", "Royal navy and champagne with restrained gold accents, translucent surfaces, and geometric motifs form a contemporary visual language. The historical references below include sources; contemporary motifs are not presented as historical reconstructions.")}
      />
      <DeferredMount minHeight="clamp(28rem, 58vw, 40rem)" placeholder={<RouteChunkFallback id="heritage" className="route-chunk-fallback-heritage" />}><Suspense fallback={<RouteChunkFallback id="heritage" className="route-chunk-fallback-heritage" />}><HeritageExperience /></Suspense></DeferredMount>
    </section>
  </PageLayout>;
}
const CONTACT_HANDLE = "Atapm1390";

function WhatsAppContactCard() {
  const [copyStatus, setCopyStatus] = useState("");
  const copyHandle = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(CONTACT_HANDLE);
      setCopyStatus(tr("شناسه کپی شد.", "ID copied."));
    } catch {
      setCopyStatus(tr("کپی خودکار در دسترس نیست؛ شناسه را انتخاب و کپی کن.", "Copy is unavailable; select and copy the ID above."));
    }
  };

  return <article className="multipage-card contact-channel-card">
    <span className="contact-channel-icon" aria-hidden="true"><MessageCircle /></span>
    <h3>WhatsApp</h3>
    <p className="muted text-sm leading-7">{tr("برای حفظ نشانی درست، شناسه را کپی کن؛ لینک مستقیم واتساپ به شمارهٔ تلفن نیاز دارد.", "Copy the handle here; a direct WhatsApp chat link requires a phone number.")}</p>
    <p className="contact-channel-handle" dir="ltr">{CONTACT_HANDLE}</p>
    <button type="button" className="multipage-link multipage-link-secondary contact-copy-button" onClick={copyHandle}>
      <Copy aria-hidden="true" className="h-4 w-4" />
      {tr("کپی شناسه", "Copy ID")}
    </button>
    <span className="contact-copy-status" aria-live="polite" role="status">{copyStatus}</span>
  </article>;
}

function ContactPage() {
  return <PageLayout>
    <PageIntro
      eyebrow={tr("اطلاعات تماس", "CONTACT")}
      title={tr("ارتباط با عطاویژن", "Contact AtaVision")}
      description={tr(
        "برای پرسش دربارهٔ پروژه، پیشنهاد یا گزارش خطا از ایمیل یا شناسه‌های پیام‌رسان عطاویژن استفاده کن. ایمیل در برنامهٔ دستگاهت باز می‌شود؛ این سایت فرم ارسال پیام ندارد.",
        "For questions about the project, suggestions, or error reports, use AtaVision's email address or messaging profiles. Email opens in your app; this site does not host a message form."
      )}
    />

    <section className="grid gap-4 lg:grid-cols-[1.15fr_.85fr]" aria-labelledby="contact-email-heading">
      <div className="multipage-contact-card">
        <div className="multipage-contact-icon"><Mail aria-hidden="true" /></div>
        <div>
          <p className="multipage-eyebrow">{tr("ایمیل عمومی", "PUBLIC EMAIL")}</p>
          <h2 id="contact-email-heading" className="mt-2">{tr("پیام خود را مستقیم بفرست", "Write to AtaVision directly")}</h2>
          <p className="muted mt-2 leading-8">{tr("برای پرسش‌های مربوط به ابزار، پیشنهادهای بهبود یا گزارش خطای محتوایی، از نشانی عمومی زیر استفاده کن.", "Use this public address for questions about the tool, improvement suggestions, or content corrections.")}</p>
          <a className="multipage-link multipage-link-primary mt-5" href={`mailto:${CONTACT_EMAIL}`} aria-label={tr(`ارسال ایمیل به ${CONTACT_EMAIL}`, `Email ${CONTACT_EMAIL}`)}>
            <Mail aria-hidden="true" className="h-4 w-4" />
            {tr("ارسال ایمیل", "Send an email")}
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          </a>
          <p className="mt-3 font-mono text-sm font-bold" dir="ltr"><a className="break-all underline decoration-brand-500/40 underline-offset-4 hover:decoration-brand-500" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
        </div>
      </div>

      <aside className="multipage-feature-panel">
        <ShieldCheck aria-hidden="true" className="h-6 w-6 text-brand-600 dark:text-accent-300" />
        <h2>{tr("شفافیت و حریم خصوصی", "Privacy and expectations")}</h2>
        <p className="muted leading-8">{tr("پیوندهای ایمیل و پیام‌رسان، سرویس مربوطه را باز می‌کنند؛ ارسال پیام با انتخاب خودت انجام می‌شود. عطاویژن در این صفحه فرم یا ذخیره‌سازی پیام ندارد و زمان پاسخ‌گویی مشخصی وعده داده نمی‌شود.", "Email and messaging links open the relevant service; you choose whether to send a message. AtaVision does not provide a message form or store messages on this page, and no response time is promised.")}</p>
        <p className="muted text-sm leading-7">{tr("ارسال ایمیل از طریق ارائه‌دهندهٔ ایمیل خودت انجام می‌شود و تابع شرایط همان سرویس است.", "Email is sent through your own email provider and is subject to that service's terms.")}</p>
      </aside>
    </section>

    <section className="multipage-home-block" aria-labelledby="contact-messaging-heading">
      <div className="mb-5 max-w-3xl">
        <p className="multipage-eyebrow"><MessageCircle aria-hidden="true" />{tr("پیام‌رسان‌ها", "MESSAGING APPS")}</p>
        <h2 id="contact-messaging-heading" className="mt-3 text-2xl font-black">{tr("با شناسهٔ عطاویژن در ارتباط باش", "Find AtaVision on messaging apps")}</h2>
        <p className="muted mt-2 leading-8">{tr("شناسهٔ عمومی در تلگرام، روبیکا، بله و شاد یکسان است. برای واتساپ شناسه را کپی کن؛ لینک مستقیم چت به شمارهٔ تلفن نیاز دارد.", "The public handle is the same on Telegram, Rubika, Bale, and Shad. Copy the ID for WhatsApp; a direct chat link requires a phone number.")}</p>
      </div>
      <div className="contact-channel-grid">
        {[
          { name: "Telegram", href: `https://t.me/${CONTACT_HANDLE}`, Icon: Send, faDescription: "گفت‌وگو در تلگرام", enDescription: "Open Telegram chat" },
          { name: "Rubika", href: `https://rubika.ir/${CONTACT_HANDLE}`, Icon: MessagesSquare, faDescription: "گفت‌وگو در روبیکا", enDescription: "Open Rubika profile" },
          { name: "Bale", href: `https://ble.ir/${CONTACT_HANDLE}`, Icon: MessageSquareText, faDescription: "گفت‌وگو در بله", enDescription: "Open Bale profile" },
          { name: "Shad", href: `https://shad.ir/${CONTACT_HANDLE}`, Icon: GraduationCap, faDescription: "گفت‌وگو در شاد", enDescription: "Open Shad profile" },
        ].map(({ name, href, Icon, faDescription, enDescription }) => <a key={name} className="multipage-card contact-channel-card" href={href} target="_blank" rel="noopener noreferrer" aria-label={tr(`${faDescription} با شناسهٔ ${CONTACT_HANDLE}`, `${enDescription} for ${CONTACT_HANDLE}`)}>
          <span className="contact-channel-icon" aria-hidden="true"><Icon /></span>
          <h3>{name}</h3>
          <p className="muted text-sm leading-7">{tr("شناسهٔ عطاویژن", "AtaVision handle")}</p>
          <span className="contact-channel-handle" dir="ltr">{CONTACT_HANDLE}</span>
          <span className="contact-channel-action">{tr("بازکردن پیام‌رسان", "Open app")}<ArrowLeft aria-hidden="true" className="h-4 w-4" /></span>
        </a>)}
        <WhatsAppContactCard />
      </div>
    </section>

      <section className="multipage-home-block grid gap-5 lg:grid-cols-2">
        <div className="multipage-feature-panel">
          <h2>{tr("چه چیزهایی می‌توانی مطرح کنی؟", "What can you write about?")}</h2>
        <ul className="multipage-topic-list">
          <li>{tr("گزارش اشکال یا اشتباه محتوایی", "A bug report or content correction")}</li>
          <li>{tr("پیشنهاد برای بهبود تجربهٔ یادگیری", "A suggestion for improving the learning experience")}</li>
          <li>{tr("پرسش دربارهٔ امکانات فعلی پروژه", "A question about the project's current features")}</li>
        </ul>
      </div>
      <div className="multipage-feature-panel">
        <h2>{tr("مسیرهای دیگر سایت", "Explore the rest of the site")}</h2>
        <p className="muted leading-8">{tr("اگر دنبال ابزار یا منبع آموزشی هستی، از مسیرهای موجود در عطاویژن استفاده کن.", "If you are looking for a learning tool or resource, continue through AtaVision's existing sections.")}</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <PageLink href={pathFor("resources")} secondary>{tr("منابع آموزشی", "Learning resources")}</PageLink>
          <PageLink href={pathFor("home")} secondary>{tr("صفحهٔ اصلی", "Homepage")}</PageLink>
        </div>
      </div>
    </section>
  </PageLayout>;
}
function PhysicsOverviewPage() {
  return <PageLayout><PageIntro eyebrow={tr("سه مسیر آموزشی", "THREE GRADE PATHS")} title={tr("فیزیک دهم تا دوازدهم", "Physics for Grades 10–12")} description={tr("نقشهٔ فصل‌ها بر پایهٔ فهرست آموزشی عطاویژن تنظیم شده است. پایه را انتخاب کن تا فصل‌ها و پیوندهای موجود به مدل‌ها را ببینی.","Chapter maps follow the AtaVision curriculum outline. Choose a grade to browse its chapters and links to existing models.")} /><div className="grid gap-4 md:grid-cols-3">{([10,11,12] as const).map((grade) => <a className="multipage-card" href={gradePath(grade)} key={grade}><span className="multipage-card-number">{grade}</span><h2>{tr(`پایهٔ ${grade}`,`Grade ${grade}`)}</h2><p className="muted">{curriculum.filter((item)=>item.grade===grade).length} {tr("فصل در رشته‌های تجربی و ریاضی","chapters across the science and mathematics tracks")}</p><span className="multipage-card-action">{tr("بازکردن نقشهٔ پایه","Open grade map")}<ArrowLeft aria-hidden="true"/></span></a>)}</div></PageLayout>;
}

function PagesDirectoryPage() {
  const language = english() ? "en" : "fa";
  const readFilters = () => {
    const params = new URLSearchParams(window.location.search);
    const group = pageJourneys.some((item) => item.id === params.get("group")) ? params.get("group")! : "all";
    return { query: params.get("q") ?? "", group };
  };
  const initialFilters = readFilters();
  const [query, setQuery] = useState(initialFilters.query);
  const [selectedGroup, setSelectedGroup] = useState(initialFilters.group);
  const normalizedQuery = normalizeSearch(query);
  const filteredGroups = useMemo(() => pageJourneys
    .filter((group) => selectedGroup === "all" || group.id === selectedGroup)
    .map((group) => ({
      ...group,
      items: group.keys
        .map((key) => routes.find((route) => route.key === key))
        .filter((route) => route !== undefined)
        .filter((route) => !normalizedQuery || normalizeSearch(`${route.title.fa} ${route.title.en} ${route.description.fa} ${route.description.en} ${route.key}`).includes(normalizedQuery)),
    }))
    .filter((group) => group.items.length > 0), [normalizedQuery, selectedGroup]);
  const resultCount = filteredGroups.reduce((total, group) => total + group.items.length, 0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (query.trim()) params.set("q", query.trim()); else params.delete("q");
    if (selectedGroup === "all") params.delete("group"); else params.set("group", selectedGroup);
    const search = params.toString();
    const nextUrl = `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`;
    window.history.replaceState(window.history.state, "", nextUrl);
  }, [query, selectedGroup]);

  useEffect(() => {
    const syncFilters = () => {
      const filters = readFilters();
      setQuery(filters.query);
      setSelectedGroup(filters.group);
    };
    window.addEventListener("popstate", syncFilters);
    return () => window.removeEventListener("popstate", syncFilters);
  }, []);

  useEffect(() => {
    const targetId = window.location.hash.slice(1);
    if (!targetId.startsWith("directory-")) return;
    const frame = window.requestAnimationFrame(() => document.getElementById(targetId)?.scrollIntoView({ block: "start" }));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const clearFilters = () => { setQuery(""); setSelectedGroup("all"); };
  return <PageLayout>
    <PageIntro eyebrow={tr("مرکز ناوبری عطاویژن", "ATAVISION SITE DIRECTORY")} title={tr("همهٔ صفحه‌ها، یک‌جا", "Every page, in one place")} description={tr("مسیرها را بر اساس موضوع پیدا کن یا عنوان و توضیحاتشان را جست‌وجو کن. فیلترها در نشانی صفحه ذخیره می‌شوند و قابل اشتراک‌گذاری‌اند.", "Browse by topic or search page titles and descriptions. Your filters are reflected in the URL, so a tailored directory can be shared.")} />
    <section className="multipage-directory-controls" aria-label={tr("جست‌وجو و فیلتر صفحه‌ها", "Search and filter pages")}>
      <label className="multipage-directory-search">
        <Search aria-hidden="true" />
        <span className="sr-only">{tr("جست‌وجو در همهٔ صفحه‌ها", "Search all pages")}</span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={tr("مثلاً پایهٔ یازدهم، آزمایشگاه یا فرمول…", "Try Grade 11, laboratory, or formulas…")} autoComplete="off" />
        {query && <button type="button" onClick={() => setQuery("")} aria-label={tr("پاک‌کردن جست‌وجو", "Clear search")}><X aria-hidden="true" /></button>}
      </label>
      <div className="multipage-directory-filters" role="group" aria-label={tr("گروه صفحه‌ها", "Page categories")}>
        <button type="button" aria-pressed={selectedGroup === "all"} onClick={() => setSelectedGroup("all")}>{tr("همه", "All")} <span>{routes.length}</span></button>
        {pageJourneys.map((group) => <button type="button" key={group.id} aria-pressed={selectedGroup === group.id} onClick={() => setSelectedGroup(group.id)}>{language === "en" ? group.en : group.fa}<span>{group.keys.length}</span></button>)}
      </div>
      <p className="multipage-directory-count" role="status" aria-live="polite" aria-atomic="true">{tr(`${resultCount} صفحه از ${routes.length} صفحه`, `${resultCount} of ${routes.length} pages`)}{query && <> · {tr("جست‌وجو:", "Search:")} <b>{query}</b></>}</p>
    </section>
    {filteredGroups.length ? filteredGroups.map((group) => <section id={`directory-${group.id}`} key={group.id} className="multipage-home-block multipage-directory-group" aria-labelledby={`page-directory-${group.id}`}>
      <div className="multipage-directory-heading"><h2 id={`page-directory-${group.id}`}>{language === "en" ? group.en : group.fa}</h2><span>{group.items.length} {tr("صفحه", "pages")}</span></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {group.items.map((route) => <a key={route.key} href={pathFor(route.key)} className="multipage-card multipage-directory-card">
          <span className="multipage-directory-tag">{language === "en" ? group.en : group.fa}</span>
          <h3>{route.title[language]}</h3>
          <p className="muted">{route.description[language]}</p>
          <span className="multipage-card-action">{tr("رفتن به صفحه", "Open page")}<ArrowUpRight aria-hidden="true" /></span>
        </a>)}
      </div>
    </section>) : <div className="multipage-directory-empty" role="status"><Search aria-hidden="true" /><h2>{tr("صفحه‌ای پیدا نشد", "No pages found")}</h2><p>{tr("عبارت دیگری بنویس یا فیلتر گروه را تغییر بده.", "Try another search or change the category filter.")}</p><button type="button" onClick={clearFilters}>{tr("پاک‌کردن فیلترها", "Clear filters")}</button></div>}
  </PageLayout>;
}

function NotFoundPage() {
  return <PageLayout><PageIntro eyebrow={tr("مسیر پیدا نشد", "PAGE NOT FOUND")} title={tr("این نشانی در نقشه نیست", "This page is not on the map")} description={tr("ممکن است نشانی جابه‌جا شده باشد. از صفحهٔ اصلی یا فهرست کامل صفحه‌ها مسیر دیگری پیدا کن.","This address may have moved. Continue from the homepage or browse the complete page directory.")} /><ErrorTelevision kind="not-found" /><div className="flex flex-wrap gap-3"><PageLink href={pathFor("home")}>{tr("رفتن به صفحهٔ اصلی", "Go to homepage")}</PageLink><PageLink href={pathFor("pages")} secondary>{tr("دیدن همهٔ صفحه‌ها", "Browse all pages")}</PageLink></div></PageLayout>;
}

export function RouteContent({ pageKey }: { pageKey: PageKey | null }) {
  if (!pageKey) return <NotFoundPage />;
  if (pageKey === "home") return <HomePage />;
  if (pageKey === "physics") return <PhysicsOverviewPage />;
  if (pageKey === "grade-10") return <GradePage grade={10} />;
  if (pageKey === "grade-11") return <GradePage grade={11} />;
  if (pageKey === "grade-12") return <GradePage grade={12} />;
  if (pageKey === "laboratory") return <LaboratoryPage />;
  if (pageKey === "exams") return <ExamsPage />;
  if (pageKey === "formulas") return <FormulaPage />;
  if (pageKey === "resources") return <ResourcesPage />;
  if (pageKey === "pages") return <PagesDirectoryPage />;
  if (pageKey === "about") return <AboutPage />;
  if (pageKey === "contact") return <ContactPage />;
  return <PhysicsOverviewPage />;
}
