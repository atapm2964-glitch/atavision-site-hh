import { ArrowLeft, BookOpen, ChevronDown, Search, X } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Container, SectionHeading, Spot } from "./ui";
import { fa } from "../data";
import { curriculum, type CurriculumChapter } from "../curriculum";
import { cn } from "../utils/cn";
import { isEnglish, tr } from "../utils/i18n";
import { LotusOrnament } from "./HeritageAssets";
import {
  CHAPTER_PROGRESS_STORAGE_KEY,
  parseChapterProgress,
  serializeChapterProgress,
  type ChapterProgressMap,
  type ChapterProgressStatus,
} from "../utils/chapter-progress.mjs";
import { normalizeSearch } from "../utils/search.mjs";

type TrackFilter = "all" | CurriculumChapter["track"];
type GradeFilter = "all" | CurriculumChapter["grade"];
type ProgressFilter = "all" | "not-started" | ChapterProgressStatus;

const chapterIds = new Set(curriculum.map(({ id }) => id));
const chapterSearchTextById = new Map(curriculum.map((chapter) => {
  const trackTerms = chapter.track === "science" ? "علوم تجربی Science" : "ریاضی‌فیزیک Mathematics";
  const gradeFa = chapter.grade === 10 ? "دهم" : chapter.grade === 11 ? "یازدهم" : "دوازدهم";
  return [chapter.id, normalizeSearch([
    chapter.titleFa, chapter.titleEn, ...chapter.scopeFa, ...chapter.scopeEn,
    trackTerms, gradeFa, `پایهٔ ${chapter.grade}`, `Grade ${chapter.grade}`, chapter.grade,
  ].join(" "))] as const;
}));
const progressFilters: { id: ProgressFilter; label: string }[] = [
  { id: "all", label: tr("همهٔ وضعیت‌ها", "All progress") },
  { id: "not-started", label: tr("شروع‌نشده", "Not started") },
  { id: "in-progress", label: tr("در حال مطالعه", "In progress") },
  { id: "reviewed", label: tr("مرور‌شده", "Reviewed") },
];

function readChapterProgress(): ChapterProgressMap {
  if (typeof window === "undefined") return {};
  try {
    return parseChapterProgress(window.localStorage.getItem(CHAPTER_PROGRESS_STORAGE_KEY), chapterIds);
  } catch {
    return {};
  }
}

const trackFilters: { id: TrackFilter; label: string }[] = [
  { id: "all", label: tr("هر دو رشته", "Both tracks") },
  { id: "science", label: tr("علوم تجربی", "Science") },
  { id: "math", label: tr("ریاضی‌فیزیک", "Mathematics") },
];
const gradeFilters: { id: GradeFilter; label: string }[] = [
  { id: "all", label: tr("همهٔ پایه‌ها", "All grades") },
  { id: 10, label: tr("دهم", "Grade 10") },
  { id: 11, label: tr("یازدهم", "Grade 11") },
  { id: 12, label: tr("دوازدهم", "Grade 12") },
];
const labLabels: Record<string, { fa: string; en: string }> = {
  density: { fa: "چگالی", en: "Density" },
  converter: { fa: "تبدیل یکا", en: "Unit converter" },
  newton: { fa: "قانون دوم نیوتون", en: "Newton’s second law" },
  projectile: { fa: "پرتابه", en: "Projectile motion" },
  pendulum: { fa: "آونگ", en: "Pendulum" },
  wave: { fa: "موج", en: "Wave" },
  optics: { fa: "بازتاب نور", en: "Light reflection" },
  coulomb: { fa: "نیروی کولن", en: "Coulomb force" },
  ohm: { fa: "قانون اهم", en: "Ohm’s law" },
};

