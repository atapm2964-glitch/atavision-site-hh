import { useEffect, useState } from "react";
import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import Header from "./components/Header";
import ScrollProgress from "./components/ScrollProgress";
import Footer, { BackToTop } from "./components/Footer";
import { RouteContent } from "./pages/Pages";
import { pageKeyForPath, routes } from "./routing";
import { isEnglish, tr } from "./utils/i18n";
import { isDoomsdayEdition } from "./utils/doomsday";
import { installRoutePrefetch } from "./utils/route-prefetch";
import { installDocumentVisibilityPause } from "./utils/document-visibility";

function readSavedDarkTheme() {
  try {
    const saved = window.localStorage.getItem("theme");
    if (saved === "system") window.localStorage.setItem("theme", "light");
    return saved === "dark";
  } catch {
    return false;
  }
}

export default function App() {
  const [dark, setDark] = useState(readSavedDarkTheme);
  const english = isEnglish();
  const doomsday = isDoomsdayEdition();
  const pageKey = pageKeyForPath();
  const route = routes.find((item) => item.key === pageKey);

  useEffect(() => installDocumentVisibilityPause(), []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.classList.toggle("doomsday-edition", doomsday);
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
  }, [dark, english, route, doomsday]);

  useEffect(() => installRoutePrefetch(), []);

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

  return <MotionConfig reducedMotion="user" transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}>
    <LazyMotion features={domAnimation} strict>
      <>
        <a href="#main" className="sr-only z-[60] rounded-xl bg-brand-600 px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:right-4 focus:top-4">{tr("پرش به محتوای اصلی", "Skip to main content")}</a>
        <ScrollProgress />
        <Header dark={dark} onToggleAppearance={toggleThemeAppearance} />
        <main id="main" tabIndex={-1}><RouteContent pageKey={pageKey} /></main>
        <Footer />
        <BackToTop />
      </>
    </LazyMotion>
  </MotionConfig>;
}
