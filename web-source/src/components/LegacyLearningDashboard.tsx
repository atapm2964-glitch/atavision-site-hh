import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, Download, Flame, Pause, Play, RotateCcw, Target, Upload } from "lucide-react";
import { Container, Reveal, SectionHeading } from "./ui";
import { fa, faDigits } from "../data";
import { cn } from "../utils/cn";
import { isEnglish, tr } from "../utils/i18n";
import { curriculum } from "../curriculum";
import {
  applyStudyBackup,
  createStudyBackup,
  FOCUS_COUNT_STORAGE_KEY,
  parseStudyBackup,
  STUDY_LOG_STORAGE_KEY,
  THEME_STORAGE_KEY,
} from "../utils/study-backup.mjs";
import { CHAPTER_PROGRESS_STORAGE_KEY, parseChapterProgress } from "../utils/chapter-progress.mjs";
import { parseSavedFormulas, SAVED_FORMULAS_STORAGE_KEY } from "../utils/saved-formulas.mjs";
import { parseReadingSize, READING_SIZE_STORAGE_KEY } from "../utils/reading-preferences.mjs";

type DayLog = { date: string; checks: string[] };
const storageKey = STUDY_LOG_STORAGE_KEY;
const chapterIds = new Set(curriculum.map(({ id }) => id));
const tasks = [
  { id: "formula", title: tr("یک فرمول را مرور کن", "Review one formula"), href: "#formulas" },
  { id: "model", title: tr("یک مدل را آزمایش کن", "Explore one model"), href: "#lab" },
  { id: "practice", title: tr("یک پرسش را حل کن", "Solve one practice question"), href: "#lab" },
];
const localDateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const focusCountKey = FOCUS_COUNT_STORAGE_KEY;
const focusMinutes = [15, 25, 45] as const;

function readFocusCount() {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(focusCountKey) ?? "null");
    if (!saved || typeof saved !== "object") return 0;
    const record = saved as { date?: unknown; count?: unknown };
    return record.date === localDateKey(new Date()) && Number.isSafeInteger(record.count) && (record.count as number) >= 0
      ? record.count as number
      : 0;
  } catch { return 0; }
}

function FocusTimer() {
  const [minutes, setMinutes] = useState<number>(25);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [completed, setCompleted] = useState<number>(readFocusCount);
  const finished = useRef(false);
  const progress = 1 - remaining / (minutes * 60);
  const time = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;

  useEffect(() => {
    try { window.localStorage.setItem(focusCountKey, JSON.stringify({ date: localDateKey(new Date()), count: completed })); }
    catch { /* The timer remains usable when storage is unavailable. */ }
  }, [completed]);

  useEffect(() => {
    if (!running || endAt === null) return;
    const tick = () => {
      const next = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setRemaining(next);
      if (next === 0 && !finished.current) {
        finished.current = true;
        setRunning(false);
        setEndAt(null);
        setCompleted((count) => count + 1);
      }
    };
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [running, endAt]);

  const start = () => {
    if (remaining === 0) setRemaining(minutes * 60);
    const seconds = remaining || minutes * 60;
    finished.current = false;
    setEndAt(Date.now() + seconds * 1000);
    setRunning(true);
  };
  const pause = () => {
    if (endAt !== null) {
      const seconds = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setRemaining(seconds);
      if (seconds === 0 && !finished.current) {
        finished.current = true;
        setCompleted((count) => count + 1);
      }
    }
    setRunning(false);
    setEndAt(null);
  };
  const reset = () => {
    setRunning(false);
    setEndAt(null);
    setRemaining(minutes * 60);
    finished.current = false;
  };
  const selectMinutes = (value: number) => {
    if (running) return;
    setMinutes(value);
    setRemaining(value * 60);
    finished.current = false;
  };

  return (
    <section className="focus-timer card gborder mt-6 grid items-center gap-5 rounded-[1.75rem] p-5 md:grid-cols-[1fr_auto_1fr] md:p-7" aria-labelledby="focus-timer-title">
      <div>
        <div className="mb-2 flex items-center gap-2 text-brand-600 dark:text-accent-300"><Target aria-hidden="true" className="h-5 w-5" /><span className="text-xs font-extrabold tracking-wide">{tr("بازهٔ تمرکز", "FOCUS SESSION")}</span></div>
        <h3 id="focus-timer-title" className="text-lg font-black">{tr("زمان‌سنج تمرکز", "Focus timer")}</h3>
        <p className="muted mt-1 text-sm leading-6">{tr("پایان زمان‌سنج اعلان یا صدای هشدار نمی‌فرستد.", "The timer does not send notifications or play an alarm when it ends.")}</p>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-accent-500/10 px-3 py-1.5 text-xs font-bold"><Check aria-hidden="true" className="h-3.5 w-3.5" />{fa(completed, 0)} {tr("بازهٔ تمرکز امروز", "focus sessions today")}</p>
      </div>
      <div className="focus-clock" role="timer">
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle className="focus-clock-track" cx="60" cy="60" r="52" /><circle className="focus-clock-progress" cx="60" cy="60" r="52" pathLength="100" style={{ strokeDashoffset: `${100 - progress * 100}` }} /></svg>
        <span className="focus-clock-time">{time}</span>
      </div>
      <div className="flex flex-col items-center gap-3 md:items-end">
        <div className="flex items-center gap-2" role="group" aria-label={tr("مدت بازهٔ تمرکز", "Focus session length")}>
          {focusMinutes.map((value) => <button key={value} type="button" disabled={running} aria-pressed={minutes === value} onClick={() => selectMinutes(value)} className={cn("rounded-full border px-3 py-1.5 text-xs font-bold transition disabled:opacity-50", minutes === value ? "border-brand-500 bg-brand-500/10 text-brand-600 dark:text-accent-300" : "hairline muted hover:border-brand-400")}>{fa(value, 0)} {tr("دقیقه", "min")}</button>)}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={running ? pause : start} className="btn-primary inline-flex min-h-11 items-center gap-2 rounded-xl px-5 font-bold">
            {running ? <Pause aria-hidden="true" className="h-4 w-4" /> : <Play aria-hidden="true" className={cn("h-4 w-4", !isEnglish() && "rotate-180")} />}
            {running ? tr("مکث", "Pause") : remaining === minutes * 60 ? tr("شروع تمرکز", "Start focus") : tr("ادامه", "Resume")}
          </button>
          <button type="button" onClick={reset} aria-label={tr("بازنشانی زمان‌سنج", "Reset timer")} className="card inline-flex h-11 w-11 items-center justify-center rounded-xl transition hover:text-brand-600 dark:hover:text-accent-300"><RotateCcw aria-hidden="true" className="h-4 w-4" /></button>
        </div>
        <p className="muted min-h-4 text-xs" aria-live="polite">{remaining === 0 ? tr("تمام شد؛ آفرین!", "Session complete!") : running ? tr("تمرکز کن.", "Stay focused.") : tr("انتخاب و شروع کن.", "Choose and start.")}</p>
      </div>
    </section>
  );
}

function readLog(): DayLog[] {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter((item): item is DayLog => item && typeof item.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.date) && Array.isArray(item.checks))
      .map(({ date, checks }) => ({ date, checks: tasks.filter((task) => checks.includes(task.id)).map((task) => task.id) }))
      .filter(({ checks }) => checks.length > 0)
      .slice(-90);
  } catch { return []; }
}

