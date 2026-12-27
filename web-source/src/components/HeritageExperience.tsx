import { useInView, useReducedMotion } from "motion/react";
import { ArrowUpRight, Landmark, Mountain, Shapes } from "lucide-react";
import { useRef } from "react";
import { isEnglish, tr } from "../utils/i18n";
import { Reveal, SectionHeading, Spot } from "./ui";
import { HeritageMark } from "./Heritage";
import { BullProtomeStudy, CyrusCylinderPanel, EightfoldLattice, GardenAxisStudy, LionProtomeStudy, MonumentalHallStudy, ObservatoryStudy, PalmetteBorder, PalaceGateStudy, QanatSchematic, TombOfCyrusOutline, MonumentalStairStudy } from "./HeritageAssets";

const columns = [92, 156, 220, 284, 348];

/** Original linework informed by published Persepolis capital vocabulary; not a palace elevation. */
function PersepolisElevation() {
  return (
    <svg className="heritage-scene-svg heritage-persepolis-svg" viewBox="0 0 440 220" fill="none" aria-hidden="true">
      <g className="heritage-scene-ground" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 199H418M40 205H400M55 211H385" />
        <path d="M48 77H392M38 71H402M58 65H382" />
        {columns.map((x) => (
          <g key={x}>
            <path d={`M${x - 25} 76H${x + 25}M${x - 18} 81H${x + 18}M${x - 12} 84V180M${x + 12} 84V180M${x - 19} 183H${x + 19}M${x - 24} 188H${x + 24}M${x - 21} 191H${x + 21}`} />
            <path d={`M${x - 20} 75C${x - 36} 75 ${x - 35} 58 ${x - 25} 57C${x - 17} 56 ${x - 18} 67 ${x - 25} 67M${x + 20} 75C${x + 36} 75 ${x + 35} 58 ${x + 25} 57C${x + 17} 56 ${x + 18} 67 ${x + 25} 67`} />
            <path d={`M${x - 9} 73Q${x - 14} 63 ${x - 7} 55M${x} 73V48M${x + 9} 73Q${x + 14} 63 ${x + 7} 55M${x - 7} 55Q${x} 49 ${x + 7} 55`} />
            <g className="heritage-capital-engraving">
              <path d={`M${x - 6} 86V177M${x - 2} 85V179M${x + 2} 85V179M${x + 6} 86V177`} />
              <path d={`M${x} 68V56M${x} 62C${x - 5} 58 ${x - 7} 54 ${x - 7} 51C${x - 2} 53 ${x} 56 ${x} 60C${x} 56 ${x + 2} 53 ${x + 7} 51C${x + 7} 54 ${x + 5} 58 ${x} 62Z`} />
              <path d={`M${x - 21} 69C${x - 27} 67 ${x - 27} 61 ${x - 23} 60C${x - 19} 59 ${x - 18} 64 ${x - 22} 65M${x + 21} 69C${x + 27} 67 ${x + 27} 61 ${x + 23} 60C${x + 19} 59 ${x + 18} 64 ${x + 22} 65`} />
            </g>
          </g>
        ))}
        {[124, 188, 252, 316].map((x) => <g key={`frieze-rosette-${x}`} className="heritage-frieze-rosette" transform={`translate(${x} 69)`}>
          <circle r="2.8" />
          <path d="M0 -3.8V3.8M-3.8 0H3.8M-2.7 -2.7L2.7 2.7M2.7 -2.7L-2.7 2.7" />
        </g>)}
        <path d="M118 190H176V184H190V178H204V172H236V178H250V184H264V190H322" />
        <path d="M176 190V184M190 184V178M204 178V172M236 172V178M250 178V184M264 184V190" />
      </g>
    </svg>
  );
}

/** Stylized landscape and stepped/gabled outline; neither is a survey nor a monument reconstruction. */
function PasargadaeLandscape() {
  return (
    <svg className="heritage-scene-svg heritage-pasargadae-landscape" viewBox="0 0 440 220" fill="none" aria-hidden="true">
      <g className="heritage-landscape-lines" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 132C63 105 79 109 119 91C159 74 174 101 220 87C264 73 286 103 328 90C366 78 385 97 425 77" />
        <path d="M15 148C56 127 83 131 120 113C164 91 181 120 220 105C265 87 291 122 331 107C369 93 394 111 425 97" />
        <path d="M18 166C62 149 87 151 124 137C158 124 183 140 215 128C254 113 292 145 330 128C367 113 396 132 422 119" />
        <path d="M130 176H310M140 182H300M150 188H290M160 194H280M170 200H270M180 206H260" />
        <path d="M178 170L220 130L262 170M186 170V178H254V170" />
        <path d="M168 178H272M158 184H282M148 190H292M138 196H302M128 202H312M118 208H322" />
      </g>
    </svg>
  );
}

