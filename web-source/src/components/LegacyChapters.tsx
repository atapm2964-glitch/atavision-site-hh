import { ArrowLeft, BookOpen, ChevronDown, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Container, SectionHeading, Spot } from "./ui";
import { fa } from "../data";
import { curriculum, type CurriculumChapter } from "../curriculum";
import { cn } from "../utils/cn";
import { isEnglish, tr } from "../utils/i18n";
import { LotusOrnament } from "./HeritageAssets";

type TrackFilter = "all" | CurriculumChapter["track"];
type GradeFilter = "all" | CurriculumChapter["grade"];

const normalizeSearch = (value: string) => value
  .normalize("NFKC")
  .replace(/[يى]/g, "ی")
  .replace(/ك/g, "ک")
  .replace(/[\u064B-\u065F\u0670]/g, "")
  .toLocaleLowerCase()
  .trim();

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
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const list = useMemo(() => {
    const term = normalizeSearch(query);
    return curriculum.filter((chapter) => {
      const title = isEnglish() ? chapter.titleEn : chapter.titleFa;
      const scope = isEnglish() ? chapter.scopeEn : chapter.scopeFa;
      const trackLabel = chapter.track === "science" ? trackFilters[1].label : trackFilters[2].label;
      return (track === "all" || chapter.track === track)
        && (grade === "all" || chapter.grade === grade)
        && (!term || normalizeSearch(`${title} ${scope.join(" ")} ${chapter.grade} ${trackLabel}`).includes(term));
    });
  }, [grade, query, track]);

  useEffect(() => {
    const onSearchChapter = (event: Event) => {
      const term = (event as CustomEvent<string>).detail;
      if (!term) return;
      setTrack("all");
      setGrade("all");
      setQuery(term);
      requestAnimationFrame(() => searchRef.current?.focus({ preventScroll: true }));
    };
    window.addEventListener("atavision:search-chapter", onSearchChapter);
    return () => window.removeEventListener("atavision:search-chapter", onSearchChapter);
  }, []);

  return (
    <Container id="chapters" className="scroll-mt-24">
      <SectionHeading
        eyebrow={tr("فیزیک · پایه‌های دهم تا دوازدهم", "PHYSICS · GRADES 10–12")}
        title={<>{tr("نقشهٔ کامل فصل‌ها", "Complete chapter map")} <span className="gradient-text">{tr("در یک‌جا", "in one place")}</span></>}
        desc={tr(
          "نام فصل‌ها و ریزموضوع‌ها از بستهٔ رسمی آفلاین ۸۸.۰.۰.۱۳ آمده‌اند؛ این فهرست نقشهٔ مطالعه است، نه درس‌نامهٔ کامل یا تضمین انطباق با چاپ تازه‌تر کتاب‌ها.",
          "Chapter names and topic outlines follow the official 88.0.0.13 offline package. This is a study map, not a complete textbook or a guarantee about later editions."
        )}
      />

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
      <div className="mx-auto mb-4 flex w-fit max-w-full flex-wrap justify-center gap-1.5 rounded-2xl border p-1.5 hairline" style={{ background: "var(--card)" }} role="group" aria-label={tr("فیلتر فصل‌ها بر اساس رشته", "Filter chapters by study track")}>
        {trackFilters.map((option) => <button key={option.id} type="button" aria-pressed={track === option.id} onClick={() => setTrack(option.id)} className={cn("rounded-xl px-4 py-2 text-sm font-bold transition-colors", track === option.id ? "bg-brand-600 text-white shadow-sm" : "muted hover:text-current")}>{option.label}</button>)}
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
