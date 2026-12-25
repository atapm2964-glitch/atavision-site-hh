import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Bookmark, BookmarkCheck, Search } from "lucide-react";
import { Container, Reveal, SectionHeading, Spot } from "./ui";
import CopyButton from "./CopyButton";
import { fa, formulas } from "../data";
import { cn } from "../utils/cn";
import { isEnglish, tr } from "../utils/i18n";
import { labPath } from "../routing";
import MathFormula from "./MathFormula";
import { formulaNotes } from "../formula-notes";

type Category = "all" | "motion" | "matter" | "electricity" | "waves" | "saved";
type Entry = { id: string; formula: string; category: Exclude<Category, "all" | "saved">; title: string; lab?: string };

const entries: Entry[] = [
  { id: "newton", formula: formulas[0], category: "motion", title: tr("قانون دوم نیوتن", "Newton's second law"), lab: "newton" },
  { id: "kinematics", formula: formulas[8], category: "motion", title: tr("جابه‌جایی با شتاب ثابت", "Displacement at constant acceleration") },
  { id: "energy", formula: formulas[5], category: "motion", title: tr("انرژی جنبشی", "Kinetic energy") },
  { id: "density", formula: formulas[1], category: "matter", title: tr("چگالی", "Density"), lab: "density" },
  { id: "pressure", formula: formulas[7], category: "matter", title: tr("فشار", "Pressure") },
  { id: "coulomb", formula: formulas[2], category: "electricity", title: tr("قانون کولن", "Coulomb's law"), lab: "coulomb" },
  { id: "ohm", formula: formulas[6], category: "electricity", title: tr("قانون اهم", "Ohm's law"), lab: "ohm" },
  { id: "wave", formula: formulas[3], category: "waves", title: tr("تندی موج", "Wave speed"), lab: "wave" },
  { id: "period", formula: formulas[4], category: "waves", title: tr("دوره و بسامد", "Period and frequency") },
  { id: "spring", formula: formulas[9], category: "waves", title: tr("دورهٔ نوسان فنر", "Spring oscillation period") },
];

const categories: { id: Category; label: string }[] = [
  { id: "all", label: tr("همه", "All") },
  { id: "motion", label: tr("حرکت", "Motion") },
  { id: "matter", label: tr("ماده", "Matter") },
  { id: "electricity", label: tr("الکتریسیته", "Electricity") },
  { id: "waves", label: tr("موج و نوسان", "Waves") },
  { id: "saved", label: tr("نشان‌شده‌ها", "Saved") },
];
const savedKey = "atavision-saved-formulas-v1";
const normalize = (value: string) => value.normalize("NFKC").replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/[\u064B-\u065F\u0670]/g, "").toLocaleLowerCase().trim();
const formulaSearchText = new Map(entries.map((entry) => {
  const note = formulaNotes[entry.id];
  const terms = [...note.symbolsFa, ...note.symbolsEn, note.noteFa, note.noteEn, note.unitFa, note.unitEn].join(" ");
  return [entry.id, normalize(`${entry.title} ${entry.formula} ${terms}`)] as const;
}));

function readSaved(): string[] {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(savedKey) ?? "[]");
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string" && entries.some((entry) => entry.id === id)) : [];
  } catch { return []; }
}

