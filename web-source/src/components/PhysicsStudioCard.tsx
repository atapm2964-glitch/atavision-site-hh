import { ArrowLeft, BookOpen, FlaskConical, Sigma } from "lucide-react";
import { HeritageMark } from "./Heritage";
import { pathFor } from "../routing";
import { tr } from "../utils/i18n";
import "./PhysicsStudioCard.css";

const destinations = [
  { href: pathFor("laboratory"), icon: FlaskConical, labelFa: "آزمایشگاه", labelEn: "Laboratory" },
  { href: pathFor("formulas"), icon: Sigma, labelFa: "فرمول‌ها", labelEn: "Formulas" },
  { href: pathFor("physics"), icon: BookOpen, labelFa: "نقشهٔ فصل‌ها", labelEn: "Chapter maps" },
];

export default function PhysicsStudioCard() {
  return (
    <section className="physics-studio-stage" aria-labelledby="physics-studio-title">
      <div className="physics-studio-card">
        <div className="physics-studio-card__halo" aria-hidden="true" />
        <div className="physics-studio-card__glass" aria-hidden="true" />

        <div className="physics-studio-card__main">
          <div className="physics-studio-card__identity">
            <span className="physics-studio-card__orbit physics-studio-card__orbit--one" />
            <span className="physics-studio-card__orbit physics-studio-card__orbit--two" />
            <span className="physics-studio-card__orbit physics-studio-card__orbit--three" />
            <span className="physics-studio-card__orbit physics-studio-card__orbit--four" />
            <span className="physics-studio-card__seal"><HeritageMark /></span>
          </div>
          <div className="physics-studio-card__copy">
            <p className="physics-studio-card__eyebrow">{tr("عطاویژن · کارگاه فیزیک", "ATAVISION · PHYSICS STUDIO")}</p>
            <h2 id="physics-studio-title">{tr("فیزیک را تجربه کن", "Explore physics by doing")}</h2>
            <p className="physics-studio-card__description">
              {tr("کمیت‌ها را در مدل‌های تعاملی تغییر بده، فرمول‌ها را مرور کن و از نقشهٔ فصل‌ها مسیر مناسب را پیدا کن.", "Adjust quantities in interactive models, review equations, and find a study route in the chapter maps.")}
            </p>
            <span className="physics-studio-card__formula" dir="ltr">ΣF = m · a <i aria-hidden="true" /> ρ = m / V</span>
          </div>
        </div>

        <div className="physics-studio-card__bottom">
          <nav className="physics-studio-card__shortcuts" aria-label={tr("میان‌برهای آموزشی", "Learning shortcuts")}>
            {destinations.map(({ href, icon: Icon, labelFa, labelEn }) => (
              <a key={href} href={href} aria-label={tr(labelFa, labelEn)} title={tr(labelFa, labelEn)}>
                <Icon aria-hidden="true" className="h-5 w-5" />
              </a>
            ))}
          </nav>
          <a className="physics-studio-card__explore" href={pathFor("laboratory")}>
            {tr("ورود به آزمایشگاه", "Explore the laboratory")}
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