export default function Chapters() {
  const [track, setTrack] = useState<TrackFilter>("all");
  const [grade, setGrade] = useState<GradeFilter>("all");
  const [progressFilter, setProgressFilter] = useState<ProgressFilter>("all");
  const [progress, setProgress] = useState<ChapterProgressMap>(readChapterProgress);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const searchRef = useRef<HTMLInputElement>(null);
  const progressCounts = useMemo(() => curriculum.reduce((counts, chapter) => {
    const status = progress[chapter.id] ?? "not-started";
    counts[status] += 1;
    return counts;
  }, { "not-started": 0, "in-progress": 0, reviewed: 0 }), [progress]);
  const studiedCount = progressCounts["in-progress"] + progressCounts.reviewed;
  const studyPercent = Math.round(studiedCount / curriculum.length * 100);
  const list = useMemo(() => {
    const term = normalizeSearch(deferredQuery);
    return curriculum.filter((chapter) => {
      const chapterStatus = progress[chapter.id] ?? "not-started";
      const searchText = chapterSearchTextById.get(chapter.id) ?? "";
      return (track === "all" || chapter.track === track)
        && (grade === "all" || chapter.grade === grade)
        && (progressFilter === "all" || chapterStatus === progressFilter)
        && (!term || searchText.includes(term));
    });
  }, [deferredQuery, grade, progress, progressFilter, track]);

  useEffect(() => {
    try {
      if (Object.keys(progress).length) {
        window.localStorage.setItem(CHAPTER_PROGRESS_STORAGE_KEY, serializeChapterProgress(progress, chapterIds));
      } else {
        window.localStorage.removeItem(CHAPTER_PROGRESS_STORAGE_KEY);
      }
    } catch {
      // Progress remains available in this tab if browser storage is blocked.
    }
  }, [progress]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== CHAPTER_PROGRESS_STORAGE_KEY && event.key !== null) return;
      setProgress(parseChapterProgress(event.newValue, chapterIds));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    const onSearchChapter = (event: Event) => {
      const term = (event as CustomEvent<string>).detail;
      if (!term) return;
      setTrack("all");
      setGrade("all");
      setProgressFilter("all");
      setQuery(term);
      requestAnimationFrame(() => searchRef.current?.focus({ preventScroll: true }));
    };
    window.addEventListener("atavision:search-chapter", onSearchChapter);
    return () => window.removeEventListener("atavision:search-chapter", onSearchChapter);
  }, []);

  const setChapterStatus = (chapterId: string, status: ProgressFilter) => {
    setProgress((current) => {
      const next = { ...current };
      if (status === "all" || status === "not-started") delete next[chapterId];
      else next[chapterId] = status;
      return next;
    });
  };

  return (
    <Container id="chapters" className="scroll-mt-24">
      <SectionHeading
        eyebrow={tr("فیزیک · پایه‌های دهم تا دوازدهم", "PHYSICS · GRADES 10–12")}
        title={<>{tr("نقشهٔ کامل فصل‌ها", "Complete chapter map")} <span className="gradient-text">{tr("در یک‌جا", "in one place")}</span></>}
        desc={tr(
          "نام فصل‌ها و ریزموضوع‌ها از فهرست آموزشی رسمی ۸۸.۰.۰.۱۳ آمده‌اند؛ این فهرست نقشهٔ مطالعه است، نه درس‌نامهٔ کامل یا تضمین انطباق با چاپ تازه‌تر کتاب‌ها.",
          "Chapter names and topic outlines follow the official 88.0.0.13 curriculum outline. This is a study map, not a complete textbook or a guarantee about later editions."
        )}
      />

      <section className="card mx-auto mb-5 max-w-3xl rounded-2xl p-4 sm:p-5" aria-labelledby="chapter-progress-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 id="chapter-progress-title" className="font-black">{tr("پیشرفت مرور فصل‌ها", "Chapter review progress")}</h3>
            <p className="muted mt-1 text-xs leading-6">{tr("وضعیت‌ها فقط در این مرورگر ذخیره می‌شوند و بین زبانه‌های همین دستگاه همگام‌اند.", "Progress is saved in this browser and synchronized across tabs on this device.")}</p>
          </div>
          <div className="text-end">
            <strong className="text-2xl font-black text-brand-600 dark:text-brand-300" aria-label={tr(`${fa(studiedCount, 0)} از ${fa(curriculum.length, 0)} فصل`, `${studiedCount} of ${curriculum.length} chapters`)}>{fa(studyPercent, 0)}٪</strong>
            <span className="muted ms-2 text-xs">{tr("ثبت‌شده", "tracked")}</span>
          </div>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-brand-500/10" role="progressbar" aria-label={tr("پیشرفت وضعیت فصل‌ها", "Chapter progress")} aria-valuemin={0} aria-valuemax={curriculum.length} aria-valuenow={studiedCount} aria-valuetext={tr(`${fa(studiedCount, 0)} از ${fa(curriculum.length, 0)} فصل در حال مطالعه یا مرور شده`, `${studiedCount} of ${curriculum.length} chapters in progress or reviewed`)}>
          <div className="h-full rounded-full bg-gradient-to-r from-brand-600 to-accent-500 transition-[width] duration-500" style={{ width: `${studyPercent}%` }} />
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <span className="muted">{tr("شروع‌نشده", "Not started")}: <b>{fa(progressCounts["not-started"], 0)}</b></span>
          <span className="text-brand-600 dark:text-brand-300">{tr("در حال مطالعه", "In progress")}: <b>{fa(progressCounts["in-progress"], 0)}</b></span>
          <span className="text-accent-700 dark:text-accent-300">{tr("مرورشده", "Reviewed")}: <b>{fa(progressCounts.reviewed, 0)}</b></span>
        </div>
      </section>

      <div className="mx-auto mb-4 w-full max-w-xl">
        <label htmlFor="chapter-search" className="sr-only">{tr("جست‌وجو در فصل‌ها", "Search chapters")}</label>
        <div className="card flex items-center gap-3 rounded-2xl px-4 py-3 focus-within:ring-2 focus-within:ring-brand-500/60">
          <Search aria-hidden="true" className="muted h-5 w-5 shrink-0" />
          <input
            ref={searchRef}
            id="chapter-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={tr("جست‌وجوی فصل، مبحث یا رشته…", "Search chapters, topics, or tracks…")}
            dir={isEnglish() ? "ltr" : "rtl"}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:opacity-70"
          />
          {query && <button type="button" onClick={() => setQuery("")} aria-label={tr("پاک‌کردن جست‌وجو", "Clear search")} className="muted rounded-lg p-1 transition hover:text-current"><X aria-hidden="true" className="h-4 w-4" /></button>}
        </div>
      </div>

      <div className="mx-auto mb-3 flex w-fit max-w-full flex-wrap justify-center gap-1.5 rounded-2xl border p-1.5 hairline" style={{ background: "var(--card)" }} role="group" aria-label={tr("فیلتر فصل‌ها بر اساس پایه", "Filter chapters by grade")}>
        {gradeFilters.map((option) => <button key={option.id} type="button" aria-pressed={grade === option.id} onClick={() => setGrade(option.id)} className={cn("rounded-xl px-4 py-2 text-sm font-bold transition-colors", grade === option.id ? "bg-brand-600 text-white shadow-sm" : "muted hover:text-current")}>{option.label}</button>)}
      </div>
      <div className="mx-auto mb-3 flex w-fit max-w-full flex-wrap justify-center gap-1.5 rounded-2xl border p-1.5 hairline" style={{ background: "var(--card)" }} role="group" aria-label={tr("فیلتر فصل‌ها بر اساس رشته", "Filter chapters by study track")}>
        {trackFilters.map((option) => <button key={option.id} type="button" aria-pressed={track === option.id} onClick={() => setTrack(option.id)} className={cn("rounded-xl px-4 py-2 text-sm font-bold transition-colors", track === option.id ? "bg-brand-600 text-white shadow-sm" : "muted hover:text-current")}>{option.label}</button>)}
      </div>
      <div className="mx-auto mb-4 flex w-fit max-w-full flex-wrap justify-center gap-1.5 rounded-2xl border p-1.5 hairline" style={{ background: "var(--card)" }} role="group" aria-label={tr("فیلتر فصل‌ها بر اساس وضعیت مطالعه", "Filter chapters by study progress")}>
        {progressFilters.map((option) => {
          const count = option.id === "all" ? curriculum.length : progressCounts[option.id];
          return <button key={option.id} type="button" aria-pressed={progressFilter === option.id} onClick={() => setProgressFilter(option.id)} className={cn("rounded-xl px-3 py-2 text-xs font-bold transition-colors sm:text-sm", progressFilter === option.id ? "bg-brand-600 text-white shadow-sm" : "muted hover:text-current")}>{option.label}<span className="ms-1 opacity-75">{fa(count, 0)}</span></button>;
        })}
      </div>
      <p className="muted mb-5 text-center text-sm" role="status" aria-live="polite" aria-atomic="true">
        {fa(list.length, 0)} {tr("فصل نمایش داده می‌شود", "chapters shown")}
      </p>

      {list.length ? (
        <div id="chapter-list" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((chapter) => {
            const title = isEnglish() ? chapter.titleEn : chapter.titleFa;
            const scope = isEnglish() ? chapter.scopeEn : chapter.scopeFa;
            const trackLabel = chapter.track === "science" ? trackFilters[1].label : trackFilters[2].label;
            const status = progress[chapter.id] ?? "not-started";
            const statusId = `chapter-status-${chapter.id}`;
            const topicId = `chapter-topics-${chapter.id}`;
            return (
              <article id={chapter.id} key={chapter.id} className="scroll-mt-28">
                <Spot className="h-full rounded-3xl p-5 md:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="chapter-icon-frame flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500/20 to-accent-500/20 text-brand-600 dark:text-accent-300">
                      <LotusOrnament className="chapter-icon-rosette" />
                      <BookOpen aria-hidden="true" className="relative z-[1] h-5 w-5" strokeWidth={1.7} />
                    </div>
                    <span className="rounded-full bg-brand-500/10 px-3 py-1 text-xs font-bold text-brand-600 dark:text-brand-300">{tr(`پایهٔ ${chapter.grade}`, `Grade ${chapter.grade}`)} · {trackLabel}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-black leading-8">{title}</h3>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-brand-500/5 p-2.5">
                    <label htmlFor={statusId} className="text-xs font-bold">{tr("وضعیت مرور", "Review status")}</label>
                    <select id={statusId} value={status} onChange={(event) => setChapterStatus(chapter.id, event.target.value as ProgressFilter)} aria-label={tr(`وضعیت مطالعهٔ ${title}`, `Study status for ${title}`)} className="min-h-10 max-w-full rounded-lg border bg-transparent px-2 text-xs font-bold hairline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500">
                      <option value="not-started">{tr("شروع‌نشده", "Not started")}</option>
                      <option value="in-progress">{tr("در حال مطالعه", "In progress")}</option>
                      <option value="reviewed">{tr("مرورشده", "Reviewed")}</option>
                    </select>
                  </div>
                  <details className="group mt-3 border-t pt-3 hairline">
                    <summary aria-controls={topicId} className="flex cursor-pointer list-none items-center justify-between gap-3 py-1 text-sm font-bold marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500">
                      <span>{tr("ریزموضوع‌ها", "Topics")} · {fa(scope.length, 0)}</span>
                      <ChevronDown aria-hidden="true" className="h-4 w-4 transition-transform group-open:rotate-180" />
                    </summary>
                    <ul id={topicId} className="muted mt-2 grid gap-1 text-sm leading-7">
                      {scope.map((topic) => <li key={topic}>· {topic}</li>)}
                    </ul>
                  </details>
                  {chapter.experiments.length > 0 && <div className="mt-4 flex flex-wrap gap-2 border-t pt-3 hairline">
                    {chapter.experiments.map((id) => {
                      const label = labLabels[id];
                      if (!label) return null;
                      return <a key={id} href="#lab" onClick={() => window.dispatchEvent(new CustomEvent("atavision:open-lab", { detail: id }))} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold text-brand-600 transition hover:bg-brand-500/10 dark:text-brand-300">{tr(`مدل ${label.fa}`, `${label.en} model`)}<ArrowLeft aria-hidden="true" className={cn("h-3.5 w-3.5", isEnglish() && "rotate-180")} /></a>;
                    })}
                  </div>}
                </Spot>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="card rounded-3xl px-6 py-10 text-center" role="status">
          <p className="text-lg font-bold">{tr("موردی پیدا نشد", "No matching chapters")}</p>
          <p className="muted mt-2 text-sm">{tr("عبارت یا فیلتر دیگری را انتخاب کن.", "Try another search term or filter.")}</p>
          <button type="button" onClick={() => { setQuery(""); setGrade("all"); setTrack("all"); }} className="mt-4 rounded-xl px-4 py-2 font-bold text-brand-600 hover:bg-brand-500/10 dark:text-accent-300">{tr("پاک‌کردن فیلترها", "Clear filters")}</button>
        </div>
      )}
    </Container>
  );
}
