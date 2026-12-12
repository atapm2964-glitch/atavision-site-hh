import { ArrowLeft, BookOpen, CircleHelp, Download, FlaskConical, Landmark, Search, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import Hero from "../components/Hero";
import Features from "../components/Features";
import StudyPath from "../components/StudyPath";
import LearningDashboard from "../components/LearningDashboard";
import Lab from "../components/Lab";
import FormulaLibrary from "../components/FormulaLibrary";
import DownloadSection from "../components/Download";
import Books from "../components/Books";
import HeritageExperience from "../components/HeritageExperience";
import { QuickQuiz } from "../components/Lab";
import { HeritageMark } from "../components/Heritage";
import { SectionHeading } from "../components/ui";
import { ARCHIVE_FILE } from "../data";
import { curriculum, type CurriculumChapter } from "../curriculum";
import { formulaNotes } from "../formula-notes";
import { gradePath, labPath, pathFor, type PageKey } from "../routing";
import { isEnglish, tr } from "../utils/i18n";

const english = () => isEnglish();

function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="multipage-intro relative mx-auto mb-10 max-w-5xl overflow-hidden rounded-[2rem] border p-6 sm:p-9 md:p-12">
    <div className="multipage-intro-ornament" aria-hidden="true"><HeritageMark /></div>
    <div className="relative z-[1] max-w-3xl">
      <p className="multipage-eyebrow"><span className="multipage-eyebrow-mark"><HeritageMark /></span>{eyebrow}</p>
      <h1 className="mt-5 text-balance text-3xl font-black leading-tight sm:text-4xl md:text-5xl">{title}</h1>
      <p className="muted mt-4 max-w-2xl text-base leading-8 sm:text-lg">{description}</p>
    </div>
  </div>;
}

function PageLayout({ children }: { children: ReactNode }) {
  return <div className="multipage-shell site-container mx-auto w-full max-w-6xl px-4 sm:px-6">{children}</div>;
}

function PageLink({ href, children, secondary = false }: { href: string; children: ReactNode; secondary?: boolean }) {
  return <a href={href} className={secondary ? "multipage-link multipage-link-secondary" : "multipage-link multipage-link-primary"}>{children}<ArrowLeft aria-hidden="true" className="h-4 w-4" /></a>;
}

