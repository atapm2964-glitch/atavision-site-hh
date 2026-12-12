import { cn } from "../utils/cn";

/** Original brand geometry informed by Achaemenid rosettes, not a copy of an archaeological object. */
export function HeritageMark({ className, animated = false }: { className?: string; animated?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("heritage-mark", animated && "heritage-mark--animated", className)}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle className="heritage-mark-ring" cx="32" cy="32" r="28" pathLength="1" />
      {Array.from({ length: 8 }, (_, index) => (
        <path
          key={index}
          className="heritage-mark-petal"
          transform={`rotate(${index * 45} 32 32)`}
          d="M32 8.5C35.5 13.2 38.2 18.4 38.2 22.1C38.2 25.5 35.5 28.2 32 30.4C28.5 28.2 25.8 25.5 25.8 22.1C25.8 18.4 28.5 13.2 32 8.5Z"
          pathLength="1"
        />
      ))}
      <circle className="heritage-mark-core" cx="32" cy="32" r="5.1" />
      <path className="heritage-mark-axis" d="M32 26.9V20M32 44v-6.9M26.9 32H20M44 32h-6.9" pathLength="1" />
      <circle className="heritage-mark-center" cx="32" cy="32" r="1.55" />
    </svg>
  );
}

/** A deliberately abstract colonnade silhouette; it is not a reconstruction of a specific building. */
export function HeritageColonnade() {
  return (
    <svg
      aria-hidden="true"
      className="heritage-colonnade"
      viewBox="0 0 600 170"
      preserveAspectRatio="xMidYMax meet"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g className="heritage-architecture-lines" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M68 144H532M84 151H516M111 137H489M116 47H484M100 38H500M126 29H474" pathLength="1" />
        <path d="M138 137V58M207 137V58M276 137V58M345 137V58M414 137V58M483 137V58" pathLength="1" />
        <path d="M128 57H148M197 57H217M266 57H286M335 57H355M404 57H424M473 57H493" pathLength="1" />
        <path d="M132 51C132 43 144 43 144 51M201 51C201 43 213 43 213 51M270 51C270 43 282 43 282 51M339 51C339 43 351 43 351 51M408 51C408 43 420 43 420 51M477 51C477 43 489 43 489 51" pathLength="1" />
        <path d="M121 137H155M190 137H224M259 137H293M328 137H362M397 137H431M466 137H500" pathLength="1" />
        <path d="M108 47L116 38M492 47L484 38" pathLength="1" />
      </g>
    </svg>
  );
}

/** A six-tier plinth and gabled chamber, abstracted from the Pasargadae monument associated with Cyrus. */
export function PasargadaeGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={cn("heritage-pasargadae", className)}
      viewBox="0 0 84 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
        <path d="M27 30 42 14 57 30M31 30V39H53V30" />
        <path d="M24 39H60V41.7H24ZM22 41.7H62V44.4H22ZM20 44.4H64V47.1H20ZM18 47.1H66V49.8H18ZM16 49.8H68V52.5H16ZM14 52.5H70V55.2H14Z" />
      </g>
    </svg>
  );
}

export function HeritageRule({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("heritage-rule", className)}>
      <span />
      <HeritageMark />
      <span />
    </div>
  );
}
