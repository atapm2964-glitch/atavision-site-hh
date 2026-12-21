import { Download as DlIcon, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { Reveal, SectionHeading, Spot } from "./ui";
import { platforms, type Platform } from "../data";
import { cn } from "../utils/cn";
import { tr } from "../utils/i18n";

function detect(): Platform["key"] | null {
  if (typeof navigator === "undefined") return null;
  const ua = navigator.userAgent.toLowerCase();
  if (/android/.test(ua)) return "android";
  if (/windows/.test(ua)) return "windows";
  return null;
}

export default function Download() {
  const [mine, setMine] = useState<Platform["key"] | null>(null);
  useEffect(() => setMine(detect()), []);

  return (
    <section id="download" className="relative py-20 md:py-28">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-brand-500/[0.06] to-transparent" />
      <div className="relative mx-auto max-w-6xl px-5">
        <SectionHeading
          eyebrow={tr("ATAVISION · WINDOWS 8.8", "ATAVISION · WINDOWS 8.8")}
          title={
            <>
              {tr("دریافت گزینه‌های فعلی", "Get the current apps")}
            </>
          }
          desc={tr("گزینه‌های فعلی دریافت: برنامهٔ اندروید از مایکت یا بازار و نصاب Windows نسخهٔ 8.8 برای Windows 11 x64. جزئیات هر گزینه در کارت همان بخش آمده است.", "Current downloads: the Android app from Myket or Bazaar, and the Windows 8.8 installer for Windows 11 x64. See each card for details.")}
        />

        <div className="grid gap-5 md:grid-cols-2">
          {platforms.map((p, i) => {
            const Icon = p.icon;
            const recommended = p.available && mine === p.key;
            return (
              <Reveal key={p.key} delay={(i % 2) * 0.08}>
                <Spot className={cn("flex h-full flex-col rounded-3xl p-7", recommended && "gborder")}>
                  <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-center gap-4">
                      <div className="brand-icon-box flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-lg">
                        <Icon className="h-7 w-7" strokeWidth={1.7} />
                      </div>
                      <div>
                        <div className="muted font-mono text-xs font-bold">{p.no}</div>
                        <h3 className="text-xl font-black">{p.title}</h3>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                      <span className="rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold hairline" dir="ltr">{p.tag}</span>
                      {recommended && (
                        <span className="rounded-full border border-accent-500/30 bg-accent-500/15 px-2.5 py-1 text-[11px] font-bold text-brand-600 dark:text-accent-300">
                          {tr("پیشنهاد برای دستگاه شما", "Recommended for your device")}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="muted flex-1 text-sm leading-8">{p.desc}</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    {p.available ? p.actions.map((a, idx) => {
                      const external = a.href.startsWith("https://drive.google.com/") || a.href.startsWith("https://myket.ir/") || a.href.startsWith("https://cafebazaar.ir/");
                      const directDownload = a.href.startsWith("https://drive.google.com/uc?export=download&id=");
                      return (
                        <a
                          key={a.label}
                          href={a.href}
                          target={external && !directDownload ? "_blank" : undefined}
                          rel={external && !directDownload ? "noopener noreferrer" : undefined}
                          download={external ? undefined : true}
                          aria-label={a.label}
                          className={cn(
                            "inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold",
                            idx === 0 ? "btn-primary" : "card hover:-translate-y-0.5"
                          )}
                        >
                          {a.label}
                          <DlIcon className="h-4 w-4" />
                        </a>
                      );
                    }) : (
                      <span className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border px-5 py-3 text-sm font-bold opacity-70 hairline" aria-label={tr(`${p.title}: فایل منتشر نشده`, `${p.title}: not released`)}>
                        {tr("فایل منتشر نشده", "Not available")}
                      </span>
                    )}
                  </div>
                </Spot>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-6">
          <div className="flex items-start gap-4 rounded-2xl border border-accent-500/35 bg-accent-500/10 p-5 text-sm leading-8">
            <TriangleAlert className="mt-1 h-5 w-5 shrink-0 text-brand-600 dark:text-accent-300" />
            <p>
              {tr("مهم: نصاب Windows 8.8 برای Windows 11 x64 با برچسب Candidate در Google Drive برای هر کسی که لینک را دارد قابل‌دسترسی است. فایل در این بررسی دریافت یا اجرا نشده و مستقلاً تأیید نشده است؛ پیش از اجرا، ناشر را بررسی و فایل را اسکن کن. برنامهٔ اندروید از مایکت یا بازار قابل دریافت است.", "Important: the Windows 8.8 installer for Windows 11 x64 is labelled Candidate and is available to anyone with the link through Google Drive. It was not downloaded or run in this review and has not been independently verified; check the publisher and scan the file before running it. Get the Android app from Myket or Bazaar.")}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
