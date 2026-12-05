import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Container, handleTabKeyDown, SectionHeading, Spot } from "./ui";
import { chapters, fa, type Track } from "../data";
import { cn } from "../utils/cn";

const filters: { id: "all" | Track; label: string }[] = [
  { id: "all", label: "همه" },
  { id: "tajrobi", label: "علوم تجربی" },
  { id: "riazi", label: "ریاضی‌فیزیک" },
];

export default function Chapters() {
  const [f, setF] = useState<"all" | Track>("all");
  const list = chapters.filter((c) => f === "all" || c.track === f);

  return (
    <Container id="chapters">
      <SectionHeading
        eyebrow="PHYSICS · GRADES 10–12"
        title={
          <>
            نمونه‌هایی از <span className="gradient-text">فصل‌ها</span>
          </>
        }
        desc="فصل‌های علوم تجربی و ریاضی‌فیزیک پایه‌های دهم تا دوازدهم."
      />

      <LayoutGroup id="chapter-filter">
        <div className="mx-auto mb-10 flex w-fit gap-1.5 rounded-2xl border p-1.5 hairline" style={{ background: "var(--card)" }} role="tablist" aria-label="رشتهٔ تحصیلی" aria-orientation="horizontal">
          {filters.map((x) => (
            <button
              key={x.id}
              id={`chapter-tab-${x.id}`}
              type="button"
              role="tab"
              aria-controls="chapter-panel"
              aria-selected={f === x.id}
              tabIndex={f === x.id ? 0 : -1}
              onKeyDown={(event) => handleTabKeyDown(event, f, filters.map((filter) => filter.id), setF)}
              onClick={() => setF(x.id)}
              className={cn("relative rounded-xl px-5 py-2.5 text-sm font-bold transition-colors", f === x.id ? "text-white" : "muted hover:text-current")}
            >
              {f === x.id && (
                <motion.span layoutId="chapter-pill" className="absolute inset-0 rounded-xl bg-gradient-to-l from-brand-600 to-accent-500 shadow-lg shadow-brand-500/30" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
              )}
              <span className="relative">{x.label}</span>
            </button>
          ))}
        </div>
      </LayoutGroup>

      <motion.div
        id="chapter-panel"
        role="tabpanel"
        aria-labelledby={`chapter-tab-${f}`}
        tabIndex={0}
        layout
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        <AnimatePresence mode="popLayout">
          {list.map((c) => {
            const Icon = c.icon;
            return (
              <motion.div
                layout
                key={c.title}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <Spot as="article" className="group flex h-full flex-col rounded-3xl p-6 hover:-translate-y-1.5">
                  <div className="mb-5 flex items-start justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500/20 to-accent-500/20 text-brand-600 transition duration-500 group-hover:scale-110 group-hover:rotate-6 dark:text-accent-300">
                      <Icon className="h-7 w-7" strokeWidth={1.7} />
                    </div>
                    <span className="gradient-text select-none text-5xl font-black opacity-40">{fa(c.gradeNo, 0)}</span>
                  </div>
                  <div className="mb-3 w-fit rounded-full bg-brand-500/10 px-3 py-1 text-xs font-bold text-brand-600 dark:text-brand-300">{c.grade}</div>
                  <h3 className="text-xl font-black leading-8">{c.title}</h3>
                  <p className="muted mt-2 flex-1 text-sm leading-8">{c.desc}</p>
                  <div className="mt-5 flex items-center justify-between border-t pt-4 hairline">
                    <code className="muted font-mono text-xs" dir="ltr">{c.formula}</code>
                    <a href="#download" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 transition-all group-hover:gap-2.5 dark:text-accent-400">
                      انتخاب نسخهٔ برنامه
                      <ArrowLeft className="h-4 w-4" />
                    </a>
                  </div>
                </Spot>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </Container>
  );
}
