/* From Uiverse.io by ashif_6672 - https://uiverse.io/ashif_6672/wise-ape-51
 * MIT License, Copyright (c) mobinkakei (Mobeen), ashif_6672 (Ashif)
 */
import { useState } from "react";
import { WINDOWS_APP_VERSION } from "../data";
import { isEnglish, tr } from "../utils/i18n";
import "./PhoneMockup.css";

export default function PhoneMockup() {
  const [heavySample, setHeavySample] = useState(false);
  const english = isEnglish();
  const mass = heavySample ? 180 : 120;
  const volume = 150;
  const density = mass / volume;
  const floats = density < 1;

  return (
    <div className="philosophy-phone-stage">
      <span className="phone-halo" aria-hidden="true" />
      <div
        role="button"
        tabIndex={0}
        className={`ata-phone-card group select-none border-[3px] border-brand-600 rounded-[32px] bg-brand-600 shadow-xl ring-1 ring-brand-400/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-300 ${heavySample ? "is-heavy" : ""}`}
        aria-label={heavySample
          ? tr("نمونهٔ ۱۸۰ گرم در ۱۵۰ سانتی‌متر مکعب با چگالی ۱٫۲، فرورونده است؛ برای بازگشت لمس کن.", "The 180 g sample in 150 cm³ has density 1.2 and sinks. Activate to make it float.")
          : tr("نمونهٔ ۱۲۰ گرم در ۱۵۰ سانتی‌متر مکعب با چگالی ۰٫۸، شناور است؛ برای مقایسه لمس کن.", "The 120 g sample in 150 cm³ has density 0.8 and floats. Activate to compare.")}
        aria-pressed={heavySample}
        onClick={() => setHeavySample((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            setHeavySample((value) => !value);
          }
        }}
      >
        <span className="ata-phone-camera" aria-hidden="true" />
        <div
          className="ata-phone-screen philosophy-phone-screen"
          data-heavy={heavySample}
          dir={english ? "ltr" : "rtl"}
          aria-hidden="true"
        >
          <div className="phone-status-row">
            <span>{tr("فیزیک ۱ · تجربی", "Physics 1 · Science")}</span>
            <span dir="ltr">v{WINDOWS_APP_VERSION}</span>
          </div>
          <h2>{tr("مدل چگالی", "Density model")}</h2>
          <div className="phone-water-model" aria-hidden="true">
            <div className="phone-waterline" />
            <svg className="phone-wave" viewBox="0 0 120 10" preserveAspectRatio="none">
              <path d="M0 5 Q 10 0 20 5 T 40 5 T 60 5 T 80 5 T 100 5 T 120 5" />
            </svg>
            <div className="phone-sample" dir="ltr">{density.toFixed(1)}</div>
          </div>
          <div className="phone-reading-grid">
            <div>
              <small>{tr("چگالی", "Density")}</small>
              <strong dir="ltr">{density.toFixed(1)} g/cm³</strong>
            </div>
            <div>
              <small>{tr("در آب", "In water")}</small>
              <strong>{floats ? tr("شناور", "Floating") : tr("فرورونده", "Sinking")}</strong>
            </div>
          </div>
          <div className="phone-bottom-nav" dir="ltr">
            <b>ρ = m / V</b>
            <span>{mass} g / {volume} cm³</span>
          </div>
        </div>
      </div>
      <span className="phone-preview-hint" aria-hidden="true">
        {tr("برای تغییر نمونه لمس کن", "Tap to change sample")}
      </span>
    </div>
  );
}