/** Contemporary geometric study kept deliberately separate from the Achaemenid references. */
function IranianPatternStudy() {
  return (
    <svg className="heritage-scene-svg heritage-pattern-svg" viewBox="0 0 440 220" fill="none" aria-hidden="true">
      <g className="heritage-geometry-lines" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M150 28H290V192H150zM220 28V192M150 110H290M150 28L290 192M290 28L150 192" />
        <path d="M220 54L253 87L220 110L187 87L220 54ZM220 110L253 143L220 166L187 143L220 110Z" />
        <path d="M150 69H179L196 87V110L179 128H150M290 69H261L244 87V110L261 128H290M150 151H179L196 133M290 151H261L244 133" />
        <circle cx="220" cy="110" r="14" />
      </g>
      <circle className="heritage-geometry-core" cx="220" cy="110" r="3.5" fill="currentColor" />
    </svg>
  );
}

function SourceLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="heritage-source-link">
      {children}<ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
    </a>
  );
}

export default function HeritageExperience() {
  const sectionRef = useRef<HTMLElement>(null);
  const entered = useInView(sectionRef, { once: true, margin: "-72px" });
  const reducedMotion = Boolean(useReducedMotion());
  const english = isEnglish();

  return (
    <section
      id="heritage"
      ref={sectionRef}
      className={`heritage-experience${entered ? " is-visible" : ""}${reducedMotion ? " motion-reduced" : ""}`}
      aria-labelledby="heritage-title"
    >
      <div className="site-container mx-auto w-full max-w-6xl px-5">
        <div className="heritage-intro">
          <div className="heritage-intro-mark" aria-hidden="true"><HeritageMark className={entered && !reducedMotion ? "heritage-mark--animated" : undefined} /></div>
          <div className="min-w-0">
            <SectionHeading
              align="start"
              id="heritage-title"
              eyebrow={tr("ریشه‌ها · ارجاع، نه بازسازی", "VISUAL REFERENCES · NOT RECONSTRUCTIONS")}
              title={<>{tr("از معماری سنگی تا ", "From carved stone to ")}<span className="gradient-text">{tr("هندسهٔ دیجیتال", "digital geometry")}</span></>}
              desc={tr(
                "راهنمایی کوتاه و اختیاری دربارهٔ ارجاع‌های بصری عطاویژن؛ محور سایت همچنان آموزش فیزیک است.",
                "A short, optional guide to AtaVision's visual references; the site remains focused on physics learning."
              )}
            />
          </div>
        </div>

        <div className="heritage-story-grid">
          <Reveal delay={0.04}>
            <Spot as="article" className="heritage-story-card">
              <div className="heritage-visual-pane heritage-visual-persepolis">
                <span className="heritage-visual-kicker"><Landmark aria-hidden="true" />{tr("ارجاع هخامنشی", "ACHAEMENID REFERENCE")}</span>
                <PersepolisElevation />
                <div className="heritage-architecture-stamps" aria-hidden="true">
                  <PalaceGateStudy className="heritage-gate-stamp" />
                  <MonumentalStairStudy className="heritage-stair-stamp" />
                </div>
                <span className="heritage-visual-caption" dir="ltr">PERSEPOLIS · ABSTRACT FACADE</span>
              </div>
              <div className="heritage-story-copy">
                <h3>{tr("پرسپولیس · ریتم ستون‌ها", "Persepolis · a rhythm of columns")}</h3>
                <p className="muted">{tr(
                  "سرستون‌های پرسپولیس از آرایه‌های چندلایه، پیچک‌وار و گلبرگی بهره می‌برند. این خط‌نگاره واژگان بصری آن‌ها را به شکلی معاصر بازمی‌خواند؛ نقشه یا بازسازیِ یک کاخ نیست.",
                  "Persepolis capitals combine layered volutes and floral forms. This contemporary line study borrows that vocabulary; it is not a plan or reconstruction of a particular palace."
                )}</p>
                <SourceLink href="https://www.iranicaonline.org/articles/capitals/">{tr("ایرانیکا · سرستون‌ها", "Encyclopaedia Iranica · Capitals")}</SourceLink>
              </div>
            </Spot>
          </Reveal>

          <Reveal delay={0.1}>
            <Spot as="article" className="heritage-story-card">
              <div className="heritage-visual-pane heritage-visual-pasargadae">
                <span className="heritage-visual-kicker"><Mountain aria-hidden="true" />{tr("جایگاه · چشم‌انداز", "PLACE · LANDSCAPE")}</span>
                <PasargadaeLandscape />
                <TombOfCyrusOutline className="heritage-tomb-stamp" />
                <span className="heritage-visual-caption" dir="ltr">PASARGADAE · TOMB STUDY · NOT TO SCALE</span>
              </div>
              <div className="heritage-story-copy">
                <h3>{tr("پاسارگاد · یادمان منسوب به کوروش", "Pasargadae · a monument associated with Cyrus")}</h3>
                <p className="muted">{tr(
                  "ایرانیکا بنای منسوب به آرامگاه کوروش را با پایه‌ای شش‌پله‌ای و اتاقکی شیروانی‌دار توصیف می‌کند و دربارهٔ خاستگاه معماری آن از اختلاف‌نظر می‌گوید. این تصویر، طرحی آزاد است.",
                  "Encyclopaedia Iranica describes the monument associated with Cyrus as a six-stepped plinth and gabled chamber, while noting debate over its architectural origins. This image is a free-form study."
                )}</p>
                <SourceLink href="https://www.iranicaonline.org/articles/pasargadae/">{tr("ایرانیکا · پاسارگاد", "Encyclopaedia Iranica · Pasargadae")}</SourceLink>
              </div>
            </Spot>
          </Reveal>

          <Reveal delay={0.16}>
            <Spot as="article" className="heritage-story-card">
              <div className="heritage-visual-pane heritage-visual-pattern">
                <span className="heritage-visual-kicker"><Shapes aria-hidden="true" />{tr("برداشت معاصر · هندسهٔ باغ", "CONTEMPORARY STUDY · GARDEN GEOMETRY")}</span>
                <div className="heritage-pattern-layer" aria-hidden="true">
                  <IranianPatternStudy />
                  <GardenAxisStudy className="heritage-garden-stamp" />
                  <EightfoldLattice className="heritage-lattice-stamp" />
                </div>
                <span className="heritage-visual-caption" dir="ltr">PATTERN STUDY · NOT A HISTORIC TILE</span>
              </div>
              <div className="heritage-story-copy">
                <h3>{tr("هندسهٔ ایرانی · فراتر از یک دوره", "Iranian geometry · beyond one era")}</h3>
                <p className="muted">{tr(
                  "این شبکهٔ امروزی، محوربندیِ باغ و هندسهٔ کاشی را فقط به‌صورت زبان بصری کنار هم می‌نشاند. برداشتِ طراحی است، نه بازسازی باغ یا کاشی تاریخی و نه ارجاع هخامنشی.",
                  "This contemporary grid sets garden-like axes beside tile geometry as a visual dialogue. It is a design interpretation, not a reconstruction of a historic garden or tile, and not an Achaemenid attribution."
                )}</p>
                <span className="heritage-period-note">{tr("ارجاع‌های دوره‌ای را با هم یکی نمی‌گیریم", "Historical periods are not conflated")}</span>
              </div>
            </Spot>
          </Reveal>
        </div>

        <Reveal delay={0.08}>
          <div className="heritage-landscape-band">
            <div className="heritage-landscape-symbol" aria-hidden="true"><Mountain /></div>
            <p>
              <strong>{tr("ردّ چشم‌انداز ایران", "A landscape note")}</strong>
              <span>{tr(
                "خطوط دوردست، برداشتی انتزاعی از کوهستان و فلات‌اند؛ نقشه یا دادهٔ ارتفاعی نیستند.",
                "The distant contours are an abstract landscape cue—not a map, route, or elevation dataset."
              )}</span>
            </p>
            <span className="heritage-landscape-tags" dir={english ? "ltr" : "rtl"}>{tr("زاگرس · البرز · فلات مرکزی", "Zagros · Alborz · Central Plateau")}</span>
          </div>
        </Reveal>

        <PalmetteBorder className="heritage-palmette-divider" />
        <div className="heritage-context-grid">
          <section className="heritage-period-panel" aria-labelledby="heritage-period-title">
            <h3 id="heritage-period-title">{tr("لایه‌های تاریخ ایران", "Layers of Iranian history")}</h3>
            <p className="muted">{tr(
              "نمای کلی و غیرمقیاسی برای یادآوریِ تفاوت دوره‌ها؛ نه خطی مستقیم از یک فرهنگ واحد و نه تاریخ‌گذاریِ جزئی.",
              "A broad, non-proportional orientation across distinct periods—not a single unbroken culture or a detailed date scale."
            )}</p>
            <ol className="heritage-period-sequence">
              {[
                tr("ایلامی", "Elamite"),
                tr("ماد", "Median"),
                tr("هخامنشی", "Achaemenid"),
                tr("اشکانی", "Parthian"),
                tr("ساسانی", "Sasanian"),
                tr("سنت‌های ایرانیِ پسین", "Later Persian traditions"),
              ].map((period, index) => <li key={period}>
                <span className="heritage-period-node" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <span>{period}</span>
              </li>)}
            </ol>
          </section>

          <section className="heritage-cylinder-panel" aria-labelledby="heritage-cylinder-title">
            <div className="heritage-cylinder-art" aria-hidden="true"><CyrusCylinderPanel /></div>
            <div>
              <span className="heritage-context-kicker">{tr("زمینهٔ بابلی · یادمان کوروش", "BABYLONIAN CONTEXT · CYRUS")}</span>
              <h3 id="heritage-cylinder-title">{tr("استوانهٔ کوروش", "The Cyrus Cylinder")}</h3>
              <p className="muted">{tr(
                "استوانه‌ای از گل پخته با نوشته‌ای به زبان و خط بابلی، که در بابل به‌دست آمد. نقش کنار متن فقط سیلوئتی خالی و معاصر است؛ نه تصویر شیء و نه بازسازی کتیبه.",
                "A fired-clay cylinder bearing a Babylonian-language cuneiform inscription, found at Babylon. The adjacent drawing is only a blank contemporary silhouette—not the object or a reconstruction of its inscription."
              )}</p>
              <SourceLink href="https://www.britishmuseum.org/collection/object/W_1880-0617-1941">{tr("موزهٔ بریتانیا · شرح شیء", "British Museum · object record")}</SourceLink>
            </div>
          </section>
        </div>

        <section className="heritage-science-section" aria-labelledby="iranian-science-title">
          <div className="heritage-science-heading">
            <span className="heritage-context-kicker">{tr("نمونه‌هایی مستند · دوره‌های متمایز", "DOCUMENTED CASE STUDIES · DISTINCT PERIODS")}</span>
            <h3 id="iranian-science-title">{tr("میراث علمی و مهندسی ایران", "Iranian scientific and engineering heritage")}</h3>
            <p className="muted">{tr("این نمونه‌ها به دوره‌های تاریخی متفاوت تعلق دارند؛ هیچ‌یک به‌طور کلی به دورهٔ هخامنشی نسبت داده نمی‌شود.", "These examples belong to different historical contexts; neither is broadly attributed to the Achaemenid period.")}</p>
          </div>
          <div className="heritage-science-grid">
            <article className="heritage-science-card">
              <div className="heritage-science-visual">
                <QanatSchematic className="heritage-qanat-diagram" />
                <span dir="ltr">QANAT · SCHEMATIC, NOT TO SCALE</span>
              </div>
              <div className="heritage-science-copy">
                <span className="heritage-period-note">{tr("مهندسی آب · سنت زنده", "WATER ENGINEERING · LIVING TRADITION")}</span>
                <h4>{tr("قنات و مدیریت آب", "Qanats and water management")}</h4>
                <p className="muted">{tr(
                  "یونسکو سامانهٔ قنات را شبکه‌ای از آبراهه‌های زیرزمینی با جریانِ گرانشی توصیف می‌کند؛ قنات‌های ثبت‌شده همچنین با شیوه‌های مدیریت جمعی پیوند دارند. این طرح فقط رابطهٔ کلیِ مادرچاه، مجرا و مظهر را نشان می‌دهد.",
                  "UNESCO describes qanats as underground channels that carry water by gravity; the inscribed systems also retain communal management practices. This drawing only indicates the general well–gallery–outlet relationship."
                )}</p>
                <SourceLink href="https://whc.unesco.org/en/list/1506/">{tr("مرکز میراث جهانی یونسکو · قنات ایرانی", "UNESCO World Heritage Centre · The Persian Qanat")}</SourceLink>
              </div>
            </article>

            <article className="heritage-science-card">
              <div className="heritage-science-visual heritage-observatory-visual">
                <ObservatoryStudy className="heritage-observatory-diagram" />
                <span dir="ltr">MARAGHA · CONCEPTUAL DIAGRAM</span>
              </div>
              <div className="heritage-science-copy">
                <span className="heritage-period-note">{tr("دورهٔ ایلخانی · ۱۲۵۹ میلادی", "ILKHANID CONTEXT · 1259 CE")}</span>
                <h4>{tr("رصدخانهٔ مراغه", "Maragha Observatory")}</h4>
                <p className="muted">{tr(
                  "پژوهش مؤسسهٔ ماکس پلانک شرح می‌دهد که طرحِ رصدخانه در ۱۲۵۹ با ابتکار نصیرالدین طوسی شکل گرفت و به رصدهای تازه، ابزارهای رصدی و تهیهٔ زیج پیوند داشت. این نمونهٔ دانشِ دورهٔ ایلخانی است، نه هخامنشی؛ تصویر نیز ابزار مشخصی را بازسازی نمی‌کند.",
                  "A Max Planck Institute for the History of Science study describes the observatory project, initiated by Naṣīr al-Dīn Ṭūsī in 1259, as involving new observations, instruments, and astronomical tables. This is Ilkhanid-era scholarship, not Achaemenid; the drawing does not reconstruct a specific instrument."
                )}</p>
                <SourceLink href="https://www.mpiwg-berlin.mpg.de/research/projects/maragha-observatory-complex-ilkhanid-iran">{tr("مؤسسهٔ ماکس پلانک برای تاریخ علم · مراغه", "Max Planck Institute for the History of Science · Maragha")}</SourceLink>
              </div>
            </article>
          </div>
        </section>

        <section className="heritage-animal-capitals" aria-labelledby="animal-capitals-title">
          <div className="heritage-animal-heading">
            <MonumentalHallStudy className="heritage-hall-mark" />
            <div>
              <span className="heritage-context-kicker">{tr("معماری هخامنشی · واژگان سرستون", "ACHAEMENID ARCHITECTURE · CAPITAL VOCABULARY")}</span>
              <h3 id="animal-capitals-title">{tr("سرستون‌های جانورپیکر", "Animal-capital vocabulary")}</h3>
              <p className="muted">{tr("دانشنامهٔ ایرانیکا نمونه‌های گاو و شیر را در بحث سرستون‌های هخامنشی می‌آورد. این دو طرحِ نمادین، برداشت معاصرند و بازسازیِ یک سرستون یا جانور باستانی نیستند.", "Encyclopaedia Iranica discusses bull and lion examples among Achaemenid capitals. These paired schematic studies are contemporary interpretations, not reconstructions of an ancient capital or animal.")}</p>
            </div>
          </div>
          <div className="heritage-animal-pair">
            <div><LionProtomeStudy /><span>{tr("شیر · برداشت انتزاعی سرستون", "Lion · abstract capital study")}</span></div>
            <div><BullProtomeStudy /><span>{tr("گاو · برداشت انتزاعی سرستون", "Bull · abstract capital study")}</span></div>
          </div>
          <SourceLink href="https://www.iranicaonline.org/articles/capitals/">{tr("ایرانیکا · سرستون‌ها", "Encyclopaedia Iranica · Capitals")}</SourceLink>
        </section>

        <div className="heritage-sources-note">
          <HeritageMark className="heritage-sources-mark" />
          <p>{tr(
            "برای اطلاعات معماری، به مدخل‌های دانشنامهٔ ایرانیکا پیوند داده‌ایم؛ تصویرهای این بخش برداشت‌های معاصرند.",
            "For architectural context, we link to relevant Encyclopaedia Iranica entries. The illustrations in this section are contemporary interpretations."
          )}</p>
          <SourceLink href="https://www.iranicaonline.org/articles/persepolis/">{tr("منبع · تخت جمشید", "Source · Persepolis")}</SourceLink>
        </div>
      </div>
    </section>
  );
}
