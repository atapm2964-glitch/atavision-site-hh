import { ExternalLink } from "lucide-react";
import { Container, Reveal, SectionHeading, Spot } from "./ui";
import CopyButton from "./CopyButton";
import { books, faDigits } from "../data";
import { tr } from "../utils/i18n";

function CodeCopy({ code }: { code: string }) {
  return (
    <CopyButton
      value={code}
      label={tr(`کپی کد کتاب ${faDigits(code)}`, `Copy textbook code ${faDigits(code)}`)}
      className="group flex items-center gap-2.5 rounded-xl border px-3.5 py-2 transition hover:border-brand-400 hairline"
      dir="ltr"
    >
      <span className="font-mono text-lg font-black tracking-wider text-brand-600 dark:text-accent-400">{code}</span>
    </CopyButton>
  );
}

export default function Books() {
  return (
    <Container id="books">
      <SectionHeading
        eyebrow={tr("کد کتاب‌های درسی", "TEXTBOOK CODES")}
        title={
          <>
            {tr("کد کتاب‌های ", "Physics ")}<span className="gradient-text">{tr("فیزیک", "textbook codes")}</span>
          </>
        }
        desc={tr("فهرست زیر شش کد کتاب فیزیک پایه‌های دهم تا دوازدهم را نشان می‌دهد. این صفحه PDF یا سال چاپ را تأیید نمی‌کند؛ کد را در chap.sch.ir جست‌وجو و نتیجه را همان‌جا بررسی کن.", "These six textbook codes cover grades 10–12. This page does not verify a PDF or edition year; search the code on chap.sch.ir and confirm the result there.")}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {books.map((b, i) => (
          <Reveal key={b.code} delay={(i % 3) * 0.07}>
            <Spot className="flex items-center justify-between gap-3 rounded-2xl p-5">
              <div>
                <div className="muted text-xs font-medium">{b.grade}</div>
                <div className="mt-0.5 text-lg font-black">{b.name}</div>
                <div className="muted mt-1 text-[11px]">{tr("کد کتاب", "Book code")} {faDigits(b.code)}</div>
              </div>
              <CodeCopy code={b.code} />
            </Spot>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-10 text-center">
        <a href="https://chap.sch.ir" target="_blank" rel="noreferrer noopener" className="card inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold hover:-translate-y-0.5">
          {tr("بازکردن پایگاه chap.sch.ir", "Open chap.sch.ir textbook portal")}
          <ExternalLink className="h-4 w-4" />
        </a>
        <p className="muted mt-3 text-xs">{tr("بازکردن پایگاه به اینترنت نیاز دارد.", "The textbook portal requires an internet connection.")}</p>
      </Reveal>
    </Container>
  );
}
