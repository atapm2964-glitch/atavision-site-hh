import { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Features from "./components/Features";
import Lab from "./components/Lab";
import Chapters from "./components/Chapters";
import Download from "./components/Download";
import Books from "./components/Books";
import Footer, { About, BackToTop, Faq } from "./components/Footer";
import { Container, SectionHeading } from "./components/ui";
import { isEnglish, tr } from "./utils/i18n";

function readSavedTheme(): "dark" | "light" | null {
  try {
    const saved = window.localStorage.getItem("theme");
    return saved === "dark" || saved === "light" ? saved : null;
  } catch {
    // Storage may be unavailable in private browsing or restricted contexts.
    return null;
  }
}

function readInitialTheme() {
  const saved = readSavedTheme();
  if (saved === "dark") return true;
  if (saved === "light") return false;
  return document.documentElement.classList.contains("dark");
}

export default function App() {
  const [dark, setDark] = useState(readInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.lang = isEnglish() ? "en" : "fa";
    document.documentElement.dir = isEnglish() ? "ltr" : "rtl";
    const themeColor = getComputedStyle(document.documentElement).getPropertyValue("--theme-color").trim();
    if (themeColor) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColor);
  }, [dark]);

  useEffect(() => {
    const systemTheme = window.matchMedia?.("(prefers-color-scheme: dark)");
    const followSystem = () => setDark(systemTheme?.matches ?? true);
    const onSystemChange = (event: MediaQueryListEvent) => {
      if (readSavedTheme() === null) setDark(event.matches);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key !== "theme") return;
      if (event.newValue === "dark") setDark(true);
      else if (event.newValue === "light") setDark(false);
      else followSystem();
    };

    systemTheme?.addEventListener?.("change", onSystemChange);
    window.addEventListener("storage", onStorage);
    return () => {
      systemTheme?.removeEventListener?.("change", onSystemChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    try {
      window.localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // The current tab still changes theme even when storage is unavailable.
    }
  };

  return (
    <MotionConfig reducedMotion="user">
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

      <Header dark={dark} toggle={toggleTheme} />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Features />
        <Container id="lab">
          <SectionHeading
            eyebrow="INTERACTIVE LAB"
            title={
              <>
                {isEnglish() ? <>Physics you can <span className="gradient-text">explore</span></> : <>آزمایشگاهی که <span className="gradient-text">توی جیبته</span></>}
              </>
            }
            desc={tr("چند نمونه از مدل‌های برنامه را همین‌جا امتحان کن؛ کمیت‌ها را تغییر بده و نتیجه را همان لحظه ببین.", "Try interactive physics models: adjust the variables and see the results update instantly.")}
          />
          <Lab />
        </Container>
        <Chapters />
        <Download />
        <Books />
        <About />
        <Faq />
      </main>
      <Footer />
      <BackToTop />
      </>
    </MotionConfig>
  );
}
