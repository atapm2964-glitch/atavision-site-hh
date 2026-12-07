import { motion } from "motion/react";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Counter } from "./ui";
import { faDigits, formulas, VERSION } from "../data";
import { isEnglish, tr } from "../utils/i18n";

function EinsteinPortrait() {
  return (
    <div
      className="philosophy-art"
      role="img"
      aria-label={tr("تصویرسازی نقطه‌ای آلبرت اینشتین در قاب زرشکی", "A halftone-style portrait of Albert Einstein in a burgundy frame")}
    >
      <span className="philosophy-art-glow" aria-hidden="true" />
      <span className="philosophy-orbit" aria-hidden="true" />
      <span className="philosophy-orbit philosophy-orbit-two" aria-hidden="true" />
      <span className="philosophy-equation equation-one" aria-hidden="true">E = mc²</span>
      <span className="philosophy-equation equation-two" aria-hidden="true">v = λf</span>
      <span className="philosophy-equation equation-three" aria-hidden="true">F = ma</span>
      <svg className="philosophy-portrait" viewBox="0 0 440 520" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="einstein-coat" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ead8bd"/><stop offset=".55" stopColor="#c7a98c"/><stop offset="1" stopColor="#876451"/></linearGradient>
          <linearGradient id="einstein-face" x1=".15" y1="0" x2=".85" y2="1"><stop stopColor="#f4dfc1"/><stop offset=".62" stopColor="#dfbd9b"/><stop offset="1" stopColor="#b98e71"/></linearGradient>
          <linearGradient id="einstein-hair" x1=".2" y1="0" x2=".85" y2="1"><stop stopColor="#fff0d1"/><stop offset=".62" stopColor="#dfc7a7"/><stop offset="1" stopColor="#aa8b70"/></linearGradient>
          <pattern id="einstein-dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.15" fill="#542022" opacity=".72"/></pattern>
          <mask id="einstein-mask">
            <rect width="440" height="520" fill="black"/>
            <path d="M55 520c9-88 36-137 96-160l69-26 69 26c60 23 87 72 96 160Z" fill="white"/>
            <path d="M129 170c-31-17-26-44-4-57-18-22-8-46 18-52-3-27 23-44 46-31 12-30 43-34 60-13 23-23 54-14 60 13 27-10 50 8 42 34 28 5 39 34 19 54 20 18 15 42-4 57l-12 31-17-39c-8-16-17-27-31-36-20 13-44 16-67 9-23 15-49 20-74 10l-21 52Z" fill="white"/>
            <path d="M143 139c8-63 49-94 106-91 57 4 89 45 81 113l-12 103c-8 64-45 102-100 102s-94-38-102-102Z" fill="white"/>
          </mask>
        </defs>
        <g>
          <path d="M55 520c9-88 36-137 96-160l69-26 69 26c60 23 87 72 96 160Z" fill="url(#einstein-coat)" stroke="#f3dfc2" strokeOpacity=".5" strokeWidth="2"/>
          <path d="m151 375 69 72 69-72-29-28h-80Z" fill="#f4e5cf"/>
          <path d="m182 365 38 55 38-55-17-20h-42Z" fill="#4d2924"/>
          <path d="m220 420-18 100h36Z" fill="#6f4938"/>
          <path d="M139 198c-23-13-37 7-28 36 7 20 20 30 36 26m146-62c23-13 37 7 28 36-7 20-20 30-36 26" fill="url(#einstein-face)" stroke="#b98e71" strokeWidth="3"/>
          <path d="M143 139c8-63 49-94 106-91 57 4 89 45 81 113l-12 103c-8 64-45 102-100 102s-94-38-102-102Z" fill="url(#einstein-face)" stroke="#f3dfc2" strokeWidth="2"/>
          <path d="M129 170c-31-17-26-44-4-57-18-22-8-46 18-52-3-27 23-44 46-31 12-30 43-34 60-13 23-23 54-14 60 13 27-10 50 8 42 34 28 5 39 34 19 54 20 18 15 42-4 57l-12 31-17-39c-8-16-17-27-31-36-20 13-44 16-67 9-23 15-49 20-74 10l-21 52Z" fill="url(#einstein-hair)" stroke="#f3dfc2" strokeWidth="3" strokeLinejoin="round"/>
          <path d="M151 114c-21-17-13-38 8-46m29 24c-15-24 1-42 22-46m37 34c17-24 42-18 48 3m-7 26c25-13 43 5 36 26m-162-6c-16-14-32-7-35 8" fill="none" stroke="#fff0d8" strokeOpacity=".8" strokeWidth="8" strokeLinecap="round"/>
          <path d="M158 196c17-12 34-12 50-2m24 0c17-12 35-11 51 1" fill="none" stroke="#8f6d57" strokeWidth="9" strokeLinecap="round"/>
          <path d="M163 219c12-8 24-8 36 0m40 0c12-8 24-8 36 0" fill="none" stroke="#513a30" strokeWidth="4" strokeLinecap="round"/>
          <path d="M151 207c0-20 14-31 33-31s33 11 33 31v16c0 18-14 30-33 30s-33-12-33-30Zm70 0c0-20 14-31 33-31s33 11 33 31v16c0 18-14 30-33 30s-33-12-33-30Z" fill="none" stroke="#a88a6f" strokeWidth="5"/>
          <path d="M217 208h10" stroke="#a88a6f" strokeWidth="5"/>
          <path d="M216 222c-2 21-8 45-13 61-4 12 5 18 20 17" fill="none" stroke="#b18468" strokeWidth="5" strokeLinecap="round"/>
          <path d="M202 304c10 6 21 6 31 0" fill="none" stroke="#9b705c" strokeWidth="3" strokeLinecap="round"/>
          <path d="M216 314c-19-20-45-23-69-12-16 8-24 21-17 33 8 13 30 10 50 4 16-5 27-9 40-5 13-4 24 0 40 5 20 6 42 9 50-4 7-12-1-25-17-33-24-11-50-8-69 12-2 1-4 1-8 0Z" fill="#f0dfc3" stroke="#e2c9a8" strokeWidth="3"/>
          <path d="M145 320c20-5 42 2 60 13m90-13c-20-5-42 2-60 13" fill="none" stroke="#fff0d8" strokeOpacity=".78" strokeWidth="5" strokeLinecap="round"/>
          <path d="M171 359c13 14 29 21 49 21s36-7 49-21" fill="none" stroke="#b18468" strokeWidth="3" strokeLinecap="round"/>
          <path d="M98 493c16-51 34-78 59-94" fill="none" stroke="#fff1dc" strokeOpacity=".25" strokeWidth="3" strokeLinecap="round"/>
        </g>
        <rect width="440" height="520" fill="url(#einstein-dots)" mask="url(#einstein-mask)" opacity=".72"/>
      </svg>
    </div>
  );
}

