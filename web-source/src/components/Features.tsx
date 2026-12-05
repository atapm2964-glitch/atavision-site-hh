import { motion } from "motion/react";
import { ClipboardCheck, DatabaseBackup, FlaskConical, Image as ImageIcon, Moon, Sun, WifiOff, BookOpen } from "lucide-react";
import { Container, Counter, Reveal, SectionHeading, Spot } from "./ui";
import { cn } from "../utils/cn";

function IconBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--mainframe-accent)] text-[var(--mainframe-contrast)] shadow-lg shadow-black/20">
      {children}
    </div>
  );
}

function MiniWave() {
  return (
    <svg viewBox="0 0 400 90" className="mt-6 w-full" aria-hidden>
      <defs>
        <linearGradient id="fw" x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#9ca3af" />
        </linearGradient>
      </defs>
      {[0, 1, 2].map((i) => (
        <motion.path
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
      ))}
    </svg>
  );
}

export default function Features() {
  return (
    <Container id="features">
      <SectionHeading
        eyebrow="INSIDE THE APPLICATION"
        title={
          <>
            هرچه برای مرور فیزیک لازم داری، <span className="gradient-text">در یک برنامه</span>
          </>
        }
        desc="برنامه شامل فصل‌ها، تمرین‌ها، آزمون‌ها و ابزار مطالعه است. داده‌های برنامه روی دستگاه ذخیره می‌شوند."
      />

      <div className="grid auto-rows-[minmax(190px,auto)] gap-4 md:grid-cols-6">
        <Reveal className="md:col-span-4">
          <Spot className="h-full rounded-3xl p-7">
            <IconBox>
              <FlaskConical className="h-6 w-6" />
            </IconBox>
            <h3 className="mt-5 text-xl font-black">مدل‌های تعاملی</h3>
            <p className="muted mt-2 max-w-md text-sm leading-8">
              جرم، حجم، بار، فاصله و شتاب را تغییر بده و اثرش را همان لحظه روی نمودار و مدل ببین؛ نه فقط فرمول، بلکه شهود.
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
              <div className="mt-2 font-bold">فصل آموزشی</div>
              <div className="muted mt-1 text-xs leading-6">۱۱ فصل علوم تجربی و ۱۵ فصل ریاضی‌فیزیک</div>
            </div>
          </Spot>
        </Reveal>

        <Reveal delay={0.04} className="md:col-span-2">
          <Spot className="h-full rounded-3xl p-7">
            <IconBox>
              <ClipboardCheck className="h-6 w-6" />
            </IconBox>
            <h3 className="mt-5 text-lg font-black">تمرین و آزمون</h3>
            <p className="muted mt-2 text-sm leading-8">پس از مرور هر فصل، خودت را بسنج.</p>
          </Spot>
        </Reveal>

        <Reveal delay={0.08} className="md:col-span-2">
          <Spot className="h-full rounded-3xl p-7">
            <IconBox>
              <WifiOff className="h-6 w-6" />
            </IconBox>
            <h3 className="mt-5 text-lg font-black">اجرای آفلاین</h3>
            <p className="muted mt-2 text-sm leading-8">بخش‌های آموزشی پس از دریافت فایل‌های لازم، بدون اینترنت اجرا می‌شوند.</p>
          </Spot>
        </Reveal>

        <Reveal delay={0.12} className="md:col-span-2">
          <Spot className="h-full rounded-3xl p-7">
            <IconBox>
              <DatabaseBackup className="h-6 w-6" />
            </IconBox>
            <h3 className="mt-5 text-lg font-black">پشتیبان JSON</h3>
            <p className="muted mt-2 text-sm leading-8">داده‌هایت را به‌سادگی بین دستگاه‌ها منتقل کن.</p>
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
                <span className="font-bold">تصویر اصلی</span>
              </div>
              <p className="muted mt-1 text-sm leading-7">
                با ابعاد <span dir="ltr" className="font-mono">۱۵۳۶۰ × ۹۶۰۰</span> در بسته‌های کامل
              </p>
            </div>
          </Spot>
        </Reveal>

        <Reveal delay={0.08} className="md:col-span-3">
          <Spot className="flex h-full items-center justify-between gap-5 rounded-3xl p-7">
            <div>
              <h3 className="text-lg font-black">تم روشن و تیره</h3>
              <p className="muted mt-2 text-sm leading-7">ظاهر سایت با برنامه همسان است.</p>
            </div>
            <div className="flex shrink-0 gap-2">
              {[Sun, Moon].map((I, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex h-14 w-14 items-center justify-center rounded-2xl border hairline",
                    i === 0 ? "bg-[var(--mainframe-accent)] text-[var(--mainframe-contrast)]" : "bg-[var(--card)] text-[var(--text)]"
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
