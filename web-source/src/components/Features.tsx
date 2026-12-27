import { m as mComponent } from "motion/react";
import { useReducedMotion } from "motion/react";
import { ClipboardCheck, CheckCircle2, FlaskConical, Moon, Sun, BookOpen, Sigma } from "lucide-react";
import { Container, Counter, Reveal, SectionHeading, Spot } from "./ui";
import { cn } from "../utils/cn";
import { tr } from "../utils/i18n";
import { useElementVisibility } from "../utils/use-element-visibility";
import { LotusOrnament } from "./HeritageAssets";

function IconBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="brand-icon-box flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg">
      <LotusOrnament className="feature-icon-ornament" />
      <span className="relative z-[1]">{children}</span>
    </div>
  );
}

function MiniWave() {
  const reduced = useReducedMotion();
  const { ref, isVisible } = useElementVisibility<SVGSVGElement>("80px");
  const freezeMotion = Boolean(reduced || !isVisible);
  return (
    <svg ref={ref} viewBox="0 0 400 90" className="mt-6 w-full" aria-hidden>
      <defs>
        <linearGradient id="fw" x1="0" x2="1">
          <stop offset="0" stopColor="var(--color-brand-500)" />
          <stop offset="1" stopColor="var(--color-accent-500)" />
        </linearGradient>
      </defs>
      {[0, 1, 2].map((i) => (
        freezeMotion ? (
          <path
            key={i}
            d="M0 45 Q 25 5 50 45 T 100 45 T 150 45 T 200 45 T 250 45 T 300 45 T 350 45 T 400 45"
            fill="none"
            stroke="url(#fw)"
            strokeWidth={3 - i * 0.8}
            strokeOpacity={1 - i * 0.3}
            style={{ transform: `translateY(${i * 4 - 4}px)` }}
          />
        ) : (
          <mComponent.path
            key={i}
            d="M0 45 Q 25 5 50 45 T 100 45 T 150 45 T 200 45 T 250 45 T 300 45 T 350 45 T 400 45"
            fill="none"
            stroke="url(#fw)"
            strokeWidth={3 - i * 0.8}
            strokeOpacity={1 - i * 0.3}
            animate={{ x: [0, -100] }}
            transition={{ duration: 3 + i, repeat: Infinity, ease: "linear" }}
            style={{ translateY: i * 4 - 4 }}
          />
        )
      ))}
    </svg>
  );
}

