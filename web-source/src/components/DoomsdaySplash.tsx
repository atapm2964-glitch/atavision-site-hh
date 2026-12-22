import { ArrowDown, ArrowLeft, Orbit } from "lucide-react";
import artwork from "../assets/doomsday-hero.webp";
import { gradePath, pathFor } from "../routing";
import { isEnglish, tr } from "../utils/i18n";

export default function DoomsdaySplash() {
  const english = isEnglish();
  const quickLinks = [
    [gradePath(10), tr("فیزیک دهم", "Grade 10 physics")],
    [pathFor("laboratory"), tr("آزمایشگاه", "Interactive lab")],
    [pathFor("formulas"), tr("کتابخانهٔ فرمول‌ها", "Formula library")],
    [pathFor("resources"), tr("منابع", "Resources")],
    [pathFor("about"), tr("دربارهٔ عطاویژن", "About AtaVision")],
  ];

  return <section id="top" className="doomsday-splash" aria-labelledby="doomsday-title" dir={english ? "ltr" : "rtl"}>
    <img className="doomsday-splash-art" src={artwork} alt="" fetchPriority="high" decoding="async" />
    <div className="doomsday-splash-veil" aria-hidden="true" />
    <div className="doomsday-splash-grid" aria-hidden="true" />
    <div className="doomsday-splash-content">
      <p className="doomsday-kicker"><Orbit aria-hidden="true" />{tr("عطاویژن · روایت ویژهٔ اکران", "ATAVISION · SPECIAL SCREENING EDITION")}</p>
      <h1 id="doomsday-title"><span>DOOMSDAY</span><small>{tr("نسخهٔ رویداد", "EVENT EDITION")}</small></h1>
      <p className="doomsday-tagline">{tr("پایان، آغازِ کشفی تازه است.", "Every ending opens a new discovery.")}</p>
      <p className="doomsday-description">{tr("فیزیک، میراث و یادگیری در روایتی سینمایی؛ با تمام مسیرها و ابزارهای آموزشی عطاویژن در دسترس.", "Physics, heritage, and learning in a cinematic chapter—with every AtaVision learning path and tool still within reach.")}</p>
      <div className="doomsday-splash-actions">
        <a className="doomsday-action-primary" href="#start">{tr("ورود به مسیر یادگیری", "Explore the learning paths")}<ArrowDown aria-hidden="true" /></a>
        <a className="doomsday-action-secondary" href="#download">{tr("گزینه‌های دریافت", "Download options")}<ArrowLeft aria-hidden="true" className={english ? "rotate-180" : undefined} /></a>
      </div>
      <nav className="doomsday-quick-links" aria-label={tr("دسترسی سریع به بخش‌های عطاویژن", "Quick links to AtaVision sections")}>
        {quickLinks.map(([href, label]) => <a key={`${href}-${label}`} href={href}>{label}</a>)}
      </nav>
      <p className="doomsday-event-note">{tr("نسخهٔ رویدادی · همهٔ مسیرهای یادگیری در دسترس", "EVENT EDITION · ALL LEARNING PATHS PRESERVED")}</p>
    </div>
    <span className="doomsday-splash-coordinate" aria-hidden="true" dir="ltr">AV // PHYSICS × CINEMA</span>
  </section>;
}
