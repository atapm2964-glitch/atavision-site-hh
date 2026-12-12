import { ArrowLeft, BookOpenCheck, Download, FlaskConical } from "lucide-react";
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
    title: tr("فرمول را تجربه کن", "Explore the models"),
    description: tr("کمیت‌ها را تغییر بده، نمودار را ببین و نتیجه را با رابطهٔ فیزیکی مقایسه کن.", "Adjust the variables, watch the model respond, and connect the result to its formula."),
    href: pathFor("laboratory"),
    action: tr("رفتن به آزمایشگاه", "Open the lab"),
  },
  {
    number: "03",
    icon: Download,
    title: tr("برای مطالعهٔ آفلاین آماده شو", "Take it offline"),
    description: tr("بستهٔ رسمی را دریافت کن؛ فایل HTML مستقل و پیش‌نمایش‌های همراه پس از دریافت بدون اینترنت باز می‌شوند.", "Download the official package; its standalone HTML app and included previews work offline after download."),
    href: pathFor("resources"),
    action: tr("مشاهدهٔ نسخه‌ها", "View downloads"),
  },
];

export default function StudyPath() {
  return (
    <Container id="start" className="study-path-section">
      <SectionHeading
        eyebrow={tr("شروع ساده، یادگیری تعاملی", "A SIMPLE WAY TO START")}
        title={<>{tr("از انتخاب مبحث تا تمرین، ", "From first topic to practice, ")}<span className="gradient-text">{tr("سه گام", "three steps")}</span></>}
        desc={tr("عطاویژن را همان‌طور که برایت مناسب است پیش ببر: اول مبحث را پیدا کن، بعد فیزیک را دست‌کاری و مشاهده کن، و در پایان نسخهٔ آفلاین را همراه داشته باش.", "Use AtaVision at your own pace: find a topic, explore the physics hands-on, then keep the offline app with you.")}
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