export default function FormulaLibrary() {
  const [category, setCategory] = useState<Category>("all");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const normalizedQuery = normalize(deferredQuery);
  const [saved, setSaved] = useState<string[]>(readSaved);
  const filtered = useMemo(() => entries.filter((entry) =>
    (category === "all" || (category === "saved" ? saved.includes(entry.id) : entry.category === category))
    && (!normalizedQuery || (formulaSearchText.get(entry.id) ?? "").includes(normalizedQuery))
  ), [category, normalizedQuery, saved]);

  useEffect(() => {
    try { window.localStorage.setItem(savedKey, JSON.stringify(saved)); } catch { /* Saved view remains available in this tab. */ }
  }, [saved]);

  const toggleSaved = (id: string) => setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);

  return (
    <Container id="formulas" className="formula-library-section">
      <SectionHeading
        eyebrow={tr("برگهٔ مرور فیزیک", "YOUR PHYSICS REFERENCE")}
        title={<>{tr("فرمول‌ها را پیدا کن و ", "Find, copy, and save ")}<span className="gradient-text">{tr("نشان‌دار کن", "key formulas")}</span></>}
        desc={tr("۱۰ رابطهٔ پرکاربرد را بر اساس مبحث مرور کن، برای استفاده کپی کن یا برای بعد نشان‌دار کن. نشان‌ها فقط روی همین دستگاه ذخیره می‌شوند.", "Browse 10 useful expressions by topic, copy one for your notes, or save it for later. Saved formulas stay on this device only.")}
      />
      <div className="formula-library-tools">
        <label className="formula-library-search">
          <Search aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span className="sr-only">{tr("جست‌وجوی فرمول", "Search formulas")}</span>
          <input id="formula-library-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={tr("جست‌وجو: نیرو، موج، ولتاژ…", "Search: force, waves, voltage…")} autoComplete="off" />
        </label>
        <div className="formula-library-filters" role="group" aria-label={tr("دسته‌بندی فرمول‌ها", "Filter formula categories")}>
          {categories.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={category === id} onClick={() => setCategory(id)} className={cn("formula-filter", category === id && "is-active")}>
              {category === id && <span className="formula-filter-lens selection-lens-enter" aria-hidden="true" />}
              <span className="relative z-[1]">{label}{id === "saved" && <span className="formula-saved-count">{fa(saved.length, 0)}</span>}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="muted mb-4 text-sm" role="status" aria-live="polite" aria-atomic="true">{fa(filtered.length, 0)} {tr("رابطه نمایش داده می‌شود", "formulas shown")}</p>
      {filtered.length ? (
        <div className="formula-library-grid">
          {filtered.map((entry, index) => {
            const isSaved = saved.includes(entry.id);
            return (
              <Reveal key={entry.id} delay={(index % 3) * 0.04}>
                <Spot as="article" className="formula-card h-full rounded-3xl p-5 md:p-6">
                  <div className="formula-card-heading">
                    <span className="formula-topic">{categories.find((item) => item.id === entry.category)?.label}</span>
                    <button type="button" className={cn("formula-save", isSaved && "is-saved")} aria-pressed={isSaved} aria-label={isSaved ? tr(`حذف ${entry.title} از نشان‌شده‌ها`, `Remove ${entry.title} from saved formulas`) : tr(`ذخیرهٔ ${entry.title}`, `Save ${entry.title}`)} onClick={() => toggleSaved(entry.id)}>
                      {isSaved ? <BookmarkCheck aria-hidden="true" className="h-4 w-4" /> : <Bookmark aria-hidden="true" className="h-4 w-4" />}
                    </button>
                  </div>
                  <h3 className="mt-3 text-lg font-black">{entry.title}</h3>
                  <div className="formula-expression" dir="ltr"><MathFormula latex={formulaNotes[entry.id].latex} label={entry.formula} /></div>
                  <p className="muted mt-3 text-sm leading-7">{tr(formulaNotes[entry.id].noteFa, formulaNotes[entry.id].noteEn)}</p>
                  <ul className="muted mt-3 grid gap-1 text-xs leading-6">
                    {(isEnglish() ? formulaNotes[entry.id].symbolsEn : formulaNotes[entry.id].symbolsFa).map((symbol) => <li key={symbol}>{symbol}</li>)}
                  </ul>
                  <p className="mt-3 text-xs font-bold">{tr("یکای SI:", "SI unit:")} <code dir="ltr">{tr(formulaNotes[entry.id].unitFa, formulaNotes[entry.id].unitEn)}</code></p>
                  <div className="formula-card-actions">
                    <CopyButton value={entry.formula} label={tr("کپی فرمول", "Copy formula")} className="formula-copy" dir="ltr">{tr("کپی رابطه", "Copy expression")}</CopyButton>
                    {entry.lab && <a href={labPath(entry.lab)} onClick={() => window.dispatchEvent(new CustomEvent("atavision:open-lab", { detail: entry.lab }))} className="formula-lab-link">{tr("آزمایش مدل", "Try the model")}</a>}
                  </div>
                </Spot>
              </Reveal>
            );
          })}
        </div>
      ) : (
        <div className="card rounded-3xl px-6 py-12 text-center">
          <p className="text-lg font-black">{tr("فرمولی پیدا نشد", "No formulas found")}</p>
          <p className="muted mt-2 text-sm">{tr("جست‌وجو را تغییر بده یا دستهٔ دیگری را انتخاب کن.", "Try another search or select a different category.")}</p>
          {category === "saved" && saved.length === 0 && <p className="muted mt-1 text-xs">{tr("برای ذخیره، نشانِ گوشهٔ هر کارت را انتخاب کن.", "Use the bookmark on any card to save it here.")}</p>}
        </div>
      )}
    </Container>
  );
}
