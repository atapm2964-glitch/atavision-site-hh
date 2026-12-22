import { useEffect, useState } from "react";
import { ArrowDown, ArrowLeft, Orbit } from "lucide-react";
import wideArtwork from "../assets/doomsday-wide.webp";
import portraitArtwork from "../assets/doomsday-portrait.webp";
import { gradePath, pathFor } from "../routing";
import { isEnglish, tr } from "../utils/i18n";

const target2027 = new Date(2027, 0, 1, 0, 0, 0, 0).getTime();
const second = 1_000;
const minute = 60 * second;
const hour = 60 * minute;
const day = 24 * hour;

function getCountdownParts(milliseconds: number) {
  const remaining = Math.max(0, milliseconds);
  return {
    days: Math.floor(remaining / day),
    hours: Math.floor((remaining % day) / hour),
    minutes: Math.floor((remaining % hour) / minute),
    seconds: Math.floor((remaining % minute) / second),
  };
}

function useNewYearCountdown() {
  const [remaining, setRemaining] = useState(() => Math.max(0, target2027 - Date.now()));

  useEffect(() => {
    let interval: number | undefined;
    const update = () => {
      const next = Math.max(0, target2027 - Date.now());
      setRemaining(next);
      if (next === 0 && interval !== undefined) window.clearInterval(interval);
    };
    interval = window.setInterval(update, second);
    update();
    return () => {
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, []);

  return getCountdownParts(remaining);
}

export default function DoomsdaySplash() {
  const english = isEnglish();
  const countdown = useNewYearCountdown();
  const number = new Intl.NumberFormat(english ? "en" : "fa-IR", { minimumIntegerDigits: 2, useGrouping: false });
  const units = [
    [countdown.days, tr("روز", "DAYS")],
    [countdown.hours, tr("ساعت", "HRS")],
    [countdown.minutes, tr("دقیقه", "MIN")],
    [countdown.seconds, tr("ثانیه", "SEC")],
  ] as const;
  const quickLinks = [
    [gradePath(10), tr("فیزیک دهم", "Grade 10 physics")],
    [pathFor("laboratory"), tr("آزمایشگاه", "Interactive lab")],
    [pathFor("formulas"), tr("کتابخانهٔ فرمول‌ها", "Formula library")],
    [pathFor("resources"), tr("منابع", "Resources")],
    [pathFor("about"), tr("دربارهٔ عطاویژن", "About AtaVision")],
  ];

  return <section id="top" className="doomsday-splash" aria-labelledby="doomsday-title" dir={english ? "ltr" : "rtl"}>
    <img className="doomsday-splash-art" src={wideArtwork} alt="" fetchPriority="high" decoding="async" />
    <div className="doomsday-splash-veil" aria-hidden="true" />
    <div className="doomsday-splash-grid" aria-hidden="true" />
    <div className="doomsday-splash-content">
      <p className="doomsday-kicker"><Orbit aria-hidden="true" />{tr("عطاویژن · روایت ویژهٔ اکران", "ATAVISION · SPECIAL SCREENING EDITION")}</p>
      <h1 id="doomsday-title"><span>DOOMSDAY</span><small>{tr("نسخهٔ رویداد", "EVENT EDITION")}</small></h1>
      <p className="doomsday-tagline">{tr("پایان، آغازِ کشفی تازه است.", "Every ending opens a new discovery.")}</p>
      <p className="doomsday-description">{tr("فیزیک، میراث و یادگیری در روایتی سینمایی؛ با تمام مسیرها و ابزارهای آموزشی عطاویژن در دسترس.", "Physics, heritage, and learning in a cinematic chapter—with every AtaVision learning path and tool still within reach.")}</p>
      <div className="doomsday-countdown" aria-labelledby="doomsday-countdown-title">
        <figure className="doomsday-countdown-art">
          <img src={portraitArtwork} alt={tr("تصویر دکتر دوم با زره و شنل در میان مه سبز", "Doctor Doom in armor and a dark cloak against green mist")} loading="lazy" decoding="async" />
          <figcaption>{tr("نسخهٔ ویژهٔ ۲۰۲۷", "2027 SPECIAL EDITION")}</figcaption>
        </figure>
        <div className="doomsday-countdown-copy">
          <p id="doomsday-countdown-title" className="doomsday-countdown-label">{tr("شمارش معکوس تا آغاز ۲۰۲۷", "COUNTDOWN TO 2027")}</p>
          <div className="doomsday-countdown-clock" role="timer" aria-label={tr("زمان باقی‌مانده تا آغاز سال ۲۰۲۷", "Time remaining until 2027 begins")}>
            {units.map(([value, label]) => <span className="doomsday-countdown-unit" key={label}>
              <strong>{number.format(value)}</strong><small>{label}</small>
            </span>)}
          </div>
        </div>
      </div>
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
