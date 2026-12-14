import { useEffect, useState } from "react";
import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import Header from "./components/Header";
import ScrollProgress from "./components/ScrollProgress";
import Footer, { BackToTop } from "./components/Footer";
import { RouteContent } from "./pages/Pages";
import { pageKeyForPath, routes } from "./routing";
import { isEnglish, tr } from "./utils/i18n";
import { getMediaQueryList, matchesMediaQuery, subscribeMediaQuery } from "./utils/media";

export type ThemeMode = "system" | "light" | "dark";

function readSavedTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem("theme");
    return saved === "dark" || saved === "light" || saved === "system" ? saved : "system";
  } catch {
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
  const english = isEnglish();
  const pageKey = pageKeyForPath();
  const route = routes.find((item) => item.key === pageKey);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.lang = english ? "en" : "fa";
    document.documentElement.dir = english ? "ltr" : "rtl";
    const title = route?.title[english ? "en" : "fa"] ?? tr("صفحه پیدا نشد | عطاویژن", "Page not found | AtaVision");
    const description = route?.description[english ? "en" : "fa"] ?? tr("این نشانی در عطاویژن پیدا نشد.", "This address could not be found on AtaVision.");
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", `https://atavision.ir${window.location.pathname}`);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", `https://atavision.ir${window.location.pathname}`);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute("content", title);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute("content", description);
    const themeColor = getComputedStyle(document.documentElement).getPropertyValue("--theme-color").trim();
    if (themeColor) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColor);
  }, [dark, english, route]);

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

  return <MotionConfig reducedMotion="user" transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}>
    <LazyMotion features={domAnimation} strict>
      <>
        <a href="#main" className="sr-only z-[60] rounded-xl bg-brand-600 px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:right-4 focus:top-4">{tr("پرش به محتوای اصلی", "Skip to main content")}</a>
        <ScrollProgress />
        <Header themeMode={themeMode} dark={dark} onToggleAppearance={toggleThemeAppearance} onUseSystem={useSystemTheme} />
        <main id="main" tabIndex={-1}><RouteContent pageKey={pageKey} /></main>
        <Footer />
        <BackToTop />
      </>
    </LazyMotion>
  </MotionConfig>;
}
