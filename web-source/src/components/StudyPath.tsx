import { ArrowLeft, BookOpenCheck, FlaskConical } from "lucide-react";
import { Container, Reveal, SectionHeading, Spot } from "./ui";
import { faDigits } from "../data";
import { cn } from "../utils/cn";
import { isEnglish, tr } from "../utils/i18n";
import { gradePath, pathFor } from "../routing";

const steps = [
  {
    number: "01",
    icon: BookOpenCheck,
    title: tr("فصل مناسب را پیدا کن", "Find your chapter"),
    description: tr("پایه و رشته‌ات را انتخاب کن و نقشهٔ فصل‌های دهم تا دوازدهم را ببین.", "Choose a grade and study track to browse the chapter maps for grades 10–12."),
    href: gradePath(10),
    action: tr("دیدن فصل‌ها", "Browse chapters"),
  },
  {
    number: "02",
    icon: FlaskConical,
    title: tr("مدل را بررسی کن", "Explore the models"),
    description: tr("در مدل‌های مرتبط، کمیت‌ها را تغییر بده و ببین نتیجه چطور عوض می‌شود.", "Change the inputs in a model and see how its results respond."),
    href: pathFor("laboratory"),
    action: tr("رفتن به آزمایشگاه", "Open the lab"),
  },
  {
    number: "03",
    icon: BookOpenCheck,
    title: tr("نسخهٔ مناسب را پیدا کن", "Find the right app"),
    description: tr("گزینه‌های دریافت فعلی برای اندروید و Windows را در یک‌جا ببین.", "See the current Android and Windows download options in one place."),
    href: pathFor("resources"),
    action: tr("دیدن گزینه‌ها", "View options"),
  },
];

export default function StudyPath() {
  return (
    <Container id="start" className="study-path-section">
      <SectionHeading
        eyebrow={tr("شروع ساده، یادگیری تعاملی", "A SIMPLE WAY TO START")}
        title={<>{tr("از انتخاب مبحث تا تمرین، ", "From first topic to practice, ")}<span className="gradient-text">{tr("سه گام", "three steps")}</span></>}
        desc={tr("عطاویژن را همان‌طور که برایت مناسب است پیش ببر: مبحثی پیدا کن، فیزیک را با مدل‌ها بررسی کن و گزینه‌های دریافت را ببین.", "Use AtaVision at your own pace: find a topic, explore physics with interactive models, and browse the available apps.")}
      />

      <div className="study-path-grid">
        {steps.map(({ number, icon: Icon, title, description, href, action }, index) => (
          <Reveal key={number} delay={index * 0.08} className="study-path-reveal">
            <Spot as="article" className="study-path-card group h-full rounded-3xl p-6 md:p-7">
              <div className="study-path-card-top">
                <span className="study-path-number" dir="ltr">{faDigits(number)}</span>
                <span className="study-path-icon"><Icon aria-hidden="true" className="h-5 w-5" /></span>
              </div>
              <h3 className="mt-6 text-xl font-black">{title}</h3>
              <p className="muted mt-2 min-h-[4.5rem] text-sm leading-8">{description}</p>
              <a className="study-path-link" href={href}>
                {action}
                <ArrowLeft aria-hidden="true" className={cn("h-4 w-4 transition-transform", isEnglish() ? "rotate-180 group-hover:translate-x-1" : "group-hover:-translate-x-1")} />
              </a>
            </Spot>
          </Reveal>
        ))}
      </div>
    </Container>
  );
}
