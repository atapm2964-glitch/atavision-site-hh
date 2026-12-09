import { useEffect, useState } from "react";
import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Features from "./components/Features";
import StudyPath from "./components/StudyPath";
import LearningDashboard from "./components/LearningDashboard";
import Lab from "./components/Lab";
import FormulaLibrary from "./components/FormulaLibrary";
import Chapters from "./components/Chapters";
import Download from "./components/Download";
import Books from "./components/Books";
import Footer, { About, BackToTop, Faq } from "./components/Footer";
import { Container, DeferredMount, SectionHeading } from "./components/ui";
import { isEnglish, tr } from "./utils/i18n";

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
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? true;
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
    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let x = 50;
    let y = 34;
    let depth = 0;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const root = document.documentElement;
      root.style.setProperty("--pointer-x", `${x.toFixed(1)}%`);
      root.style.setProperty("--pointer-y", `${y.toFixed(1)}%`);
      root.style.setProperty("--glass-scroll-a", `${(-depth * 38).toFixed(1)}px`);
      root.style.setProperty("--glass-scroll-b", `${(depth * 24).toFixed(1)}px`);
      root.style.setProperty("--glass-scroll-c", `${(-depth * 58).toFixed(1)}px`);
    };
    const queuePaint = () => { if (!frame) frame = window.requestAnimationFrame(paint); };
    const onPointerMove = (event: PointerEvent) => {
      if (!finePointer.matches || reducedMotion.matches || event.pointerType !== "mouse") return;
      x = Math.max(0, Math.min(100, event.clientX / window.innerWidth * 100));
      y = Math.max(0, Math.min(100, event.clientY / window.innerHeight * 100));
      queuePaint();
    };
    const onPointerLeave = () => { x = 50; y = 34; queuePaint(); };
    const onScroll = () => {
      if (reducedMotion.matches) return;
      const range = document.documentElement.scrollHeight - window.innerHeight;
      depth = range > 0 ? Math.max(0, Math.min(1, window.scrollY / range)) : 0;
      queuePaint();
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const systemTheme = window.matchMedia?.("(prefers-color-scheme: dark)");
    const onSystemChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== "theme") return;
      setThemeMode(event.newValue === "dark" || event.newValue === "light" || event.newValue === "system" ? event.newValue : "system");
    };

    systemTheme?.addEventListener?.("change", onSystemChange);
    window.addEventListener("storage", onStorage);
    return () => {
      systemTheme?.removeEventListener?.("change", onSystemChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const cycleTheme = () => {
    const next: ThemeMode = themeMode === "system" ? "light" : themeMode === "light" ? "dark" : "system";
    setThemeMode(next);
    try {
      window.localStorage.setItem("theme", next);
    } catch {
      // The current tab still changes theme even when storage is unavailable.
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
        <div className="aurora" aria-hidden>
          <span />
          <span />
          <span />
        </div>
        <div className="noise" aria-hidden />

        <Header themeMode={themeMode} toggle={cycleTheme} />
        <main id="main" tabIndex={-1}>
          <Hero />
          <Features />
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
          <About />
          <Faq />
        </main>
        <Footer />
        <BackToTop />
        </>
      </LazyMotion>
    </MotionConfig>
  );
}