function FormulaMarquee() {
  const items = [...formulas, ...formulas];
  return (
    <div className="formula-strip" dir="ltr" aria-label={tr("فرمول‌های فیزیک", "Physics formulas")}>
      <div className="marquee">
        {items.map((formula, index) => (
          <div key={`${formula}-${index}`} className="formula-item">
            <span>{formula}</span><i aria-hidden="true" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Hero() {
  const links = [
    ["#chapters", tr("فصل‌ها", "Chapters")],
    ["#books", tr("کد کتاب‌ها", "Textbook codes")],
    ["#download", tr("اطلاعات دریافت", "Download details")],
    ["#faq", tr("راهنما", "Help")],
  ];

  return (
    <>
      <section id="top" className="philosophy-hero-section">
        <div className="mx-auto max-w-6xl px-5">
          <motion.div
            className="philosophy-hero-frame"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <EinsteinPortrait />
            <div className="philosophy-hero-copy">
              <div className="philosophy-eyebrow">
                <span className="philosophy-eyebrow-dot"><Sparkles aria-hidden="true" /></span>
                <span>{tr("فیزیک پایه‌های دهم تا دوازدهم", "Physics for grades 10–12")}</span>
              </div>
              <h1 className="philosophy-title" id="hero-title">
                {tr("عطاویژن", "AtaVision")} <span>{tr("فیزیک", "Physics")}</span>
              </h1>
              <p className="philosophy-description">
                {tr(
                  "برنامه‌ای تعاملی برای آموزش و مرور فیزیک پایه‌های دهم تا دوازدهم، برای رشته‌های علوم تجربی و ریاضی‌فیزیک؛ نه دورهٔ فروشی است و نه آموزشگاه.",
                  "An interactive learning companion for grades 10–12 physics, with models and practice for both science and mathematics tracks. No account or subscription required."
                )}
              </p>
              <div className="philosophy-actions">
                <a href="#download" className="philosophy-primary-action">
                  {tr("دریافت نسخهٔ ", "Get version ")}{faDigits(VERSION)}
                  <ArrowLeft aria-hidden="true" className={isEnglish() ? "rotate-180" : ""} />
                </a>
                <a href="#lab" className="philosophy-secondary-action">
                  {tr("آزمایشگاه تعاملی", "Interactive lab")}
                </a>
              </div>
              <nav className="philosophy-quick-links" aria-label={tr("پیوندهای سریع", "Quick links")}>
                {links.map(([href, label]) => <a href={href} key={href}>{label}</a>)}
              </nav>
              <dl className="philosophy-stats">
                {[
                  [26, tr("فصل آموزشی", "chapters")],
                  [88, tr("پیش‌نمایش تصویری", "image previews")],
                  [4, tr("پلتفرم", "platforms")],
                ].map(([count, label]) => (
                  <div key={label}>
                    <dt><Counter to={count as number} /></dt>
                    <dd>{label}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </motion.div>
        </div>
      </section>
      <FormulaMarquee />
    </>
  );
}
