import { ArrowDown, ArrowLeft, Orbit } from "lucide-react";
import artwork from "../assets/doomsday-hero.webp";
import { isEnglish, tr } from "../utils/i18n";

export default function DoomsdaySplash() {
  const english = isEnglish();
  return <section className="doomsday-splash" aria-labelledby="doomsday-title" dir={english ? "ltr" : "rtl"}>
    <img className="doomsday-splash-art" src={artwork} alt="" fetchPriority="high" decoding="async" />
    <div className="doomsday-splash-veil" aria-hidden="true" />
    <div className="doomsday-splash-grid" aria-hidden="true" />
    <div className="doomsday-splash-content">
      <p className="doomsday-kicker"><Orbit aria-hidden="true" />{tr("عطاویژن · نسخهٔ رویداد", "ATAVISION · LIMITED EVENT EDITION")}</p>
      <h1 id="doomsday-title"><span>DOOMSDAY</span><small>EDITION</small></h1>
      <p className="doomsday-tagline" dir="ltr">THE END IS ONLY THE BEGINNING.</p>
      <p className="doomsday-description">{tr("روایتی سینمایی از فیزیک، با حفظ همهٔ مسیرها و ابزارهای آموزشی عطاویژن.", "A cinematic physics experience, with every AtaVision learning path and tool intact.")}</p>
      <div className="doomsday-splash-actions">
        <a className="doomsday-action-primary" href="#start">{tr("ورود به تجربهٔ آموزشی", "Enter the learning experience")}<ArrowDown aria-hidden="true" /></a>
        <a className="doomsday-action-secondary" href="#download">{tr("دریافت برنامه", "Get the apps")}<ArrowLeft aria-hidden="true" /></a>
      </div>
      <p className="doomsday-event-note">{tr("نسخهٔ رویدادی موقت · قابلیت‌های اصلی دست‌نخورده", "TEMPORARY EVENT SKIN · CORE FEATURES PRESERVED")}</p>
    </div>
    <span className="doomsday-splash-coordinate" aria-hidden="true" dir="ltr">AV // 07—168H</span>
  </section>;
}
