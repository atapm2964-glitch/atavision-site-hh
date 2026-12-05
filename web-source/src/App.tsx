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

export default function App() {
  const [dark, setDark] = useState(true);
  const [themeReady, setThemeReady] = useState(false);

  useEffect(() => {
    try {
      setDark(localStorage.getItem("theme") !== "light");
    } catch {
      setDark(true);
    }
    setThemeReady(true);
  }, []);

  useEffect(() => {
    if (!themeReady) return;
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      /* storage unavailable */
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#060914" : "#f5f7ff");
  }, [dark, themeReady]);

  return (
    <MotionConfig reducedMotion="user">
      <>
        <a
          href="#main"
          className="sr-only z-[60] rounded-xl bg-brand-600 px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:right-4 focus:top-4"
        >
          پرش به محتوای اصلی
        </a>
        <div className="aurora" aria-hidden>
          <span />
          <span />
          <span />
        </div>
        <div className="noise" aria-hidden />

        <Header dark={dark} toggle={() => setDark((d) => !d)} />
        <main id="main">
          <Hero />
          <Features />
          <Container id="lab">
            <SectionHeading
              eyebrow="INTERACTIVE LAB"
              title={
                <>
                  آزمایشگاهی که <span className="gradient-text">توی جیبته</span>
              </>
            }
            desc="چند نمونه از مدل‌های برنامه را همین‌جا امتحان کن؛ کمیت‌ها را تغییر بده و نتیجه را همان لحظه ببین."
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