function HomePage() {
  const featured = curriculum.filter((item) => item.grade === 10 && item.track === "science").slice(0, 3);
  const labs = [
    { id: "density", fa: "چگالی و ویژگی‌های ماده", en: "Density and properties of matter", detailFa: "جرم و حجم را در مدل تغییر بده.", detailEn: "Adjust mass and volume in the model." },
    { id: "projectile", fa: "حرکت پرتابه", en: "Projectile motion", detailFa: "برد و اوج مسیر را با پارامترها ببین.", detailEn: "Explore range and peak height by changing parameters." },
    { id: "ohm", fa: "مدار و قانون اهم", en: "Circuits and Ohm's law", detailFa: "ولتاژ و مقاومت را تنظیم و جریان را بررسی کن.", detailEn: "Set voltage and resistance, then examine current." },
  ];
  return <>
    <Hero />
    <Features />
    <StudyPath />
    <LearningDashboard />
    <PageLayout>
      <section className="multipage-home-block" aria-labelledby="home-grades">
        <SectionHeading eyebrow={tr("مسیرهای آموزشی", "LEARNING PATHS")} title={<>{tr("فیزیک را ", "Physics for ")}<span className="gradient-text">{tr("پایه‌به‌پایه", "every grade")}</span></>} desc={tr("نقشهٔ هر پایه جداست؛ فصل‌ها و دامنهٔ موضوعی از فهرست نسخهٔ آفلاین رسمی عطاویژن آمده‌اند.", "Each grade has its own chapter map. Chapter names and topic outlines mirror the official AtaVision offline edition.")} />
        <div id="home-grades" className="grid gap-4 md:grid-cols-3">
          {([10,11,12] as const).map((grade) => <a key={grade} href={gradePath(grade)} className="multipage-card group">
            <span className="multipage-card-number">{grade}</span><h3>{tr(`فیزیک پایهٔ ${grade}`, `Grade ${grade} physics`)}</h3>
            <p className="muted">{tr(`${curriculum.filter((chapter) => chapter.grade === grade).length} فصل در دو رشته؛ نقشهٔ موضوعی و پیوند به مدل‌های مرتبط.`, `${curriculum.filter((chapter) => chapter.grade === grade).length} chapters across two tracks, with topic maps and related models.`)}</p>
            <span className="multipage-card-action">{tr("دیدن مسیر پایه", "Open grade path")}<ArrowLeft aria-hidden="true" className="h-4 w-4" /></span>
          </a>)}
        </div>
      </section>
      <section className="multipage-home-block" aria-labelledby="home-lab">
        <SectionHeading eyebrow={tr("کاوش با دست‌کاری کمیت‌ها", "CHANGE A VARIABLE. SEE WHAT FOLLOWS.")} title={<>{tr("آزمایشگاه ", "Interactive ")}<span className="gradient-text">{tr("تعاملی", "laboratory")}</span></>} desc={tr("مدل‌های واقعی عطاویژن را در فضای آزمایشگاه اجرا کن؛ این کارت‌ها فقط میان‌بر هستند و جای شبیه‌سازی را نمی‌گیرند.", "Open the real AtaVision models in the laboratory. These cards are shortcuts, not substitutes for the simulations.")} />
        <div id="home-lab" className="grid gap-4 md:grid-cols-3">{labs.map((item) => <a key={item.id} className="multipage-card" href={labPath(item.id)}><FlaskConical aria-hidden="true" className="multipage-card-icon"/><h3>{tr(item.fa,item.en)}</h3><p className="muted">{tr(item.detailFa,item.detailEn)}</p><span className="multipage-card-action">{tr("بازکردن مدل", "Open model")}<ArrowLeft aria-hidden="true" className="h-4 w-4"/></span></a>)}</div>
      </section>
      <section className="multipage-home-block grid gap-5 lg:grid-cols-2">
        <div className="multipage-feature-panel"><p className="multipage-eyebrow"><BookOpen aria-hidden="true"/>{tr("از نقشهٔ فصل‌ها", "FROM THE CHAPTER MAP")}</p><h2>{tr("نقشهٔ فصل‌های هر پایه", "Chapter maps for each grade")}</h2><p className="muted">{tr("از چند فصل منتخب پایهٔ دهم شروع کن یا نقشهٔ کامل پایه‌ها و رشته‌ها را ببین.", "Start with selected Grade 10 chapters or browse the full map for every grade and track.")}</p><ul className="multipage-topic-list">{featured.map((chapter) => <li key={chapter.id}><span>{english()?chapter.titleEn:chapter.titleFa}</span><span className="muted">{(english()?chapter.scopeEn:chapter.scopeFa).slice(0,2).join(" · ")}</span></li>)}</ul><PageLink href={gradePath(10)}>{tr("همهٔ فصل‌های دهم", "All Grade 10 chapters")}</PageLink></div>
        <div className="multipage-feature-panel exam-preview"><p className="multipage-eyebrow"><CircleHelp aria-hidden="true"/>{tr("مرور کوتاه", "QUICK REVIEW")}</p><h2>{tr("یک آزمون چهارپرسشی", "A four-question quiz")}</h2><p className="muted">{tr("آزمون موجود فیزیک با بازخورد و توضیح پاسخ‌ها؛ در حال حاضر آزمون پایه‌ای یا فصل‌بندی‌شده در نسخهٔ وب نداریم.", "The existing physics quiz gives feedback and explanations. The web edition does not currently offer grade- or chapter-specific tests.")}</p><PageLink href={pathFor("exams")}>{tr("رفتن به مرکز آزمون", "Open practice center")}</PageLink></div>
      </section>
      <section className="multipage-home-block grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center"><div><p className="multipage-eyebrow"><Landmark aria-hidden="true"/>{tr("علم امروز · ریشه‌های ایرانی", "MODERN SCIENCE · PERSIAN HERITAGE")}</p><h2 className="mt-3 text-2xl font-black">{tr("هویت زیتونی، میراث با ارجاع روشن", "Olive Cream, with clearly attributed heritage references")}</h2><p className="muted mt-3 max-w-3xl leading-8">{tr("جزئیات هخامنشی و هندسهٔ ایرانی الهام‌بخش زبان بصری‌اند؛ طرح‌های معاصر به‌عنوان بازسازی تاریخی معرفی نمی‌شوند.", "Achaemenid and Persian geometric references inform the visual language; contemporary motifs are not presented as historical reconstructions.")}</p></div><PageLink href={pathFor("about")} secondary>{tr("دربارهٔ پروژه", "About the project")}</PageLink></section>
    </PageLayout>
  </>;
}

