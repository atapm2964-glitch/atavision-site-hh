import { ArrowLeft } from "lucide-react";
import { tr } from "../utils/i18n";
import "./PhysicsWindowCard.css";

type PhysicsWindowCardProps = {
  href: string;
  titleFa: string;
  titleEn: string;
  descriptionFa: string;
  descriptionEn: string;
  actionFa: string;
  actionEn: string;
};

export default function PhysicsWindowCard({
  href,
  titleFa,
  titleEn,
  descriptionFa,
  descriptionEn,
  actionFa,
  actionEn,
}: PhysicsWindowCardProps) {
  return (
    <a className="physics-window-card" href={href}>
      <span className="physics-window-card__lights" aria-hidden="true">
        <span className="physics-window-card__light physics-window-card__light--red" />
        <span className="physics-window-card__light physics-window-card__light--yellow" />
        <span className="physics-window-card__light physics-window-card__light--green" />
      </span>
      <h3 className="physics-window-card__title">{tr(titleFa, titleEn)}</h3>
      <p className="physics-window-card__description">{tr(descriptionFa, descriptionEn)}</p>
      <span className="physics-window-card__action">
        {tr(actionFa, actionEn)}
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
      </span>
    </a>
  );
}
