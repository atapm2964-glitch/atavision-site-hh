import { m as mComponent } from "motion/react";
import { useReducedMotion } from "motion/react";
import { ClipboardCheck, DatabaseBackup, FlaskConical, Image as ImageIcon, Moon, Sun, WifiOff, BookOpen } from "lucide-react";
import { Container, Counter, Reveal, SectionHeading, Spot } from "./ui";
import { cn } from "../utils/cn";
import { tr } from "../utils/i18n";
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
  const freezeMotion = Boolean(reduced);
  return (
    <svg viewBox="0 0 400 90" className="mt-6 w-full" aria-hidden>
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

export default function Features() {
  return (
    <Container id="features">
      <SectionHeading
        eyebrow={tr("امکانات برنامه", "INSIDE THE APPLICATION")}
        title={
          <>
            {tr("هرچه برای مرور فیزیک لازم داری، ", "Everything you need to study physics, ")}<span className="gradient-text">{tr("در یک برنامه", "in one app")}</span>
          </>
        }
        desc={tr("برنامه شامل فصل‌ها، تمرین‌ها، آزمون‌ها و ابزار مطالعه است. داده‌های برنامه روی دستگاه ذخیره می‌شوند.", "Explore chapters, practice, quizzes, and study tools. Your app data stays on your device.")}
      />

      <div className="grid auto-rows-[minmax(190px,auto)] gap-4 md:grid-cols-6">
        <Reveal className="md:col-span-4">
          <Spot className="h-full rounded-3xl p-7">
            <IconBox>
              <FlaskConical className="h-6 w-6" />
            </IconBox>
            <h3 className="mt-5 text-xl font-black">{tr("مدل‌های تعاملی", "Interactive models")}</h3>
            <p className="muted mt-2 max-w-md text-sm leading-8">
              {tr("جرم، حجم، بار، فاصله و شتاب را تغییر بده و اثرش را همان لحظه روی نمودار و مدل ببین؛ نه فقط فرمول، بلکه شهود.", "Adjust mass, volume, charge, distance, and acceleration; see how each change affects the model and graph in real time.")}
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
                <Counter to={26} />
              </div>
              <div className="mt-2 font-bold">{tr("فصل آموزشی", "chapters")}</div>
              <div className="muted mt-1 text-xs leading-6">{tr("۱۱ فصل علوم تجربی و ۱۵ فصل ریاضی‌فیزیک", "11 experimental-science and 15 mathematics-track chapters")}</div>
            </div>
          </Spot>
        </Reveal>

        <Reveal delay={0.04} className="md:col-span-2">
          <Spot className="h-full rounded-3xl p-7">
            <IconBox>
              <ClipboardCheck className="h-6 w-6" />
            </IconBox>
            <h3 className="mt-5 text-lg font-black">{tr("تمرین و آزمون", "Practice and quizzes")}</h3>
            <p className="muted mt-2 text-sm leading-8">{tr("پس از مرور هر فصل، خودت را بسنج.", "Check your understanding after each chapter.")}</p>
          </Spot>
        </Reveal>

        <Reveal delay={0.08} className="md:col-span-2">
          <Spot className="h-full rounded-3xl p-7">
            <IconBox>
              <WifiOff className="h-6 w-6" />
            </IconBox>
            <h3 className="mt-5 text-lg font-black">{tr("اجرای آفلاین", "Offline access")}</h3>
            <p className="muted mt-2 text-sm leading-8">{tr("بخش‌های آموزشی پس از دریافت فایل‌های لازم، بدون اینترنت اجرا می‌شوند.", "The learning experience works offline after the required files are downloaded.")}</p>
          </Spot>
        </Reveal>

        <Reveal delay={0.12} className="md:col-span-2">
          <Spot className="h-full rounded-3xl p-7">
            <IconBox>
              <DatabaseBackup className="h-6 w-6" />
            </IconBox>
            <h3 className="mt-5 text-lg font-black">{tr("پشتیبان JSON", "JSON backup")}</h3>
            <p className="muted mt-2 text-sm leading-8">{tr("داده‌هایت را به‌سادگی بین دستگاه‌ها منتقل کن.", "Move your saved data between devices with a simple export.")}</p>
          </Spot>
        </Reveal>

        <Reveal className="md:col-span-3">
          <Spot className="flex h-full items-center gap-5 rounded-3xl p-7">
            <IconBox>
              <ImageIcon className="h-6 w-6" />
            </IconBox>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="gradient-text text-4xl font-black">
                  <Counter to={88} />
                </span>
                  <span className="font-bold">{tr("پیش‌نمایش تصویری", "image previews")}</span>
              </div>
              <p className="muted mt-1 text-sm leading-7">
                {tr("۸۸ تصویر WebP با ابعاد ", "88 WebP images at ")}<span dir="ltr" className="font-mono">{tr("۹۶۰ × ۶۰۰", "960 × 600")}</span>{tr(". نسخهٔ اصلی ۱۶K در بسته نیست.", ". Full-resolution 16K originals are not included.")}
              </p>
            </div>
          </Spot>
        </Reveal>

        <Reveal delay={0.08} className="md:col-span-3">
          <Spot className="flex h-full items-center justify-between gap-5 rounded-3xl p-7">
            <div>
              <h3 className="text-lg font-black">{tr("تم روشن و تیره", "Light and dark themes")}</h3>
              <p className="muted mt-2 text-sm leading-7">{tr("میان کرم و زیتونی روشن، یا مشکی و سبز جنگلی انتخاب کن.", "Choose warm cream and olive, or absolute black and forest green.")}</p>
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
      </div>
    </Container>
  );
}