const formulaLabels: Record<string, string> = { density:"ρ = m / V", energy:"K = ½ m v²", pressure:"p = F⊥ / A", coulomb:"F = k·|q₁q₂| / r²", ohm:"V = I · R", kinematics:"Δx = v₀t + ½at²", newton:"ΣF = m · a", wave:"v = λ · f", period:"T = 1 / f", spring:"T = 2π √(m / k)" };

function GradePage({ grade }: { grade: 10 | 11 | 12 }) {
  const [track, setTrack] = useState<"all" | "science" | "math">("all");
  const chapters = useMemo(() => curriculum.filter((chapter) => chapter.grade === grade && (track === "all" || chapter.track === track)), [grade, track]);
  const formulaIds = grade === 10 ? ["density","energy","pressure"] : grade === 11 ? ["coulomb","ohm"] : ["kinematics","newton","wave","period","spring"];

  useEffect(() => {
    const targetId = window.location.hash.slice(1);
    if (!targetId) return;
    window.requestAnimationFrame(() => document.getElementById(targetId)?.scrollIntoView({ block: "start" }));
  }, [grade]);
  return <PageLayout>
    <PageIntro eyebrow={tr(`پایهٔ ${grade} · نقشهٔ یادگیری`, `GRADE ${grade} · LEARNING MAP`)} title={tr(`فیزیک پایهٔ ${grade}`, `Grade ${grade} Physics`)} description={tr("نقشهٔ فصل‌ها و محورهای هر دو رشته را ببین و از پیوندها به مدل‌ها یا منابع موجود برو. عنوان‌ها و ریزموضوع‌ها از فصل‌نامهٔ داخل بستهٔ رسمی آفلاین عطاویژن ۸۸.۰.۰.۱۳ بازخوانی شده‌اند؛ نسخهٔ کتاب درسی را در پایگاه رسمی بررسی کن.", "Browse the chapter map and topic headings for both study tracks, then follow links to existing models and resources. Titles and topic lists mirror AtaVision's 88.0.0.13 offline edition; verify the current textbook edition with the official portal.")} />
    <div className="multipage-grade-toolbar" role="group" aria-label={tr("فیلتر رشته", "Filter by track")}>{(["all","science","math"] as const).map((value) => <button key={value} type="button" aria-pressed={track===value} onClick={() => setTrack(value)}>{value === "all" ? tr("هر دو رشته","Both tracks") : value === "science" ? tr("علوم تجربی","Experimental sciences") : tr("ریاضی‌فیزیک","Mathematics")}</button>)}</div>
    <p className="muted mb-5" role="status" aria-live="polite">{chapters.length} {tr("فصل در این فیلتر", "chapters in this view")}</p>
    <div className="grid gap-4 md:grid-cols-2">
      {chapters.map((chapter) => <ChapterCard key={chapter.id} chapter={chapter} />)}
    </div>
    <section className="multipage-home-block">
      <SectionHeading eyebrow={tr("روابط مرتبط", "RELATED EXPRESSIONS")} title={<>{tr("فرمول‌های منتخب پایهٔ ", "Selected Grade ")}<span className="gradient-text">{grade}</span></>} desc={tr("فهرست کوتاهی از روابط موجود در برنامه؛ تعاریف نمادها و یکاها در کتابخانهٔ فرمول‌ها آمده است.", "A small set of expressions already included in the app. See the formula library for symbol definitions and units.")} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{formulaIds.map((id) => { const note = formulaNotes[id]; const formula = formulaLabels[id]; return <a className="multipage-formula-link" href={pathFor("formulas")} key={id}><code dir="ltr">{formula}</code><span>{tr(note.noteFa,note.noteEn)}</span></a>; })}</div>
    </section>
    <section className="multipage-feature-panel"><h2>{tr("محدودهٔ محتوای آنلاین", "What the online edition includes")}</h2><p className="muted leading-8">{tr("این صفحه نقشهٔ فصل‌هاست، نه درس‌نامهٔ کامل. نسخهٔ وب فعلی مدل‌های تعاملی منتخب و یک آزمون کوتاه عمومی دارد؛ پیشرفت فصل‌به‌فصل و آزمون اختصاصی هر فصل در این رابط ادعا نمی‌شود. برای تجربهٔ آفلاین موجود از بستهٔ رسمی استفاده کن.", "This page is a chapter map, not a complete textbook. The current web app includes selected interactive models and one general short quiz; chapter-by-chapter progress and dedicated chapter tests are not claimed here. Use the official package for the existing offline learning experience.")}</p><div className="mt-5 flex flex-wrap gap-3"><PageLink href={pathFor("exams")} secondary>{tr("آزمون کوتاه", "Short quiz")}</PageLink><a className="multipage-link multipage-link-primary" href={`/${ARCHIVE_FILE}`}><Download aria-hidden="true" className="h-4 w-4"/>{tr("دریافت بستهٔ رسمی آفلاین", "Download official offline package")}</a></div></section>
  </PageLayout>;
}

