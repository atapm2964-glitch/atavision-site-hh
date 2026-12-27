import type { ReactNode } from "react";
import { cn } from "../utils/cn";

export type SymbolProps = { className?: string };

function Motif({ className, children, viewBox = "0 0 100 100" }: SymbolProps & { children: ReactNode; viewBox?: string }) {
  return (
    <svg aria-hidden="true" className={cn("heritage-motif", className)} viewBox={viewBox} fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{children}</g>
    </svg>
  );
}

/** Original lotus-like radial flower; a contemporary motif, not a copied object. */
export function LotusOrnament(props: SymbolProps) {
  const petal = "M50 13C55 21 59 29 59 35C59 41 55 45 50 48C45 45 41 41 41 35C41 29 45 21 50 13Z";
  return <Motif {...props}><circle cx="50" cy="50" r="38" opacity=".5" />{Array.from({ length: 8 }, (_, i) => <path key={i} d={petal} transform={`rotate(${i * 45} 50 50)`} />)}<circle cx="50" cy="50" r="4" fill="currentColor" /></Motif>;
}

/** Fan-shaped floral study, not a reconstruction of a specific capital. */
export function PalmetteOrnament(props: SymbolProps) {
  return (
    <Motif {...props}>
      <path d="M50 82V47M50 62C39 55 31 45 28 31C40 34 47 41 50 52C53 41 60 34 72 31C69 45 61 55 50 62Z" />
      <path d="M50 55C38 47 22 46 13 51C22 62 36 67 50 62M50 55C62 47 78 46 87 51C78 62 64 67 50 62" />
      <path d="M42 82H58M36 88H64M42 76H58" />
      <path d="M50 43V20M50 33C43 25 36 21 29 20M50 33C57 25 64 21 71 20" />
    </Motif>
  );
}

/** Paired volutes abstracted from documented Achaemenid capital vocabulary. */
export function VolutePair(props: SymbolProps) {
  return (
    <Motif {...props}>
      <path d="M48 52H23C10 52 10 30 24 30C34 30 35 43 27 45C21 47 18 40 22 37" />
      <path d="M52 52H77C90 52 90 30 76 30C66 30 65 43 73 45C79 47 82 40 78 37" />
      <path d="M31 56C36 69 43 75 50 78C57 75 64 69 69 56M34 56H66" />
    </Motif>
  );
}

/** Capital study with volutes and a floral crown; deliberately avoids animal protomes. */
export function CapitalStudy(props: SymbolProps) {
  return (
    <Motif {...props}>
      <path d="M23 36H77M27 42H73M33 48H67M37 50V78M63 50V78M31 80H69M26 86H74" />
      <path d="M28 38C15 37 16 20 27 20C36 20 36 31 29 32M72 38C85 37 84 20 73 20C64 20 64 31 71 32" />
      <path d="M50 37V12M50 28C43 18 39 15 34 14M50 28C57 18 61 15 66 14M39 31C33 24 30 22 26 22M61 31C67 24 70 22 74 22" />
    </Motif>
  );
}

/** Abstract monumental gate rhythm, with no guardian figures or invented reliefs. */
export function PalaceGateStudy(props: SymbolProps) {
  return (
    <Motif {...props}>
      <path d="M14 84H86M18 78H82M24 72H76M25 71V34M35 71V34M65 71V34M75 71V34" />
      <path d="M20 32H80M16 26H84M24 20H76M30 16H70" />
      <path d="M38 72V41C38 27 62 27 62 41V72M42 71V42C42 33 58 33 58 42V71" />
      <path d="M29 78H71M31 74H69M14 89H86" />
    </Motif>
  );
}

/** Stair-step band inspired by monumental approaches; not a measured site drawing. */
export function MonumentalStairStudy(props: SymbolProps) {
  return (
    <Motif {...props}>
      <path d="M12 82H88M18 76H82M24 70H76M30 64H70M36 58H64M42 52H58" />
      <path d="M18 82V76M24 76V70M30 70V64M36 64V58M42 58V52M58 52V58M64 58V64M70 64V70M76 70V76M82 76V82" />
      <path d="M13 88H87M25 46H75" opacity=".48" />
    </Motif>
  );
}

