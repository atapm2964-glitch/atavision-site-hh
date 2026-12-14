/* From Uiverse.io by Praashoo7 */
import { tr } from "../utils/i18n";
import "./ErrorTelevision.css";

export type SiteErrorKind = "not-found" | "application";

export default function ErrorTelevision({ kind }: { kind: SiteErrorKind }) {
  const notFound = kind === "not-found";
  const digits = notFound ? ["4", "0", "4"] : ["5", "0", "0"];

  return (
    <div
      className="error-tv-art"
      role="img"
      aria-label={notFound
        ? tr("خطای ۴۰۴؛ صفحه پیدا نشد", "404 error; page not found")
        : tr("خطای برنامه؛ صفحه با مشکل روبه‌رو شد", "Application error; the page could not be displayed")}
      dir="ltr"
    >
      <div className="error-tv-set" aria-hidden="true">
        <div className="error-tv-antenna"><span /><span /><i /></div>
        <div className="error-tv-body">
          <svg className="error-tv-curve" viewBox="0 0 190 190" focusable="false">
            <path d="M70 70C40 101 26 143 31 186l-30 4C-5 138 12 86 49 49 86 12 138-5 190 2l-4 30C143 26 101 40 70 70Z" />
          </svg>
          <div className="error-tv-screen-frame">
            <div className="error-tv-screen">
              <span className="error-tv-screen-title">{notFound ? "NOT FOUND" : "SITE ERROR"}</span>
              <span className="error-tv-screen-message">{notFound ? tr("مسیر پیدا نشد", "No signal on this path") : tr("یک خطا رخ داد", "Something went wrong")}</span>
              <span className="error-tv-scanlines" />
            </div>
          </div>
          <div className="error-tv-controls">
            <span className="error-tv-knob"><i /></span>
            <span className="error-tv-led" />
            <div className="error-tv-speaker">{Array.from({ length: 12 }, (_, index) => <i key={index} />)}</div>
          </div>
        </div>
        <div className="error-tv-stand"><i /><i /><span /></div>
      </div>
      <div className="error-tv-code" aria-hidden="true">
        {digits.map((digit, index) => <span key={`${digit}-${index}`}>{digit}</span>)}
      </div>
    </div>
  );
}
