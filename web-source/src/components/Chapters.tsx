import { AnimatePresence, m as mComponent } from "motion/react";
import { ArrowLeft, Search, X } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Container, SectionHeading, Spot } from "./ui";
import { chapters, fa, type Track } from "../data";
import { cn } from "../utils/cn";
import { isEnglish, tr } from "../utils/i18n";
import { pathFor } from "../routing";
import { LotusOrnament } from "./HeritageAssets";

const normalizeSearch = (value: string) => value
  .normalize("NFKC")
  .replace(/[يى]/g, "ی")
  .replace(/ك/g, "ک")
  .replace(/[\u064B-\u065F\u0670]/g, "")
  .toLocaleLowerCase()
  .trim();

const chapterSearchText = new Map(chapters.map((chapter) => [
  chapter,
  normalizeSearch([chapter.grade, chapter.title, chapter.desc, chapter.formula].join(" ")),
] as const));

const filters: { id: "all" | Track; label: string }[] = [
  { id: "all", label: tr("همه", "All") },
  { id: "tajrobi", label: tr("علوم تجربی", "Science") },
  { id: "riazi", label: tr("ریاضی‌فیزیک", "Mathematics") },
];

export default function Chapters() {
  const [f, setF] = useState<"all" | Track>("all");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const searchRef = useRef<HTMLInputElement>(null);
  const activeFilter = filters.find((filter) => filter.id === f)?.label ?? tr("همه", "All");
  const list = useMemo(() => {
    const term = normalizeSearch(deferredQuery);
    return chapters.filter((chapter) =>
      (f === "all" || chapter.track === f)
      && (!term || (chapterSearchText.get(chapter) ?? "").includes(term))
    );
  }, [f, deferredQuery]);

  useEffect(() => {
    const onSearchChapter = (event: Event) => {
      const term = (event as CustomEvent<string>).detail;
      if (!term) return;
      setF("all");
      setQuery(term);
      requestAnimationFrame(() => searchRef.current?.focus({ preventScroll: true }));
    };
    window.addEventListener("atavision:search-chapter", onSearchChapter);
    return () => window.removeEventListener("atavision:search-chapter", onSearchChapter);
  }, []);

  return (
    <Container id="chapters">
      <SectionHeading
        eyebrow={tr("فیزیک · پایه‌های دهم تا دوازدهم", "PHYSICS · GRADES 10–12")}
        title={
          <>
            {tr("نمونه‌هایی از ", "Explore selected ")}<span className="gradient-text">{tr("فصل‌ها", "chapters")}</span>
          </>
        }
        desc={tr("فصل‌های علوم تجربی و ریاضی‌فیزیک پایه‌های دهم تا دوازدهم.", "Selected physics topics for grades 10–12 across the science and mathematics tracks.")}
      />

      <div className="mx-auto mb-5 w-full max-w-xl">
        <label htmlFor="chapter-search" className="sr-only">{tr("جست‌وجو در فصل‌ها", "Search chapters")}</label>
        <div className="card flex items-center gap-3 rounded-2xl px-4 py-3 focus-within:ring-2 focus-within:ring-brand-500/60">
          <Search aria-hidden="true" className="muted h-5 w-5 shrink-0" />
          <input
            ref={searchRef}
            id="chapter-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={tr("جست‌وجوی عنوان، مبحث یا فرمول…", "Search topics, titles, or formulas…")}
            dir={tr("rtl", "ltr")}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:opacity-70"
          />
          {query && <button type="button" onClick={() => setQuery("")} aria-label={tr("پاک‌کردن جست‌وجو", "Clear search")} className="muted rounded-lg p-1 transition hover:text-current"><X aria-hidden="true" className="h-4 w-4" /></button>}
        </div>
      </div>

      <div className="mx-auto mb-5 flex w-fit max-w-full gap-1.5 overflow-x-auto rounded-2xl border p-1.5 hairline" style={{ background: "var(--card)" }} role="group" aria-label={tr("فیلتر فصل‌ها بر اساس رشته", "Filter chapters by study track")}>
          {filters.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={f === x.id}
              aria-controls="chapter-list"
              onClick={() => setF(x.id)}
              className={cn("relative rounded-xl px-5 py-2.5 text-sm font-bold transition-colors", f === x.id ? "text-white" : "muted hover:text-current")}
            >
              {f === x.id && (
                <span aria-hidden="true" className="selection-lens-enter absolute inset-0 rounded-xl bg-gradient-to-l from-brand-600 to-accent-500 shadow-lg shadow-brand-500/30" />
              )}
              <span className="relative">{x.label}</span>
            </button>
          ))}
      </div>
      <p className="muted mb-5 text-center text-sm" role="status" aria-live="polite" aria-atomic="true">
        {activeFilter}: {fa(list.length, 0)} {tr("فصل نمایش داده می‌شود", "chapters shown")}
      </p>

      <div id="chapter-list" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence>
          {list.length === 0 ? (
            <mComponent.div key="no-results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card col-span-full rounded-3xl px-6 py-10 text-center">
              <p className="text-lg font-bold">{tr("موردی پیدا نشد", "No matching topics")}</p>
              <p className="muted mt-2 text-sm">{tr("عبارت دیگری را امتحان کن یا جست‌وجو را پاک کن.", "Try another term or clear your search.")}</p>
              <button type="button" onClick={() => { setQuery(""); setF("all"); }} className="mt-4 rounded-xl px-4 py-2 font-bold text-brand-600 hover:bg-brand-500/10 dark:text-accent-300">
                {tr("پاک‌کردن فیلترها", "Clear filters")}
              </button>
            </mComponent.div>
          ) : list.map((c) => {
            const Icon = c.icon;
            return (
              <mComponent.div
                key={c.title}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <Spot as="article" className="group flex h-full flex-col rounded-3xl p-6 hover:-translate-y-1.5">
                  <div className="mb-5 flex items-start justify-between">
                    <div className="chapter-icon-frame flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500/20 to-accent-500/20 text-brand-600 transition duration-500 group-hover:scale-110 group-hover:rotate-6 dark:text-accent-300">
                      <LotusOrnament className="chapter-icon-rosette" />
                      <Icon className="relative z-[1] h-7 w-7" strokeWidth={1.7} />
                    </div>
                    <span className="gradient-text select-none text-5xl font-black opacity-40">{fa(c.gradeNo, 0)}</span>
                  </div>
                  <div className="mb-3 w-fit rounded-full bg-brand-500/10 px-3 py-1 text-xs font-bold text-brand-600 dark:text-brand-300">{c.grade}</div>
                  <h3 className="text-xl font-black leading-8">{c.title}</h3>
                  <p className="muted mt-2 flex-1 text-sm leading-8">{c.desc}</p>
                  <div className="mt-5 flex items-center justify-between border-t pt-4 hairline">
                    <code className="muted font-mono text-xs" dir="ltr">{c.formula}</code>
                    <a href={pathFor("resources")} className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 transition-all group-hover:gap-2.5 dark:text-accent-400">
                      {tr("انتخاب نسخهٔ برنامه", "Choose a version")}
                      <ArrowLeft className={cn("h-4 w-4", isEnglish() && "rotate-180")} />
                    </a>
                  </div>
                </Spot>
              </mComponent.div>
            );
          })}
        </AnimatePresence>
      </div>
    </Container>
  );
}
