import { ArrowUpRight, Download as DlIcon, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { Reveal, SectionHeading, Spot } from "./ui";
import { faDigits, platforms, VERSION, type Platform } from "../data";
import { cn } from "../utils/cn";

function detect(): Platform["key"] {
  const ua = navigator.userAgent.toLowerCase();
  if (/android/.test(ua)) return "android";
  if (/iphone|ipad|ipod/.test(ua)) return "ios";
  if (/windows/.test(ua)) return "windows";
  return "web";
}

export default function Download() {
  const [mine, setMine] = useState<Platform["key"] | null>(null);
  useEffect(() => setMine(detect()), []);

  return (
    <section id="download" className="relative py-20 md:py-28">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-brand-500/[0.06] to-transparent" />
      <div className="relative mx-auto max-w-6xl px-5">
        <SectionHeading
          eyebrow={`ATAVISION · ${VERSION}`}
          title={
            <>
              دریافت نسخهٔ <span className="gradient-text">{faDigits(VERSION)}</span>
            </>
          }
          desc="چهار محیط؛ دو انتخاب جدا برای آیفون. فایل‌ها با دانلود مستقیم دریافت می‌شوند و اینترنت لازم دارند."
        />

        <div className="grid gap-5 md:grid-cols-2">
          {platforms.map((p, i) => {
            const Icon = p.icon;
            const recommended = mine === p.key;
            return (
              <Reveal key={p.key} delay={(i % 2) * 0.08}>
                <Spot className={cn("flex h-full flex-col rounded-3xl p-7", recommended && "gborder")}>
                  <div className="mb-5 flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 text-white shadow-lg shadow-brand-500/30">
                        <Icon className="h-7 w-7" strokeWidth={1.7} />
                      </div>
                      <div>
                        <div className="muted font-mono text-xs font-bold">{p.no}</div>
                        <h3 className="text-xl font-black">{p.title}</h3>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className="rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold hairline" dir="ltr">{p.tag}</span>
                      {recommended && (
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                          پیشنهاد برای دستگاه شما
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="muted flex-1 text-sm leading-8">{p.desc}</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    {p.actions.map((a, idx) => (
                      <a
                        key={a.label}
                        href={a.href}
                        data-release={a.release}
                        download={a.download}
                        target={a.external ? "_blank" : undefined}
                        rel={a.external ? "noreferrer noopener" : undefined}
                        className={cn(
                          "inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold",
                          idx === 0 ? "btn-primary" : "card hover:-translate-y-0.5"
                        )}
                      >
                        {a.label}
                        {idx === 0 ? <DlIcon className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                      </a>
                    ))}
                  </div>
                </Spot>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-6">
          <div className="flex items-start gap-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-sm leading-8">
            <TriangleAlert className="mt-1 h-5 w-5 shrink-0 text-amber-500" />
            <p>
              <b>پیش از نصب یا به‌روزرسانی APK،</b> پشتیبان JSON بگیر. APK با گواهی Debug امضا شده است؛ نصب و نگهداری داده روی دستگاه واقعی در این بررسی آزموده نشده‌اند.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
