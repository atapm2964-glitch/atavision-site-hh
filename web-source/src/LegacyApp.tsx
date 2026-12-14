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
import { getMediaQueryList, matchesMediaQuery, subscribeMediaQuery } from "./utils/media";

export type ThemeMode = "system" | "light" | "dark";

function readSavedTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem("theme");
    return saved === "dark" || saved === "light" || saved === "system" ? saved : "system";
  } catch {
    // Storage may be unavailable in private browsing or restricted contexts.
    return "system";
  }
}

function readSystemTheme() {
  return matchesMediaQuery("(prefers-color-scheme: dark)");
}

export default function App() {
  const [themeMode, setThemeMode] = useState<ThemeMode>(readSavedTheme);
  const [systemDark, setSystemDark] = useState(readSystemTheme);
  const dark = themeMode === "dark" || (themeMode === "system" && systemDark);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.lang = isEnglish() ? "en" : "fa";
    document.documentElement.dir = isEnglish() ? "ltr" : "rtl";
    const themeColor = getComputedStyle(document.documentElement).getPropertyValue("--theme-color").trim();
    if (themeColor) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColor);
  }, [dark]);

  useEffect(() => {
    const systemTheme = getMediaQueryList("(prefers-color-scheme: dark)");
    const onSystemChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== "theme") return;
      setThemeMode(event.newValue === "dark" || event.newValue === "light" || event.newValue === "system" ? event.newValue : "system");
    };

    const unsubscribeSystemTheme = subscribeMediaQuery(systemTheme, onSystemChange);
    window.addEventListener("storage", onStorage);
    return () => {
      unsubscribeSystemTheme();
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const saveThemeMode = (next: ThemeMode) => {
    setThemeMode(next);
    try {
      window.localStorage.setItem("theme", next);
    } catch {
      // The current tab still changes theme when storage is unavailable.
    }
  };
  const toggleThemeAppearance = () => saveThemeMode(dark ? "light" : "dark");
  const useSystemTheme = () => saveThemeMode("system");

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
        <Header themeMode={themeMode} dark={dark} onToggleAppearance={toggleThemeAppearance} onUseSystem={useSystemTheme} />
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
          <FormulaLibrary />
          <Chapters />
          <Download />
          <Books />
          <HeritageExperience />
          <About />
          <Contact />
          <Faq />
        </main>
        <Footer />
        <BackToTop />
        </>
      </LazyMotion>
    </MotionConfig>
  );
}