function ChapterCard({ chapter }: { chapter: CurriculumChapter }) {
  const title = english() ? chapter.titleEn : chapter.titleFa;
  const scope = english() ? chapter.scopeEn : chapter.scopeFa;
  return <article id={chapter.id} className="multipage-chapter-card"><div className="multipage-chapter-index" dir="ltr">{chapter.id.slice(-1)}</div><div className="min-w-0"><div className="multipage-chapter-track">{chapter.track === "science" ? tr("علوم تجربی","Experimental sciences") : tr("ریاضی‌فیزیک","Mathematics")}</div><h2>{title}</h2><ul>{scope.map((item) => <li key={item}>{item}</li>)}</ul>{chapter.experiments.length > 0 ? <div className="multipage-chapter-links">{chapter.experiments.map((id) => <a key={id} href={labPath(id)}>{tr("مدل مرتبط", "Related model")} · {id}</a>)}</div> : <p className="muted mt-3 text-xs">{tr("در آزمایشگاه وب فعلی مدل اختصاصی این فصل موجود نیست.","No dedicated model for this chapter is currently available in the web laboratory.")}</p>}</div></article>;
}

const labTopics = [
  { titleFa:"ماده و اندازه‌گیری",titleEn:"Matter & measurement",items:["density","converter"] },
  { titleFa:"حرکت و نیرو",titleEn:"Motion & forces",items:["newton","projectile","pendulum"] },
  { titleFa:"موج و نور",titleEn:"Waves & optics",items:["wave","optics"] },
  { titleFa:"الکتریسیته",titleEn:"Electricity",items:["coulomb","ohm"] },
  { titleFa:"مرور و الگو",titleEn:"Review & patterns",items:["quiz","symmetry"] },
];
const labLabels: Record<string,{fa:string;en:string}> = {
  density:{fa:"چگالی",en:"Density"},converter:{fa:"تبدیل یکا",en:"Unit converter"},newton:{fa:"قانون دوم نیوتون",en:"Newton's second law"},projectile:{fa:"پرتابه",en:"Projectile motion"},pendulum:{fa:"آونگ",en:"Pendulum"},wave:{fa:"موج",en:"Wave"},optics:{fa:"بازتاب نور",en:"Light reflection"},coulomb:{fa:"نیروی کولن",en:"Coulomb force"},ohm:{fa:"قانون اهم",en:"Ohm's law"},quiz:{fa:"آزمون چهارپرسشی",en:"Four-question quiz"},symmetry:{fa:"تقارن هندسی · نمایش ریاضی، نه آزمایش",en:"Geometric symmetry · a math demo, not an experiment"}
};