/** Six-column rhythm with abstract capitals, intended as a tiny interface icon. */
export function ColumnRhythmIcon(props: SymbolProps) {
  return (
    <Motif {...props}>
      <path d="M13 32H87M18 26H82M24 20H76M18 79H82M13 85H87" />
      {[25, 35, 45, 55, 65, 75].map((x) => <g key={x}><path d={`M${x - 2} 34V77M${x + 2} 34V77M${x - 4} 78H${x + 4}`} /><path d={`M${x - 4} 31C${x - 9} 29 ${x - 7} 23 ${x - 3} 24M${x + 4} 31C${x + 9} 29 ${x + 7} 23 ${x + 3} 24`} /></g>)}
    </Motif>
  );
}

/** Four-part garden-like axis study; contemporary design, not a historic garden plan. */
export function GardenAxisStudy(props: SymbolProps) {
  return (
    <Motif {...props}>
      <rect x="14" y="14" width="72" height="72" rx="2" />
      <path d="M50 14V86M14 50H86M43 14V86M57 14V86M14 43H86M14 57H86" />
      <rect x="43" y="43" width="14" height="14" rx="2" fill="currentColor" fillOpacity=".12" />
      <circle cx="50" cy="50" r="3" fill="currentColor" />
    </Motif>
  );
}

/** Reflecting-pool geometry as a visual metaphor, not a site-specific archaeological claim. */
export function GardenPoolStudy(props: SymbolProps) {
  return (
    <Motif {...props}>
      <path d="M15 25H85V75H15zM22 32H78V68H22z" />
      <path d="M50 25V32M50 68V75M15 50H22M78 50H85" />
      <path d="M31 43C36 38 42 38 47 43C52 48 58 48 63 43M31 56C36 51 42 51 47 56C52 61 58 61 63 56" />
      <circle cx="50" cy="50" r="3" fill="currentColor" />
    </Motif>
  );
}

/** Eightfold radial lattice designed for AtaVision; not attributed to one period. */
export function EightfoldLattice(props: SymbolProps) {
  return (
    <Motif {...props}>
      <circle cx="50" cy="50" r="35" />
      <path d="M50 15L66 34L85 50L66 66L50 85L34 66L15 50L34 34L50 15Z" />
      <path d="M34 34H66V66H34zM15 50H85M50 15V85M25 25L75 75M75 25L25 75" />
      <circle cx="50" cy="50" r="6" />
    </Motif>
  );
}

/** Geographic contour illustration; never a survey or elevation dataset. */
export function LandscapeContours(props: SymbolProps) {
  return (
    <Motif {...props}>
      <path d="M7 68C18 60 22 40 36 44C48 48 48 28 61 32C74 36 76 24 93 18" />
      <path d="M7 78C21 68 27 51 38 54C52 58 52 39 64 43C77 47 81 35 94 31" />
      <path d="M8 88C22 80 31 63 42 65C55 68 59 51 68 54C79 57 84 47 94 44" />
      <path d="M13 56C23 49 26 30 39 34M60 23C70 26 77 13 89 12" opacity=".52" />
    </Motif>
  );
}

/** Repeating rosette border, original vector trim for selected cards only. */
export function RosetteReliefBand(props: SymbolProps) {
  return (
    <Motif {...props} viewBox="0 0 240 40">
      <path d="M4 5H236M4 35H236M4 10H236M4 30H236" />
      {[20, 60, 100, 140, 180, 220].map((x) => <g key={x} transform={`translate(${x} 20)`}>
        <path d="M0 -11C3 -7 5 -4 5 0C5 4 3 7 0 9C-3 7-5 4-5 0C-5-4-3-7 0-11Z" />
        <path d="M-11 0C-7 -3-4 -5 0 -5C4 -5 7 -3 11 0C7 3 4 5 0 5C-4 5-7 3-11 0Z" />
        <circle r="2" fill="currentColor" />
      </g>)}
    </Motif>
  );
}

/** Abstract cylinder silhouette with blank bands; no pseudo-cuneiform or quotation. */
export function CyrusCylinderPanel(props: SymbolProps) {
  return (
    <Motif {...props}>
      <path d="M23 18C34 12 66 12 77 18V82C66 88 34 88 23 82V18Z" />
      <path d="M23 18C34 24 66 24 77 18M23 82C34 76 66 76 77 82M28 31C39 36 61 36 72 31M28 69C39 64 61 64 72 69" />
      <path d="M34 44H66M34 50H66M34 56H66" opacity=".5" />
      <path d="M17 22C13 39 13 61 17 78M83 22C87 39 87 61 83 78" opacity=".56" />
    </Motif>
  );
}

