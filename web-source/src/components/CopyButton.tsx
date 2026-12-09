import { AnimatePresence, m as mComponent } from "motion/react";
import { AlertCircle, Check, Copy } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { copyText } from "../utils/clipboard";
import { tr } from "../utils/i18n";

type CopyButtonProps = {
  value: string;
  label: string;
  children: ReactNode;
  className: string;
  dir?: "ltr" | "rtl";
};

export default function CopyButton({ value, label, children, className, dir }: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const resetTimer = useRef<number | null>(null);
  const attempt = useRef(0);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      attempt.current += 1;
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    };
  }, []);

  const copy = async () => {
    const currentAttempt = ++attempt.current;
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    const copied = await copyText(value);
    if (!mounted.current || attempt.current !== currentAttempt) return;
    setStatus(copied ? "copied" : "error");
    resetTimer.current = window.setTimeout(() => {
      if (mounted.current && attempt.current === currentAttempt) setStatus("idle");
    }, 1800);
  };

  const actionLabel = status === "copied" ? tr(`${label} کپی شد`, `${label} copied`) : status === "error" ? tr(`${label} انجام نشد`, `${label} failed`) : label;
  const announcement = status === "copied" ? tr(`${label} کپی شد`, `${label} copied`) : status === "error" ? tr("کپی انجام نشد؛ متن را دستی انتخاب کن", "Copy failed; select the text manually") : "";

  return (
    <>
      <button type="button" onClick={copy} aria-label={actionLabel} className={className} dir={dir}>
        {children}
        <span className="relative h-4 w-4 shrink-0" aria-hidden="true">
          <AnimatePresence mode="wait" initial={false}>
            <mComponent.span key={status} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute inset-0">
              {status === "copied" ? <Check className="h-4 w-4 text-accent-700 dark:text-accent-300" /> : status === "error" ? <AlertCircle className="h-4 w-4 text-brand-500" /> : <Copy className="muted h-4 w-4" />}
            </mComponent.span>
          </AnimatePresence>
        </span>
      </button>
      <span role="status" aria-live="polite" className="sr-only">{announcement}</span>
    </>
  );
}
