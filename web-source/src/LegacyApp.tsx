import { useEffect, useState } from "react";
import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import Header from "./components/LegacyHeader";
import ScrollProgress from "./components/ScrollProgress";
import Hero from "./components/LegacyHero";
import Features from "./components/Features";
import StudyPath from "./components/LegacyStudyPath";
import LearningDashboard from "./components/LegacyLearningDashboard";
import Lab from "./components/Lab";
import FormulaLibrary from "./components/LegacyFormulaLibrary";
import Chapters from "./components/LegacyChapters";
import Download from "./components/Download";
import Books from "./components/Books";
import HeritageExperience from "./components/HeritageExperience";
import Footer, { About, BackToTop, Contact, Faq } from "./components/LegacyFooter";
import { Container, DeferredMount, SectionHeading } from "./components/ui";
import { isEnglish, tr } from "./utils/i18n";
import { installDocumentVisibilityPause } from "./utils/document-visibility";

function DeferredSectionPlaceholder({ id, className = "" }: { id: string; className?: string }) {
  const skeletonRows = className.includes("chapters") ? 9 : 4;
  return <div id={id} className={`deferred-content-placeholder ${className}`} aria-hidden="true">{Array.from({ length: skeletonRows }, (_, index) => <span key={index} />)}</div>;
}

function readSavedDarkTheme() {
  try {
    const saved = window.localStorage.getItem("theme");
    if (saved === "system") window.localStorage.setItem("theme", "light");
    return saved === "dark";
  } catch {
    // Storage may be unavailable in private browsing or restricted contexts.
    return false;
  }
}

export default function App() {
  const [dark, setDark] = useState(readSavedDarkTheme);

  useEffect(() => installDocumentVisibilityPause(), []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.lang = isEnglish() ? "en" : "fa";
    document.documentElement.dir = isEnglish() ? "ltr" : "rtl";
    const themeColor = getComputedStyle(document.documentElement).getPropertyValue("--theme-color").trim();
    if (themeColor) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColor);
  }, [dark]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === "theme") setDark(event.newValue === "dark");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggleThemeAppearance = () => {
    const nextDark = !dark;
    setDark(nextDark);
    try {
      window.localStorage.setItem("theme", nextDark ? "dark" : "light");
    } catch {
      // The current tab still changes theme when storage is unavailable.
    }
  };

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}>
      <LazyMotion features={domAnimation} strict>
        <>
        <a
          href="#main"
          className="sr-only z-[60] rounded-xl bg-brand-600 px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:right-4 focus:top-4"
        >
          {tr("پرش به محتوای اصلی", "Skip to main content")}
        </a>
        <ScrollProgress />
        <Header dark={dark} onToggleAppearance={toggleThemeAppearance} />
        <main id="main" tabIndex={-1}>
          <Hero />
          <Features edition="single-file" />
          <StudyPath />
          <LearningDashboard />
          <Container id="lab">
            <SectionHeading
              eyebrow={tr("آزمایشگاه تعاملی", "INTERACTIVE LAB")}
              title={
                <>
                  {isEnglish() ? <>Physics you can <span className="gradient-text">explore</span></> : <>آزمایشگاهی که <span className="gradient-text">توی جیبته</span></>}
                </>
              }
              desc={tr("چند نمونه از مدل‌های برنامه را همین‌جا امتحان کن؛ کمیت‌ها را تغییر بده و نتیجه را همان لحظه ببین.", "Try interactive physics models: adjust the variables and see the results update instantly.")}
            />
            <DeferredMount activationEvent="atavision:open-lab" minHeight="clamp(32rem, 70vh, 46rem)">
              <Lab />
            </DeferredMount>
          </Container>
          <DeferredMount anchorId="formulas" minHeight="clamp(38rem, 75vh, 54rem)" placeholder={<DeferredSectionPlaceholder id="formulas" className="deferred-content-placeholder-formulas" />}>
            <FormulaLibrary />
          </DeferredMount>
          <DeferredMount anchorId="chapters" activationEvent="atavision:search-chapter" minHeight="clamp(56rem, 115vh, 78rem)" placeholder={<DeferredSectionPlaceholder id="chapters" className="deferred-content-placeholder-chapters" />}>
            <Chapters />
          </DeferredMount>
          <DeferredMount anchorId="download" minHeight="clamp(28rem, 56vh, 38rem)" placeholder={<DeferredSectionPlaceholder id="download" className="deferred-content-placeholder-download" />}>
            <Download />
          </DeferredMount>
          <DeferredMount anchorId="books" minHeight="18rem" placeholder={<DeferredSectionPlaceholder id="books" className="deferred-content-placeholder-books" />}>
            <Books />
          </DeferredMount>
          <DeferredMount anchorId="heritage" minHeight="clamp(34rem, 72vh, 50rem)" placeholder={<DeferredSectionPlaceholder id="heritage" className="deferred-content-placeholder-heritage" />}>
            <HeritageExperience />
          </DeferredMount>
          <DeferredMount anchorId="about" minHeight="clamp(26rem, 54vh, 38rem)" placeholder={<DeferredSectionPlaceholder id="about" className="deferred-content-placeholder-info" />}>
            <About />
          </DeferredMount>
          <DeferredMount anchorId="contact" minHeight="clamp(30rem, 60vh, 42rem)" placeholder={<DeferredSectionPlaceholder id="contact" className="deferred-content-placeholder-info" />}>
            <Contact />
          </DeferredMount>
          <DeferredMount anchorId="faq" minHeight="clamp(30rem, 60vh, 42rem)" placeholder={<DeferredSectionPlaceholder id="faq" className="deferred-content-placeholder-info" />}>
            <Faq />
          </DeferredMount>
        </main>
        <Footer />
        <BackToTop />
        </>
      </LazyMotion>
    </MotionConfig>
  );
}