/** Modern science orbit around a floral node; the orbit is brand art, not an ancient symbol. */
export function PhysicsRosette(props: SymbolProps) {
  return (
    <Motif {...props}>
      <ellipse cx="50" cy="50" rx="37" ry="13" />
      <ellipse cx="50" cy="50" rx="37" ry="13" transform="rotate(60 50 50)" />
      <ellipse cx="50" cy="50" rx="37" ry="13" transform="rotate(120 50 50)" />
      <circle cx="50" cy="50" r="8" />
      <circle cx="50" cy="50" r="2.5" fill="currentColor" />
    </Motif>
  );
}

/** Column-frieze linework for architectural section headers. */
export function ColumnFrieze(props: SymbolProps) {
  return (
    <Motif {...props} viewBox="0 0 240 60">
      <path d="M5 9H235M5 15H235M5 50H235M5 56H235" />
      {[25, 65, 105, 145, 185, 225].map((x) => <g key={x}>
        <path d={`M${x - 8} 22H${x + 8}M${x - 5} 25V45M${x + 5} 25V45M${x - 9} 47H${x + 9}`} />
        <path d={`M${x - 8} 20C${x - 14} 19 ${x - 13} 12 ${x - 8} 12M${x + 8} 20C${x + 14} 19 ${x + 13} 12 ${x + 8} 12`} />
      </g>)}
    </Motif>
  );
}

/** Stair-stepped terrace illustration with no specified building attribution. */
export function TerraceStudy(props: SymbolProps) {
  return (
    <Motif {...props}>
      <path d="M9 82H91M15 74H85M21 66H79M27 58H73M33 50H67M39 42H61" />
      <path d="M15 82V74M21 74V66M27 66V58M33 58V50M39 50V42M61 42V50M67 50V58M73 58V66M79 66V74M85 74V82" />
      <path d="M18 34H82M24 28H76M34 22H66" />
    </Motif>
  );
}

/** Compact stone-panel frame, with intentionally blank central field. */
export function EngravedFrame(props: SymbolProps) {
  return (
    <Motif {...props}>
      <rect x="12" y="12" width="76" height="76" rx="3" />
      <rect x="19" y="19" width="62" height="62" rx="1" opacity=".55" />
      <path d="M12 30H20M12 70H20M80 30H88M80 70H88M30 12V20M70 12V20M30 80V88M70 80V88" />
      <path d="M24 24L30 30M76 24L70 30M24 76L30 70M76 76L70 70" />
    </Motif>
  );
}

/** Five additional border treatments complete a small eight-style divider/frame vocabulary. */
export function PalmetteBorder(props: SymbolProps) {
  return (
    <Motif {...props} viewBox="0 0 240 44">
      <path d="M4 5H236M4 39H236" />
      {[20, 60, 100, 140, 180, 220].map((x) => <g key={x}>
        <path d={`M${x} 36V20M${x} 27C${x - 8} 23 ${x - 10} 17 ${x - 9} 10C${x - 2} 12 ${x} 17 ${x} 23M${x} 27C${x + 8} 23 ${x + 10} 17 ${x + 9} 10C${x + 2} 12 ${x} 17 ${x} 23`} />
      </g>)}
    </Motif>
  );
}

export function SteppedBorder(props: SymbolProps) {
  return (
    <Motif {...props} viewBox="0 0 240 44">
      <path d="M4 6H236M4 38H236" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 12 + i * 40;
        return <path key={i} d={`M${x} 34V26H${x + 8}V18H${x + 16}V26H${x + 24}V34H${x + 32}`} />;
      })}
    </Motif>
  );
}

export function GardenChannelBorder(props: SymbolProps) {
  return (
    <Motif {...props} viewBox="0 0 240 44">
      <path d="M4 5H236M4 39H236M4 22H236" />
      {[24, 64, 104, 144, 184, 224].map((x) => <g key={x}>
        <path d={`M${x} 6V38M${x - 7} 15H${x + 7}V29H${x - 7}z`} />
        <circle cx={x} cy="22" r="2.5" fill="currentColor" />
      </g>)}
    </Motif>
  );
}

export function EightfoldBorder(props: SymbolProps) {
  return (
    <Motif {...props} viewBox="0 0 240 44">
      <path d="M4 5H236M4 39H236" />
      {[24, 64, 104, 144, 184, 224].map((x) => <g key={x}>
        <path d={`M${x} 7L${x + 12} 22L${x} 37L${x - 12} 22Z M${x - 7} 22H${x + 7}M${x} 14V30`} />
        <circle cx={x} cy="22" r="2" fill="currentColor" />
      </g>)}
    </Motif>
  );
}

