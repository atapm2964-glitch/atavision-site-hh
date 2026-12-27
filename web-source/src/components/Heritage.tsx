import { cn } from "../utils/cn";

const heritageColumns = [138, 207, 276, 345, 414, 483] as const;
const heritageFriezeNodes = [30, 90, 150, 210, 270, 330, 390, 450] as const;

/** Original palmette rhythm for the homepage heritage frame; not a copied archaeological frieze. */
export function HeritagePalmetteFrieze({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" className={cn("heritage-palmette-frieze", className)} viewBox="0 0 480 56" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 8H474M6 48H474M12 12H468M12 44H468" />
        {heritageFriezeNodes.map((x) => (
          <g key={x}>
            <path d={`M${x} 43V27M${x} 33C${x - 8} 29 ${x - 12} 22 ${x - 10} 15C${x - 3} 18 ${x} 23 ${x} 29C${x} 23 ${x + 3} 18 ${x + 10} 15C${x + 12} 22 ${x + 8} 29 ${x} 33Z`} />
            <path d={`M${x - 2} 32C${x - 12} 28 ${x - 19} 25 ${x - 20} 19C${x - 13} 19 ${x - 8} 22 ${x - 5} 27M${x + 2} 32C${x + 12} 28 ${x + 19} 25 ${x + 20} 19C${x + 13} 19 ${x + 8} 22 ${x + 5} 27`} />
            <path d={`M${x - 10} 42H${x + 10}M${x - 13} 45H${x + 13}`} />
          </g>
        ))}
      </g>
    </svg>
  );
}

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
      <circle className="heritage-mark-ring" cx="32" cy="32" r="29" pathLength="1" />
      <circle className="heritage-mark-ring heritage-mark-ring--inner" cx="32" cy="32" r="25.2" pathLength="1" />
      <g className="heritage-mark-ticks">
        {Array.from({ length: 16 }, (_, index) => (
          <path
            key={index}
            d="M32 2.4V5.2"
            pathLength="1"
            transform={`rotate(${index * 22.5} 32 32)`}
          />
        ))}
      </g>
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
        <path d="M129 57H147M198 57H216M267 57H285M336 57H354M405 57H423M474 57H492" pathLength="1" />
        <path d="M132 51C132 43 144 43 144 51M201 51C201 43 213 43 213 51M270 51C270 43 282 43 282 51M339 51C339 43 351 43 351 51M408 51C408 43 420 43 420 51M477 51C477 43 489 43 489 51" pathLength="1" />
        <path d="M121 137H155M190 137H224M259 137H293M328 137H362M397 137H431M466 137H500M124 132H152M193 132H221M262 132H290M331 132H359M400 132H428M469 132H497" pathLength="1" />
        <path d="M108 47L116 38M492 47L484 38" pathLength="1" />
        {heritageColumns.map((x) => (
          <g key={`flute-${x}`}>
            <path d={`M${x - 7} 64V130M${x - 2.5} 62V131M${x + 2.5} 62V131M${x + 7} 64V130`} pathLength="1" />
            <path d={`M${x} 54V39M${x} 47C${x - 5} 42 ${x - 7} 38 ${x - 7} 34C${x - 2} 36 ${x} 40 ${x} 44C${x} 40 ${x + 2} 36 ${x + 7} 34C${x + 7} 38 ${x + 5} 42 ${x} 47Z`} pathLength="1" />
            <path d={`M${x - 12} 49C${x - 20} 47 ${x - 20} 39 ${x - 15} 38C${x - 10} 37 ${x - 9} 43 ${x - 13} 44M${x + 12} 49C${x + 20} 47 ${x + 20} 39 ${x + 15} 38C${x + 10} 37 ${x + 9} 43 ${x + 13} 44`} pathLength="1" />
          </g>
        ))}
        {[172.5, 241.5, 310.5, 379.5, 448.5].map((x) => (
          <g key={`rosette-${x}`} transform={`translate(${x} 38)`}>
            <circle r="4" />
            <path d="M0 -6V6M-6 0H6M-4.2 -4.2L4.2 4.2M4.2 -4.2L-4.2 4.2" />
          </g>
        ))}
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