export default function Features({ edition = "web" }: { edition?: "web" | "single-file" }) {
  return (
    <Container id="features">
      <SectionHeading
        eyebrow={tr("امکانات برنامه", "INSIDE THE APPLICATION")}
        title={
          <>
            {tr("ابزارهایی برای مرور فیزیک، ", "Tools for reviewing physics, ")}<span className="gradient-text">{edition === "web" ? tr("در نسخهٔ وب", "in the web edition") : tr("در نسخهٔ تک‌فایلی", "in the single-file build")}</span>
          </>
        }
        desc={edition === "web"
          ? tr("نقشهٔ فصل‌ها، مدل‌های آزمایشگاه و یک آزمون عمومی در نسخهٔ وب در دسترس‌اند. اگر ذخیره‌سازی مرورگر فعال باشد، گام‌های مطالعه فقط در همان مرورگر می‌مانند.", "The web edition provides chapter maps, laboratory models, and one general quiz. When browser storage is available, study check-ins stay in that browser.")
          : tr("این ساخت تک‌فایلی، کد و دارایی‌های محلی برنامه را در یک HTML می‌گنجاند؛ پیوندهای بیرونی برای بازشدن به اینترنت نیاز دارند.", "This single-file build embeds the app code and local assets in one HTML document; external links require an internet connection.")}
      />

      <div className="grid auto-rows-[minmax(190px,auto)] gap-4 md:grid-cols-6">
        <Reveal className="md:col-span-4">
          <Spot className="h-full rounded-3xl p-7">
            <IconBox>
              <FlaskConical className="h-6 w-6" />
            </IconBox>
            <h3 className="mt-5 text-xl font-black">{tr("مدل‌های تعاملی", "Interactive models")}</h3>
            <p className="muted mt-2 max-w-md text-sm leading-8">
              {tr("در مدل‌های مربوط، جرم، حجم، بار یا شتاب را تغییر بده و نتیجهٔ عددی و نمایش همان مدل را ببین.", "Change mass, volume, charge, or acceleration in the relevant models and inspect each model's calculated result and visualization.")}
            </p>
            <MiniWave />
          </Spot>
        </Reveal>

        <Reveal delay={0.08} className="md:col-span-2">
          <Spot className="flex h-full flex-col justify-between rounded-3xl p-7">
            <IconBox>
              <BookOpen className="h-6 w-6" />
            </IconBox>
            <div className="mt-6">
              <div className="gradient-text text-6xl font-black leading-none">
                <Counter to={edition === "web" ? 26 : 11} />
              </div>
              <div className="mt-2 font-bold">{edition === "web" ? tr("عنوان فصل در نقشه", "chapter entries in the map") : tr("فعالیت در آزمایشگاه", "activities in the lab")}</div>
              <div className="muted mt-1 text-xs leading-6">{edition === "web" ? tr("شمارِ عنوان‌های نقشهٔ فصلِ دو رشته", "Chapter-map entries across both study tracks") : tr("شامل آزمون کوتاه و نمایش تقارن هندسی", "Including a short quiz and geometric-symmetry demo")}</div>
            </div>
          </Spot>
        </Reveal>

        <Reveal delay={0.04} className="md:col-span-3">
          <Spot className="h-full rounded-3xl p-7">
            <IconBox>
              <ClipboardCheck className="h-6 w-6" />
            </IconBox>
            <h3 className="mt-5 text-lg font-black">{tr("آزمون عمومی کوتاه", "Short general quiz")}</h3>
            <p className="muted mt-2 text-sm leading-8">{tr("یک آزمون عمومی چهارپرسشی با توضیح پاسخ‌ها در دسترس است؛ آزمون فصل‌به‌فصل ارائه نمی‌شود.", "One general four-question quiz with answer explanations is available; chapter-specific quizzes are not offered.")}</p>
          </Spot>
        </Reveal>

        <Reveal delay={0.12} className="md:col-span-3">
          <Spot className="h-full rounded-3xl p-7">
            <IconBox>
              <CheckCircle2 className="h-6 w-6" />
            </IconBox>
            <h3 className="mt-5 text-lg font-black">{tr("ثبت گام‌های مطالعه", "Study check-ins")}</h3>
            <p className="muted mt-2 text-sm leading-8">{tr("سه گام روزانه را علامت بزن؛ اگر ذخیره‌سازی مرورگر در دسترس باشد، حداکثر ۹۰ ثبت روزانه روی همین دستگاه می‌ماند.", "Check off three daily goals. If browser storage is available, up to 90 daily check-ins are kept on this device.")}</p>
            {edition === "single-file" && <p className="muted mt-2 text-sm leading-7">{tr("وضعیت فصل‌ها، فرمول‌های نشان‌شده، تم و اندازهٔ نوشته در همین مرورگر ذخیره می‌شوند؛ از داشبورد می‌توانی نسخهٔ پشتیبان محلی بگیری یا بازیابی کنی.", "Chapter status, saved formulas, theme, and text size are also stored in this browser. Use the dashboard to create or restore a local backup.")}</p>}
          </Spot>
        </Reveal>

        <Reveal delay={0.08} className="md:col-span-3">
          <Spot className="flex h-full items-center justify-between gap-5 rounded-3xl p-7">
            <div>
              <h3 className="text-lg font-black">{tr("تم روشن و تیره", "Light and dark themes")}</h3>
              <p className="muted mt-2 text-sm leading-7">{tr("میان زمینهٔ روشن کرم‌ـ‌شامپاینی، یا زمینهٔ سرمه‌ای تیره با جزئیات طلایی محدود انتخاب کن.", "Choose the bright champagne light theme or deep navy dark theme, with restrained gold accents.")}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              {[Sun, Moon].map((I, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex h-14 w-14 items-center justify-center rounded-2xl border hairline",
                    i === 0 ? "bg-accent-300 text-brand-600 dark:bg-accent-300 dark:text-brand-600" : "bg-brand-600 text-accent-300"
                  )}
                >
                  <I className="h-6 w-6" />
                </div>
              ))}
            </div>
          </Spot>
        </Reveal>

        <Reveal delay={0.12} className="md:col-span-3">
          <Spot className="h-full rounded-3xl p-7">
            <IconBox>
              <Sigma className="h-6 w-6" />
            </IconBox>
            <h3 className="mt-5 text-lg font-black">{tr("کتابخانهٔ فرمول‌ها", "Formula library")}</h3>
            <p className="muted mt-2 text-sm leading-8">{tr("رابطه‌های فیزیکی را همراه با معنی نمادها و یکاها مرور کن.", "Review physics expressions alongside symbol definitions and units.")}</p>
          </Spot>
        </Reveal>
      </div>
    </Container>
  );
}