export function VoluteBorder(props: SymbolProps) {
  return (
    <Motif {...props} viewBox="0 0 240 44">
      <path d="M4 6H236M4 38H236" />
      {[20, 60, 100, 140, 180, 220].map((x) => <g key={x}>
        <path d={`M${x - 12} 22C${x - 12} 8 ${x + 12} 8 ${x + 12} 22C${x + 12} 36 ${x - 7} 36 ${x - 7} 25C${x - 7} 17 ${x + 4} 17 ${x + 4} 23`} />
        <path d={`M${x - 16} 22H${x - 12}M${x + 12} 22H${x + 16}`} />
      </g>)}
    </Motif>
  );
}

/** Fine bead rhythm, intended as a subtle divider rather than a full-card texture. */
export function BeadBorder(props: SymbolProps) {
  return (
    <Motif {...props} viewBox="0 0 240 32">
      <path d="M4 5H236M4 27H236" />
      {[12, 24, 36, 48, 60, 72, 84, 96, 108, 120, 132, 144, 156, 168, 180, 192, 204, 216, 228].map((x) => <circle key={x} cx={x} cy="16" r="3" />)}
    </Motif>
  );
}

/** Alternating angle linework, an original digital border with no period attribution. */
export function MeanderBorder(props: SymbolProps) {
  return (
    <Motif {...props} viewBox="0 0 240 40">
      <path d="M4 5H236M4 35H236" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 8 + i * 40;
        return <path key={i} d={`M${x} 28V12H${x + 8}V20H${x + 16}V12H${x + 24}V28H${x + 32}`} />;
      })}
    </Motif>
  );
}

/** Distinct-purpose scientific pictograms. Their geometry is a contemporary UI system. */
export function MechanicsIcon(props: SymbolProps) {
  return <Motif {...props}><path d="M14 72H86M22 68V76M78 68V76M36 44H64V70H36z" /><path d="M17 56H31M17 56L23 50M17 56L23 62M83 56H69M83 56L77 50M83 56L77 62" /><path d="M42 52H58M42 60H58" /></Motif>;
}
export function MotionIcon(props: SymbolProps) {
  return <Motif {...props}><path d="M14 73C28 38 49 27 82 24" /><path d="M70 18L83 24L75 36" /><circle cx="26" cy="61" r="5" /><circle cx="49" cy="40" r="5" /><circle cx="74" cy="27" r="5" /><path d="M19 82H81" opacity=".55" /></Motif>;
}
export function ForceIcon(props: SymbolProps) {
  return <Motif {...props}><rect x="35" y="35" width="30" height="30" rx="4" /><path d="M8 50H33M8 50L17 41M8 50L17 59M92 50H67M92 50L83 41M92 50L83 59" /><circle cx="50" cy="50" r="3" fill="currentColor" /></Motif>;
}
export function EnergyIcon(props: SymbolProps) {
  return <Motif {...props}><path d="M54 12L30 53H47L41 88L70 43H53L54 12Z" /><path d="M18 25H28M72 25H82M18 76H28M72 76H82" opacity=".56" /></Motif>;
}
export function ElectricityIcon(props: SymbolProps) {
  return <Motif {...props}><path d="M15 32H34L42 22L51 42L60 22L68 32H85V68H68L60 78L51 58L42 78L34 68H15Z" /><path d="M50 33L43 50H52L47 66L60 46H52L56 33Z" /></Motif>;
}
export function MagnetismIcon(props: SymbolProps) {
  return <Motif {...props}><path d="M30 69V35C30 9 70 9 70 35V69H58V35C58 25 42 25 42 35V69Z" /><path d="M30 52H42M58 52H70M18 30C8 42 8 59 18 71M82 30C92 42 92 59 82 71" opacity=".72" /></Motif>;
}
export function OpticsIcon(props: SymbolProps) {
  return <Motif {...props}><path d="M15 76L50 42L85 76" /><path d="M50 42V18M45 23L50 18L55 23" opacity=".65" /><circle cx="50" cy="42" r="4" fill="currentColor" /><path d="M18 84H82" opacity=".56" /></Motif>;
}
export function WaveIcon(props: SymbolProps) {
  return <Motif {...props}><path d="M8 50C18 50 18 28 28 28S38 72 48 72S58 28 68 28S78 50 92 50" /><path d="M28 82V88M68 82V88M28 85H68M28 85L34 81M28 85L34 89M68 85L62 81M68 85L62 89" /></Motif>;
}
export function LabToolsIcon(props: SymbolProps) {
  return <Motif {...props}><path d="M35 14H65M42 14V43L23 75C20 81 25 86 32 86H68C75 86 80 81 77 75L58 43V14" /><path d="M32 69H68M39 59H48M55 58H63" /><circle cx="45" cy="76" r="2" fill="currentColor" /><circle cx="59" cy="73" r="2" fill="currentColor" /></Motif>;
}
export function MeasurementIcon(props: SymbolProps) {
  return <Motif {...props}><path d="M18 70L70 18L84 32L32 84Z" /><path d="M60 28L68 36M50 38L58 46M40 48L48 56M30 58L38 66M20 68L28 76" /><path d="M14 88H86" opacity=".52" /></Motif>;
}
export function GraphIcon(props: SymbolProps) {
  return <Motif {...props}><path d="M18 14V82H88M24 69C34 66 36 54 45 52S57 63 65 54S76 34 84 26" /><path d="M18 34H84M42 14V82" opacity=".28" /><circle cx="45" cy="52" r="3" fill="currentColor" /></Motif>;
}
export function FunctionIcon(props: SymbolProps) {
  return <Motif {...props}><circle cx="23" cy="29" r="7" /><circle cx="23" cy="71" r="7" /><circle cx="77" cy="29" r="7" /><circle cx="77" cy="71" r="7" /><path d="M32 29H66M59 22L66 29L59 36M32 71H66M59 64L66 71L59 78" /><path d="M39 43L61 57M61 43L39 57" opacity=".65" /></Motif>;
}
export function QuizIcon(props: SymbolProps) {
  return <Motif {...props}><rect x="21" y="17" width="58" height="68" rx="7" /><path d="M33 34L37 38L44 29M51 35H68M33 55L37 59L44 50M51 56H68M33 74L37 78L44 69M51 75H68" /></Motif>;
}
export function ProgressIcon(props: SymbolProps) {
  return <Motif {...props}><path d="M15 77H85M20 69V77M40 54V77M60 38V77M80 20V77" /><path d="M18 59L40 44L59 30L80 18" /><circle cx="80" cy="18" r="5" fill="currentColor" /><path d="M69 18H74M80 29V24" opacity=".7" /></Motif>;
}

