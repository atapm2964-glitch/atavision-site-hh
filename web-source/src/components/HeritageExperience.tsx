import { useInView, useReducedMotion } from "motion/react";
import { ArrowUpRight, Landmark, Mountain, Shapes } from "lucide-react";
import { useRef } from "react";
import { isEnglish, tr } from "../utils/i18n";
import { Reveal, SectionHeading, Spot } from "./ui";
import { HeritageMark } from "./Heritage";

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
            <path d={`M${x - 25} 76H${x + 25}M${x - 18} 81H${x + 18}M${x - 12} 84V180M${x + 12} 84V180M${x - 19} 183H${x + 19}M${x - 24} 188H${x + 24}`} />
            <path d={`M${x - 20} 75C${x - 36} 75 ${x - 35} 58 ${x - 25} 57C${x - 17} 56 ${x - 18} 67 ${x - 25} 67M${x + 20} 75C${x + 36} 75 ${x + 35} 58 ${x + 25} 57C${x + 17} 56 ${x + 18} 67 ${x + 25} 67`} />
            <path d={`M${x - 9} 73Q${x - 14} 63 ${x - 7} 55M${x} 73V48M${x + 9} 73Q${x + 14} 63 ${x + 7} 55M${x - 7} 55Q${x} 49 ${x + 7} 55`} />
          </g>
        ))}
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
                "لایه‌ای کوتاه و اختیاری دربارهٔ الهام‌های بصری عطاویژن؛ فیزیک و ابزارهای یادگیری همچنان در مرکز تجربه‌اند.",
                "A compact, optional guide to AtaVision's visual references. Physics and learning remain at the heart of the experience."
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
                <span className="heritage-visual-caption" dir="ltr">PASARGADAE · LANDSCAPE STUDY</span>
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
                <IranianPatternStudy />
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

        <div className="heritage-sources-note">
          <HeritageMark className="heritage-sources-mark" />
          <p>{tr(
            "ارجاع‌های معماری از دانشنامهٔ ایرانیکا گرفته شده‌اند. هیچ پرتره، نقل‌قول، کتیبه یا نماد تاریخیِ ساختگی در این بخش به کار نرفته است.",
            "Architectural references are grounded in Encyclopaedia Iranica. No portrait, quotation, inscription, or historical symbol is invented here."
          )}</p>
          <SourceLink href="https://www.iranicaonline.org/articles/persepolis/">{tr("منبع · تخت جمشید", "Source · Persepolis")}</SourceLink>
        </div>
      </div>
    </section>
  );
}