function LaboratoryPage() {
  return <PageLayout>
    <PageIntro eyebrow={tr("آزمایشگاه دیجیتال · مدل‌های محلی", "DIGITAL LAB · LOCAL MODELS")} title={tr("با تغییر کمیت‌ها، مدل را بررسی کن", "Explore each model by changing its inputs")} description={tr("مدل‌های زیر همان شبیه‌سازی‌های تعاملی موجود در برنامه‌اند؛ پارامترها در مرورگر محاسبه می‌شوند و به سرویس بیرونی نیاز ندارند.", "These are the interactive models already present in AtaVision. Parameters are calculated in the browser; no external simulation service is required.")} />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{labTopics.map((topic) => <section className="multipage-lab-topic" key={topic.titleEn}><h2><HeritageMark aria-hidden="true"/>{tr(topic.titleFa,topic.titleEn)}</h2><ul>{topic.items.map((id) => <li key={id}><a href={`#lab-simulations`} onClick={() => window.dispatchEvent(new CustomEvent("atavision:open-lab",{detail:id}))}>{english()?labLabels[id].en:labLabels[id].fa}<ArrowLeft aria-hidden="true" className="h-3.5 w-3.5"/></a></li>)}</ul></section>)}</div>
    <section id="lab-simulations" className="multipage-home-block scroll-mt-28"><SectionHeading eyebrow={tr("انتخاب فعالیت", "CHOOSE AN ACTIVITY")} title={<>{tr("همهٔ مدل‌های ", "All interactive ")}<span className="gradient-text">{tr("تعاملی", "models")}</span></>} desc={tr("زبانه‌ها مدل را عوض می‌کنند؛ در مدل‌های فیزیکی، کمیت‌ها را تغییر بده و نتیجه را ببین. تقارن هندسی یک نمایش ریاضی است و آزمون، چهار پرسش مستقل دارد.", "Tabs switch between activities. Adjust parameters in physics models. Symmetry is a mathematical demonstration, and the quiz contains four standalone questions.")} /><Lab /></section>
  </PageLayout>;
}

function ExamsPage() {
  return <PageLayout>
    <PageIntro eyebrow={tr("مرکز تمرین · نسخهٔ وب", "PRACTICE CENTER · WEB EDITION")} title={tr("یک مرور کوتاه و شفاف", "A short, transparent review")} description={tr("این صفحه فقط آزمون چهارپرسشی موجود در عطاویژن را ارائه می‌کند. پاسخ‌ها همان‌جا توضیح داده می‌شوند؛ امتیاز برای همین نشست است و جایی ارسال نمی‌شود.", "This page exposes the four-question quiz already present in AtaVision. Answers include explanations; the score is local to this session and is not sent anywhere.")} />
    <div className="multipage-quiz-disclosure"><ShieldCheck aria-hidden="true"/><p>{tr("آزمون تفکیک‌شده بر اساس پایه یا فصل، دسته‌بندی پرسش‌ها، کارنامهٔ پایدار و مرور آزمون رسمی در نسخهٔ وب موجود نیست؛ بنابراین این صفحه آن‌ها را شبیه‌سازی نمی‌کند.","Grade- or chapter-specific tests, question banks, persistent reports, and formal exam review are not part of the current web quiz, so this page does not imitate them.")}</p></div>
    <div className="mx-auto max-w-3xl"><QuickQuiz /></div>
    <div className="multipage-feature-panel mt-6"><h2>{tr("برای تمرین موضوعی", "For topic-based practice")}</h2><p className="muted">{tr("مدل‌های تعاملی را در آزمایشگاه باز کن؛ هر مدل بازخورد عددی و بصری متناسب با پارامترهای خودش می‌دهد.","Explore the interactive laboratory; each model provides numerical and visual feedback for its own parameters.")}</p><PageLink href={pathFor("laboratory")} secondary>{tr("رفتن به آزمایشگاه", "Open laboratory")}</PageLink></div>
  </PageLayout>;
}

function FormulaPage() {
  return <PageLayout><PageIntro eyebrow={tr("کتابخانهٔ علمی · جست‌وجوپذیر", "SCIENCE REFERENCE · SEARCHABLE")} title={tr("فرمول‌ها، نمادها و یکاها", "Formulas, symbols, and units")} description={tr("ده رابطهٔ موجود در عطاویژن با نمایش ریاضی KaTeX و خروجی MathML، معنی نمادها، یکاهای SI و فیلتر موضوعی. فرمول‌ها در فایل محلی‌اند و برای نمایش به شبکه نیاز ندارند.", "Ten expressions from AtaVision, rendered locally with KaTeX and MathML, with symbol definitions, SI units, search, and topic filters. No remote math service is used.")} /><FormulaLibrary /></PageLayout>;
}