/** Symmetric animal-capital vocabulary as a contemporary study, not a specific capital replica. */
export function LionProtomeStudy(props: SymbolProps) {
  return <Motif {...props}>
    <path d="M12 62V43C12 23 28 11 50 11S88 23 88 43V62M17 62V44C17 27 31 17 50 17S83 27 83 44V62" opacity=".42" />
    <path d="M50 26V17M50 22C44 18 42 14 43 10C47 12 50 15 50 19C50 15 53 12 57 10C58 14 56 18 50 22Z" />
    <path d="M18 35C18 25 27 19 39 22L48 29H52L61 22C73 19 82 25 82 35C82 44 75 50 68 52L65 65H35L32 52C25 50 18 44 18 35Z" />
    <path d="M26 31C31 27 37 28 42 33L36 39H28M74 31C69 27 63 28 58 33L64 39H72" />
    <circle cx="35.5" cy="33.5" r="1.6" fill="currentColor" /><circle cx="64.5" cy="33.5" r="1.6" fill="currentColor" />
    <path d="M38 46C44 42 56 42 62 46L57 54H43Z" />
    <path d="M44 47L46 49M56 47L54 49M50 54V59M44 60C47 63 53 63 56 60M27 42L34 44M73 42L66 44M30 66H70M26 70H74M22 75H78M36 55V66M64 55V66" />
  </Motif>;
}
export function BullProtomeStudy(props: SymbolProps) {
  return <Motif {...props}>
    <path d="M12 62V43C12 23 28 11 50 11S88 23 88 43V62M17 62V44C17 27 31 17 50 17S83 27 83 44V62" opacity=".42" />
    <path d="M50 30V19M50 24C45 21 43 17 44 14C48 16 50 19 50 22C50 19 52 16 56 14C57 17 55 21 50 24Z" />
    <path d="M23 35C23 26 34 22 45 27L50 31L55 27C66 22 77 26 77 35V50C77 58 68 64 60 65H40C32 64 23 58 23 50Z" />
    <path d="M29 32C18 27 14 20 15 14C25 16 31 21 34 29M71 32C82 27 86 20 85 14C75 16 69 21 66 29" />
    <path d="M22 25C19 21 17 18 16 14M78 25C81 21 83 18 84 14" opacity=".58" />
    <circle cx="39" cy="42" r="1.6" fill="currentColor" /><circle cx="61" cy="42" r="1.6" fill="currentColor" />
    <circle cx="50" cy="33" r="5" /><path d="M50 28V38M45 33H55M46.5 29.5L53.5 36.5M53.5 29.5L46.5 36.5" />
    <path d="M42 54C46 57 54 57 58 54M45 58H55M34 67H66M31 71H69M27 76H73M39 63V67M61 63V67" />
  </Motif>;
}

