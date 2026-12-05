import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, ExternalLink, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Container, Reveal, SectionHeading, Spot } from "./ui";
import { books, faDigits } from "../data";

function CodeCopy({ code }: { code: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, []);

  const copy = async () => {
    let nextStatus: "copied" | "failed" = "failed";
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(code);
      nextStatus = "copied";
    } catch {
      /* The live status below reports that copying was unavailable. */
    }
    setStatus(nextStatus);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setStatus("idle"), 1600);
  };

  const announcement = status === "copied" ? `کد کتاب ${code} کپی شد` : status === "failed" ? `کپی کد کتاب ${code} ناموفق بود` : "";
  return (
    <button
      onClick={copy}
      aria-label={announcement || `کپی کد کتاب ${code}`}
      className="group flex items-center gap-2.5 rounded-xl border px-3.5 py-2 transition hover:border-brand-400 hairline"
      dir="ltr"
    >
      <span className="font-mono text-lg font-black tracking-wider text-brand-600 dark:text-accent-400">{code}</span>
      <span className="relative h-4 w-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={status} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute inset-0">
            {status === "copied" ? <Check className="h-4 w-4 text-emerald-500" /> : status === "failed" ? <X className="h-4 w-4 text-rose-500" /> : <Copy className="muted h-4 w-4 transition group-hover:text-brand-500" />}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="sr-only" role="status" aria-live="polite">{announcement}</span>
    </button>
  );
}

export default function Books() {
  return (
    <Container id="books">
      <SectionHeading
        eyebrow="TEXTBOOK CODES"
        title={
          <>
            کد کتاب‌های <span className="gradient-text">فیزیک</span>
          </>
        }
        desc="فهرست زیر شش کد کتاب فیزیک پایه‌های دهم تا دوازدهم را نشان می‌دهد. این صفحه PDF یا سال چاپ را تأیید نمی‌کند؛ کد را در chap.sch.ir جست‌وجو و نتیجه را همان‌جا بررسی کن."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {books.map((b, i) => (
          <Reveal key={b.code} delay={(i % 3) * 0.07}>
            <Spot className="flex items-center justify-between gap-3 rounded-2xl p-5">
              <div>
                <div className="muted text-xs font-medium">{b.grade}</div>
                <div className="mt-0.5 text-lg font-black">{b.name}</div>
                <div className="muted mt-1 text-[11px]">کد کتاب {faDigits(b.code)}</div>
              </div>
              <CodeCopy code={b.code} />
            </Spot>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-10 text-center">
        <a href="https://chap.sch.ir" target="_blank" rel="noreferrer noopener" className="card inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold hover:-translate-y-0.5">
          بازکردن پایگاه chap.sch.ir
          <ExternalLink className="h-4 w-4" />
        </a>
        <p className="muted mt-3 text-xs">بازکردن پایگاه به اینترنت نیاز دارد.</p>
      </Reveal>
    </Container>
  );
}