function ResourcesPage() {
  return <PageLayout><PageIntro eyebrow={tr("منابع درج‌شده در پروژه", "RESOURCES LISTED IN THIS PROJECT")} title={tr("کتاب‌ها و دریافت آفلاین", "Textbooks and offline access")} description={tr("فقط موارد موجود در پروژه فهرست شده‌اند: بستهٔ رسمی مستقل، کدهای کتاب فیزیک و درگاه کتاب‌های درسی. درگاه بیرونی برای بازشدن به اینترنت نیاز دارد.", "Only resources present in this project are listed: the official standalone package, physics textbook codes, and the textbook portal. The external portal requires internet access.")} /><div className="resource-callout"><div><Download aria-hidden="true"/><h2>{tr("بستهٔ رسمی آفلاین", "Official offline package")}</h2><p className="muted">{tr("پس از دریافت، HTML و ۸۸ پیش‌نمایش همراه بسته بدون اتصال شبکه کار می‌کنند. این بسته نسخهٔ مستقل تک‌صفحه‌ای فعلی است؛ مسیرهای تازهٔ وب در ZIP بازنویسی نشده‌اند.","After download, the standalone HTML and its 88 previews work without a network connection. This package remains the current single-page offline edition; the new web routes have not been inserted into that ZIP.")}</p></div><a className="multipage-link multipage-link-primary" href={`/${ARCHIVE_FILE}`} download><Download aria-hidden="true"/>{tr("دریافت ZIP", "Download ZIP")}</a></div><Books /><DownloadSection /></PageLayout>;
}

function AboutPage() {
  return <PageLayout><PageIntro eyebrow={tr("ماموریت و هویت", "MISSION & IDENTITY")} title={tr("دربارهٔ عطاویژن", "About AtaVision")} description={tr("آزمایشگاه دیجیتال فیزیک برای دانش‌آموزان پایه‌های دهم تا دوازدهم؛ ساخته‌شده برای مشاهده، آزمودن و فهم رابطه‌های فیزیکی.", "A digital physics laboratory for Grade 10–12 learners, designed to help students observe, test, and understand physical relationships.")} /><div className="grid gap-4 md:grid-cols-2"><article className="multipage-feature-panel"><Sparkles aria-hidden="true"/><h2>{tr("فلسفهٔ طراحی", "Design philosophy")}</h2><p className="muted">{tr("آموزش تعاملی، داده‌های محلی و مسیرهای قابل استفاده با صفحه‌کلید؛ رابط Olive Cream و Liquid Glass ابزار یادگیری را برجسته می‌کند.","Interactive learning, local-first data, and keyboard-accessible paths; Olive Cream and Liquid Glass keep the learning tools in focus.")}</p></article><article className="multipage-feature-panel"><ShieldCheck aria-hidden="true"/><h2>{tr("فناوری و حریم خصوصی", "Technology and privacy")}</h2><p className="muted">{tr("نسخهٔ وب با React، TypeScript و Vite ساخته شده است. مدل‌های آموزشی در مرورگر اجرا می‌شوند و برنامه به حساب کاربری یا API سروری نیاز ندارد.","The web interface uses React, TypeScript, and Vite. Learning models run in the browser; the app does not require an account or a project API.")}</p></article></div><HeritageExperience /><div className="multipage-feature-panel"><h2>{tr("هدف آموزشی", "Educational purpose")}</h2><p className="muted">{tr("عطاویژن ابزار مکمل برای مرور فیزیک و تجربهٔ کمیت‌هاست؛ جایگزین کتاب درسی، معلم یا برنامهٔ رسمی آموزشی معرفی نمی‌شود.","AtaVision is a supplementary tool for reviewing physics and exploring quantities; it is not presented as a replacement for textbooks, teachers, or official instruction.")}</p><PageLink href={pathFor("home")} secondary>{tr("بازگشت به خانه", "Back to home")}</PageLink></div></PageLayout>;
}