/** Free-form tomb outline; dimensions and placement are not a site survey. */
export function TombOfCyrusOutline(props: SymbolProps) {
  return <Motif {...props}><path d="M31 31L50 13L69 31M36 31V43H64V31M25 47H75V52H25ZM22 52H78V57H22ZM19 57H81V62H19ZM16 62H84V67H16ZM13 67H87V72H13ZM10 72H90V77H10Z" /><path d="M40 35H60M42 43V47M58 43V47" /></Motif>;
}

/** Architectural rhythm study: a hall facade, explicitly schematic and unmeasured. */
export function MonumentalHallStudy(props: SymbolProps) {
  return <Motif {...props}><path d="M10 31H90M15 25H85M21 19H79M14 79H86M10 85H90" /><path d="M24 77V42M34 77V42M46 77V42M54 77V42M66 77V42M76 77V42" /><path d="M20 40H28M30 40H38M42 40H50M50 40H58M62 40H70M72 40H80" /><path d="M23 37C18 34 19 27 24 27M77 37C82 34 81 27 76 27M39 37C35 34 36 29 40 29M61 37C65 34 64 29 60 29" /><path d="M19 82H81" /></Motif>;
}

export function LotusEdgeBorder(props: SymbolProps) {
  return <Motif {...props} viewBox="0 0 240 40"><path d="M4 5H236M4 35H236" />{[20,60,100,140,180,220].map((x) => <g key={x}><path d={`M${x} 31V20M${x} 22C${x-7} 17 ${x-6} 10 ${x} 7C${x+6} 10 ${x+7} 17 ${x} 22Z`} /><circle cx={x} cy="27" r="2" fill="currentColor" /></g>)}</Motif>;
}
export function RosetteDotBorder(props: SymbolProps) {
  return <Motif {...props} viewBox="0 0 240 36"><path d="M4 4H236M4 32H236" />{[20,60,100,140,180,220].map((x) => <g key={x}><circle cx={x} cy="18" r="10" /><path d={`M${x} 8V28M${x-10} 18H${x+10}M${x-7} 11L${x+7} 25M${x+7} 11L${x-7} 25`} /><circle cx={x} cy="18" r="2" fill="currentColor" /></g>)}</Motif>;
}

/** Schematic section: groundwater collection, sloping gravity tunnel, access shafts, outlet. */
export function QanatSchematic(props: SymbolProps) {
  return <Motif {...props} viewBox="0 0 240 120"><path d="M8 27C33 20 52 31 77 35C102 39 122 45 145 52C170 60 196 67 232 73" /><path d="M14 84C56 82 87 87 119 84C156 81 188 87 230 85" opacity=".38" /><path d="M53 33V73M92 41V75M132 49V78M174 60V81" strokeDasharray="3 4" /><path d="M53 73L92 75L132 78L174 81L224 82" strokeWidth="3" /><path d="M224 82V101M218 101H231M214 106H235" /><circle cx="53" cy="33" r="3" fill="currentColor" /><path d="M18 67C28 61 40 61 49 67M12 74C23 67 39 68 52 75" opacity=".65" /></Motif>;
}

/** Star-chart/instrument metaphor, not an illustration of a specific historic device. */
export function ObservatoryStudy(props: SymbolProps) {
  return <Motif {...props} viewBox="0 0 120 120"><circle cx="60" cy="60" r="42" /><circle cx="60" cy="60" r="31" opacity=".5" /><path d="M60 18V102M18 60H102M30 30L90 90M90 30L30 90" opacity=".62" /><path d="M60 60L87 38M60 60L71 91M60 60L31 49" strokeWidth="3" /><circle cx="60" cy="60" r="4" fill="currentColor" /><circle cx="87" cy="38" r="2" fill="currentColor" /><circle cx="71" cy="91" r="2" fill="currentColor" /><circle cx="31" cy="49" r="2" fill="currentColor" /></Motif>;
}
