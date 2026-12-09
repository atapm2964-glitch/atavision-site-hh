import { Download as DlIcon, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { Reveal, SectionHeading, Spot } from "./ui";
import CopyButton from "./CopyButton";
import ArchiveVerifier from "./ArchiveVerifier";
import { ARCHIVE_BYTES, ARCHIVE_SHA256, fa, faDigits, platforms, VERSION, type Platform } from "../data";
import { cn } from "../utils/cn";
import { tr } from "../utils/i18n";

function detect(): Platform["key"] {
  if (typeof navigator === "undefined") return "web";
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
              {tr("دریافت نسخهٔ ", "Download version ")}<span className="gradient-text">{faDigits(VERSION)}</span>
            </>
          }
          desc={tr("ZIP رسمی 88.0.0.13 همچنان انتشار تأییدشدهٔ سایت است. فایل‌های جداگانهٔ 88.0.0.3 در Google Drive هم در دسترس‌اند؛ آن‌ها انتشار کاملِ تأییدشده محسوب نمی‌شوند و محدودیت هر پلتفرم در کارت همان بخش آمده است.", "The official 88.0.0.13 ZIP remains the verified site release. Separate 88.0.0.3 files are also available on Google Drive; they are not a fully verified release, and platform-specific limitations are listed on each card.")}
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
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-accent-500 text-white shadow-lg shadow-brand-500/30">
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
                      const external = a.href.startsWith("https://drive.google.com/");
                      return (
                        <a
                          key={a.label}
                          href={a.href}
                          target={external ? "_blank" : undefined}
                          rel={external ? "noopener noreferrer" : undefined}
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
                  {p.key === "web" && p.available && (
                    <div className="mt-5 rounded-xl border p-4 hairline">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                        <span>{tr("اثر انگشت فایل · SHA-256", "File checksum · SHA-256")}</span>
                        <span className="muted">{fa(ARCHIVE_BYTES, 0)} {tr("بایت", "bytes")}</span>
                      </div>
                      <CopyButton
                        value={ARCHIVE_SHA256}
                        label={tr("کپی SHA-256 بسته", "Copy ZIP SHA-256")}
                        dir="ltr"
                        className="mt-2 flex w-full items-start justify-between gap-2 rounded-lg p-2 text-left transition hover:bg-brand-500/10"
                      >
                        <code className="muted select-all break-all font-mono text-[11px] leading-6">{ARCHIVE_SHA256}</code>
                      </CopyButton>
                      <p className="muted mt-2 text-[11px] leading-6">{tr("برای مقایسهٔ فایل پس از دریافت؛ این مقدار به‌تنهایی امضای دیجیتال ناشر نیست.", "Use this to compare the downloaded file; a checksum is not a publisher's digital signature.")}</p>
                      <ArchiveVerifier />
                    </div>
                  )}
                </Spot>
              </Reveal>
            );
          })}
        </div>

        <Reveal className="mt-6">
          <div className="flex items-start gap-4 rounded-2xl border border-accent-500/35 bg-accent-500/10 p-5 text-sm leading-8">
            <TriangleAlert className="mt-1 h-5 w-5 shrink-0 text-brand-600 dark:text-accent-300" />
            <p>
              {tr("مهم: ZIP رسمی 88.0.0.13 تنها بستهٔ تأییدشدهٔ این سایت است. فایل‌های 88.0.0.3 از Drive انتشار جزئی‌اند: APK و EXE با بازسازی وب به‌روز نشده‌اند، EXE روی Windows اجرا/آزمایش نشده و بستهٔ آیفون PWA است نه IPA. پیوندها صفحهٔ فایل را در Drive باز می‌کنند؛ پیش از نصب، ناشر و فایل را جداگانه بررسی کن.", "Important: the official 88.0.0.13 ZIP is the only fully verified release on this site. The 88.0.0.3 Drive files are a partial release: the APK and EXE were not updated with the website refresh, the EXE was not run/tested on Windows, and the iPhone package is a PWA, not an IPA. Links open Drive file pages; verify the publisher and files independently before installing.")}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