function ContactPage() {
  return <PageLayout><PageIntro eyebrow={tr("ارتباط شفاف", "HONEST CONTACT INFORMATION")} title={tr("ارتباط با عطاویژن", "Contact AtaVision")} description={tr("این صفحه فقط راه‌های ارتباطی واقعی را اعلام می‌کند؛ از ساختن نشانی یا فرمِ بدون گیرنده خودداری می‌کنیم.", "This page lists only real contact methods; it does not invent an address or provide a form with no recipient.")} /><section className="multipage-contact-card"><div className="multipage-contact-icon"><Search aria-hidden="true"/></div><div><h2>{tr("راه ارتباط عمومی منتشر نشده است", "No public contact channel is listed")}</h2><p className="muted leading-8">{tr("در فایل‌ها و فرادادهٔ فعلی پروژه نشانی ایمیل، شمارهٔ تلفن، حساب پشتیبانی یا مقصد امن برای ارسال پیام ثبت نشده است. برای همین فرم پیام فعال یا وعدهٔ پاسخ‌گویی نمایش داده نمی‌شود.","The current project files and metadata do not provide a public email, telephone number, support account, or secure message destination. Therefore, no message form or response promise is shown.")}</p></div></section><p className="muted mt-5 text-sm">{tr("اطلاعات این صفحه با افزودن یک مسیر رسمی و قابل‌تأیید قابل به‌روزرسانی است.","This page can be updated when an official, verifiable channel is provided.")}</p></PageLayout>;
}

function PhysicsOverviewPage() {
  return <PageLayout><PageIntro eyebrow={tr("سه مسیر آموزشی", "THREE GRADE PATHS")} title={tr("فیزیک دهم تا دوازدهم", "Physics for Grades 10–12")} description={tr("فهرست فصل‌ها بر مبنای نقشهٔ موجود در بستهٔ رسمی عطاویژن است. پایه را انتخاب کن تا فصل‌ها و پیوندهای واقعی به مدل‌های موجود را ببینی.","Chapter maps follow the official AtaVision offline edition. Choose a grade to browse its chapters and links to existing models.")} /><div className="grid gap-4 md:grid-cols-3">{([10,11,12] as const).map((grade) => <a className="multipage-card" href={gradePath(grade)} key={grade}><span className="multipage-card-number">{grade}</span><h2>{tr(`پایهٔ ${grade}`,`Grade ${grade}`)}</h2><p className="muted">{curriculum.filter((item)=>item.grade===grade).length} {tr("فصل در رشته‌های تجربی و ریاضی","chapters across science and mathematics tracks")}</p><span className="multipage-card-action">{tr("بازکردن نقشهٔ پایه","Open grade map")}<ArrowLeft aria-hidden="true"/></span></a>)}</div></PageLayout>;
}

function NotFoundPage() {
  return <PageLayout><PageIntro eyebrow={tr("مسیر پیدا نشد", "PAGE NOT FOUND")} title={tr("این نشانی در نقشه نیست", "This page is not on the map")} description={tr("ممکن است نشانی جابه‌جا شده باشد. از صفحهٔ اصلی یا مسیرهای آموزشی استفاده کن.","This address may have moved. Continue from the homepage or a learning path.")} /><PageLink href={pathFor("home")}>{tr("رفتن به صفحهٔ اصلی", "Go to homepage")}</PageLink></PageLayout>;
}

export function RouteContent({ pageKey }: { pageKey: PageKey | null }) {
  if (!pageKey) return <NotFoundPage />;
  if (pageKey === "home") return <HomePage />;
  if (pageKey === "physics") return <PhysicsOverviewPage />;
  if (pageKey === "grade-10") return <GradePage grade={10} />;
  if (pageKey === "grade-11") return <GradePage grade={11} />;
  if (pageKey === "grade-12") return <GradePage grade={12} />;
  if (pageKey === "laboratory") return <LaboratoryPage />;
  if (pageKey === "exams") return <ExamsPage />;
  if (pageKey === "formulas") return <FormulaPage />;
  if (pageKey === "resources") return <ResourcesPage />;
  if (pageKey === "about") return <AboutPage />;
  if (pageKey === "contact") return <ContactPage />;
  return <PhysicsOverviewPage />;
}