export default function LearningDashboard() {
  const [log, setLog] = useState<DayLog[]>(readLog);
  const backupInput = useRef<HTMLInputElement>(null);
  const [backupMessage, setBackupMessage] = useState("");
  const today = localDateKey(new Date());
  const byDate = useMemo(() => new Map(log.map((day) => [day.date, day.checks])), [log]);
  const todayChecks = byDate.get(today) ?? [];
  const week = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const key = localDateKey(date);
    return { key, label: new Intl.DateTimeFormat(isEnglish() ? "en-US" : "fa-IR", { weekday: "short" }).format(date), count: byDate.get(key)?.length ?? 0, today: key === today };
  }), [byDate, today]);
  const streak = useMemo(() => {
    const cursor = new Date();
    cursor.setHours(12, 0, 0, 0);
    if (!byDate.get(today)?.length) cursor.setDate(cursor.getDate() - 1);
    let count = 0;
    while (byDate.get(localDateKey(cursor))?.length) {
      count += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }, [byDate, today]);

  useEffect(() => {
    try { window.localStorage.setItem(storageKey, JSON.stringify(log)); } catch { /* Progress remains in memory for this visit. */ }
  }, [log]);

  const toggleTask = (id: string) => setLog((current) => {
    const checks = current.find((day) => day.date === today)?.checks ?? [];
    const nextChecks = checks.includes(id) ? checks.filter((item) => item !== id) : [...checks, id];
    return [...current.filter((day) => day.date !== today), ...(nextChecks.length ? [{ date: today, checks: nextChecks }] : [])]
      .sort((a, b) => a.date.localeCompare(b.date)).slice(-90);
  });

  const clearProgress = () => {
    if (!window.confirm(tr("همهٔ گام‌های روزانهٔ ذخیره‌شده در این مرورگر پاک شود؟", "Clear all daily goals saved in this browser?"))) return;
    setLog([]);
  };

  const exportBackup = () => {
    try {
      const chapterProgress = parseChapterProgress(window.localStorage.getItem(CHAPTER_PROGRESS_STORAGE_KEY), chapterIds);
      const focusCount = JSON.parse(window.localStorage.getItem(FOCUS_COUNT_STORAGE_KEY) ?? "null");
      const savedFormulas = parseSavedFormulas(window.localStorage.getItem(SAVED_FORMULAS_STORAGE_KEY));
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      const theme = savedTheme === "dark" || savedTheme === "light" || savedTheme === "system" ? savedTheme : "system";
      const readingSize = parseReadingSize(window.localStorage.getItem(READING_SIZE_STORAGE_KEY));
      const content = createStudyBackup({ dailyLog: log, focusCount, chapterProgress, savedFormulas, theme, readingSize }, chapterIds);
      const url = URL.createObjectURL(new Blob([content], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `atavision-study-backup-${localDateKey(new Date())}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setBackupMessage(tr("نسخهٔ پشتیبان روی دستگاهت آماده شد.", "Your backup file has been prepared on this device."));
    } catch {
      setBackupMessage(tr("ساخت نسخهٔ پشتیبان ممکن نشد؛ فضای ذخیره‌سازی مرورگر را بررسی کن.", "Could not create a backup. Check this browser's storage access."));
    }
  };

  const importBackup = async (file?: File) => {
    if (!file) return;
    try {
      const backup = parseStudyBackup(await file.text(), chapterIds);
      if (!window.confirm(tr("این نسخه، برنامهٔ روزانه، شمارش تمرکز، وضعیت فصل‌ها، نشان‌کرده‌های فرمول، تم و اندازهٔ نوشته را در همین مرورگر جایگزین می‌کند. ادامه می‌دهی؟", "This backup will replace daily goals, focus-session count, chapter progress, saved formulas, theme, and text size in this browser only. Continue?"))) return;
      applyStudyBackup(window.localStorage, backup, chapterIds);
      window.location.reload();
    } catch (error) {
      setBackupMessage(error instanceof Error
        ? tr(`نسخهٔ پشتیبان وارد نشد: ${error.message}`, `Backup was not imported: ${error.message}`)
        : tr("خواندن نسخهٔ پشتیبان ممکن نشد.", "Could not read the backup file."));
    } finally {
      if (backupInput.current) backupInput.current.value = "";
    }
  };

  return (
    <Container id="progress" className="site-container-compact">
      <SectionHeading
        eyebrow={tr("رد پای یادگیری تو", "YOUR LEARNING CHECK-IN")}
        title={<>{tr("هر روز یک قدم، ", "Small steps, ")}<span className="gradient-text">{tr("پیشرفت قابل‌پیگیری", "progress you can track")}</span></>}
        desc={tr("سه کار کوچک برای امروز انتخاب کن؛ برنامه و روزهای پیوسته فقط در همین مرورگر نگه داشته می‌شوند.", "Check off three small study goals. Your plan and streak stay in this browser only.")}
      />
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <button type="button" onClick={exportBackup} className="card inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold transition hover:border-brand-400 hover:text-brand-600 dark:hover:text-accent-300">
          <Download aria-hidden="true" className="h-4 w-4" />{tr("گرفتن نسخهٔ پشتیبان", "Download backup")}
        </button>
        <button type="button" onClick={() => backupInput.current?.click()} className="card inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold transition hover:border-brand-400 hover:text-brand-600 dark:hover:text-accent-300">
          <Upload aria-hidden="true" className="h-4 w-4" />{tr("بازیابی نسخهٔ پشتیبان", "Restore backup")}
        </button>
        <input ref={backupInput} type="file" accept=".json,application/json" className="sr-only" aria-label={tr("انتخاب فایل نسخهٔ پشتیبان", "Choose a backup file")} onChange={(event) => void importBackup(event.currentTarget.files?.[0])} />
        <p className="muted basis-full text-xs leading-5">{tr("پشتیبان شامل گام‌های روزانه، بازه‌های تمرکز، وضعیت فصل‌ها، فرمول‌های نشان‌شده، تم و اندازهٔ نوشته است؛ فایل فقط روی همین دستگاه ساخته می‌شود.", "The backup includes daily goals, focus sessions, chapter status, saved formulas, theme, and text size. The file is created on this device only.")}</p>
        <p className="basis-full text-sm" role="status" aria-live="polite">{backupMessage}</p>
      </div>
      <Reveal>
        <div className="card gborder grid gap-7 rounded-[2rem] p-5 shadow-xl shadow-brand-500/5 md:grid-cols-[1.05fr_.95fr] md:p-8">
          <section aria-labelledby="today-plan-title">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-300"><Target aria-hidden="true" className="h-5 w-5" /></span>
                <div><h3 id="today-plan-title" className="font-black">{tr("برنامهٔ امروز", "Today's plan")}</h3><p className="muted mt-1 text-xs">{fa(todayChecks.length, 0)} {tr("از", "of")} {fa(tasks.length, 0)} {tr("گام انجام‌شده", "goals complete")}</p></div>
              </div>
              <span className="rounded-full bg-brand-500/10 px-3 py-1.5 text-xs font-bold">{faDigits(new Intl.DateTimeFormat(isEnglish() ? "en-US" : "fa-IR", { month: "short", day: "numeric" }).format(new Date()))}</span>
            </div>
            <div className="mb-5 h-2.5 overflow-hidden rounded-full bg-brand-500/10" role="progressbar" aria-label={tr("پیشرفت برنامهٔ امروز", "Today's plan progress")} aria-valuemin={0} aria-valuemax={tasks.length} aria-valuenow={todayChecks.length}>
              <div className="h-full rounded-full bg-gradient-to-r from-brand-600 to-accent-400 transition-[width] duration-500" style={{ width: `${todayChecks.length / tasks.length * 100}%` }} />
            </div>
            <ul className="space-y-2">
              {tasks.map((task) => {
                const complete = todayChecks.includes(task.id);
                return <li key={task.id} className="flex items-center gap-2">
                  <button type="button" aria-pressed={complete} onClick={() => toggleTask(task.id)} className={cn("flex min-h-12 flex-1 items-center gap-3 rounded-xl border px-3 text-start text-sm font-semibold transition hover:border-brand-400", complete ? "border-accent-500/50 bg-accent-500/10" : "hairline")}>
                    <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-md border", complete ? "border-brand-600 bg-brand-600 text-white dark:border-accent-400 dark:bg-accent-400 dark:text-brand-600" : "border-current muted")}>{complete && <Check aria-hidden="true" className="h-3.5 w-3.5" />}</span>
                    <span className={complete ? "line-through opacity-70" : ""}>{task.title}</span>
                  </button>
                  <a href={task.href} aria-label={`${tr("رفتن به", "Go to")} ${task.title}`} className="muted rounded-lg p-2 transition hover:text-brand-600 dark:hover:text-brand-300"><ArrowLeft aria-hidden="true" className={cn("h-4 w-4", isEnglish() && "rotate-180")} /></a>
                </li>;
              })}
            </ul>
            <p className="muted mt-4 text-xs leading-6">{tr("این یادداشت‌ها روی دستگاهت می‌مانند و به سرور فرستاده نمی‌شوند.", "This progress is stored on this device and is never sent to a server.")}</p>
          </section>
          <section aria-labelledby="activity-title" className="rounded-2xl bg-brand-500/[.035] p-4 md:p-5">
            <div className="mb-5 flex items-start justify-between gap-3">
              <div><h3 id="activity-title" className="font-black">{tr("ریتم این هفته", "Your week at a glance")}</h3><p className="muted mt-1 text-xs">{tr("گام‌های کامل‌شده در ۷ روز گذشته", "Goals completed in the last 7 days")}</p></div>
              <div className="flex items-center gap-1.5 rounded-xl border border-accent-500/30 bg-accent-500/10 px-3 py-2 text-accent-700 dark:text-accent-300"><Flame aria-hidden="true" className="h-4 w-4" /><b className="text-sm">{fa(streak, 0)}</b><span className="text-[11px]">{tr("روز", "day streak")}</span></div>
            </div>
            <div className="grid h-36 grid-cols-7 items-end gap-2" role="group" aria-label={tr("نمودار گام‌های روزانه در هفت روز اخیر", "Daily goals for the last seven days")}>
              {week.map((day) => <div key={day.key} className="flex h-full flex-col items-center justify-end gap-2">
                <span className="muted text-[10px]">{fa(day.count, 0)}</span>
                <div className="flex h-20 w-full items-end rounded-lg bg-brand-500/5"><div className={cn("w-full rounded-lg bg-gradient-to-t from-brand-600 to-accent-400 transition-[height]", day.today && "ring-2 ring-brand-500/30")} style={{ height: `${Math.max(day.count ? day.count / tasks.length * 100 : 5, 5)}%` }} /></div>
                <span className={cn("text-[10px]", day.today ? "font-black text-brand-600 dark:text-brand-300" : "muted")} aria-label={tr(`${day.label}: ${day.count} گام`, `${day.label}: ${day.count} goals`)}>{day.label}</span>
              </div>)}
            </div>
            <div className="mt-5 flex items-center justify-between border-t pt-4 hairline">
              <p className="muted text-xs">{fa(week.reduce((sum, day) => sum + day.count, 0), 0)} {tr("گام در این هفته", "goals this week")}</p>
              {log.length > 0 && <button type="button" onClick={clearProgress} className="muted inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs transition hover:text-brand-600 dark:hover:text-accent-300"><RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />{tr("پاک‌کردن", "Reset")}</button>}
            </div>
          </section>
        </div>
      </Reveal>
      <Reveal delay={0.08}><FocusTimer /></Reveal>
    </Container>
  );
}
