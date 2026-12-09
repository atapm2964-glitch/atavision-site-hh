import { m as mComponent, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import type { CSSProperties } from "react";
import einsteinPortrait from "../assets/einstein-ai-portrait.webp";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Counter } from "./ui";
import { faDigits, formulas, VERSION } from "../data";
import { isEnglish, tr } from "../utils/i18n";

const portraitDepthLayers = Array.from({ length: 12 }, (_, index) => index);

function EinsteinPortrait() {
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, { stiffness: 72, damping: 20, mass: 0.8 });
  const springY = useSpring(pointerY, { stiffness: 72, damping: 20, mass: 0.8 });
  const rotateY = useTransform(springX, [-0.5, 0.5], [-6.8, 6.8]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [4.5, -4.5]);
  const depthX = useTransform(springX, [-0.5, 0.5], [-3.2, 3.2]);
  const depthY = useTransform(springY, [-0.5, 0.5], [-2.5, 2.5]);
  const equations = [
    { className: "equation-one", text: "E = mc²", delay: 0.15 },
    { className: "equation-two", text: "v = λf", delay: 0.4 },
    { className: "equation-three", text: "F = ma", delay: 0.65 },
  ];

  return (
    <div
      className="einstein-artwork"
      role="img"
      aria-label={tr("پرترهٔ حکاکی‌شدهٔ آلبرت اینشتین با رنگ‌های زرشکی و کرم", "An engraved-style portrait of Albert Einstein in burgundy and parchment tones")}
      onPointerMove={(event) => {
        if (reduceMotion || event.pointerType !== "mouse") return;
        const bounds = event.currentTarget.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
        const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
        pointerX.set(x - 0.5);
        pointerY.set(y - 0.5);
        event.currentTarget.style.setProperty("--light-x", `${(x * 100).toFixed(1)}%`);
        event.currentTarget.style.setProperty("--light-y", `${(y * 100).toFixed(1)}%`);
      }}
      onPointerLeave={(event) => {
        pointerX.set(0);
        pointerY.set(0);
        event.currentTarget.style.setProperty("--light-x", "52%");
        event.currentTarget.style.setProperty("--light-y", "38%");
      }}
    >
      <span className="philosophy-art-glow" aria-hidden="true" />
      <span className="philosophy-orbit" aria-hidden="true" />
      <span className="philosophy-orbit philosophy-orbit-two" aria-hidden="true" />
      {equations.map(({ className, text, delay }) => (
        <mComponent.span
          key={className}
          className={`philosophy-equation ${className}`}
          aria-hidden="true"
          initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.92 }}
          animate={reduceMotion
            ? { opacity: 0.82, y: 0, scale: 1 }
            : { opacity: [0.62, 1, 0.62], y: [0, -7, 0], scale: [0.96, 1, 0.96] }}
          transition={reduceMotion ? { duration: 0.01 } : {
            opacity: { duration: 5.6, repeat: Infinity, delay, ease: "easeInOut" },
            y: { duration: 5.6, repeat: Infinity, delay, ease: "easeInOut" },
            scale: { duration: 5.6, repeat: Infinity, delay, ease: "easeInOut" },
          }}
        >
          {text}
        </mComponent.span>
      ))}
      <mComponent.div
        className="einstein-portrait-wrap"
        style={{
          x: reduceMotion ? 0 : depthX,
          y: reduceMotion ? 0 : depthY,
          rotateX: reduceMotion ? 0 : rotateX,
          rotateY: reduceMotion ? 0 : rotateY,
          transformOrigin: "50% 55%",
          transformStyle: "preserve-3d",
          willChange: reduceMotion ? "auto" : "transform",
        }}
      >
        <mComponent.div
          className="einstein-idle-motion"
          animate={reduceMotion
            ? { rotateX: 0, rotateY: 0, y: 0 }
            : { rotateY: [-1.6, 1.6, -1.6], rotateX: [0.45, -0.45, 0.45], y: [0, -1.8, 0] }}
          transition={reduceMotion ? { duration: 0.01 } : {
            rotateX: { duration: 17, repeat: Infinity, ease: "easeInOut" },
            rotateY: { duration: 19, repeat: Infinity, ease: "easeInOut" },
            y: { duration: 11, repeat: Infinity, ease: "easeInOut" },
          }}
          style={{ transformStyle: "preserve-3d", willChange: reduceMotion ? "auto" : "transform" }}
        >
          <div className="einstein-depth-stack" aria-hidden="true">
            {portraitDepthLayers.map((index) => (
              <img
                key={index}
                className="einstein-depth-layer"
                src={einsteinPortrait}
                alt=""
                draggable={false}
                decoding="async"
                style={{
                  transform: `translate3d(${index * 0.22}px, ${index * 0.28}px, ${-index * 1.15}px)`,
                  filter: `brightness(${0.48 + index * 0.036}) sepia(0.18) saturate(1.08)`,
                }}
              />
            ))}
          </div>
          <div className="einstein-portrait-front" style={{ "--einstein-mask": `url("${einsteinPortrait}")` } as CSSProperties}>
            <mComponent.img
              className="philosophy-portrait"
              src={einsteinPortrait}
              alt=""
              aria-hidden="true"
              draggable={false}
              decoding="async"
              initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.97, rotate: -1.1 }}
              animate={reduceMotion
                ? { opacity: 1, y: 0, scale: 1, rotate: 0 }
                : { opacity: 1, y: [0, -2, 0], scale: [1, 1.009, 1], rotate: [0, 0.16, 0] }}
              transition={reduceMotion ? { duration: 0.01 } : {
                opacity: { duration: 1, ease: [0.22, 1, 0.36, 1] },
                y: { duration: 10, repeat: Infinity, ease: "easeInOut" },
                scale: { duration: 10, repeat: Infinity, ease: "easeInOut" },
                rotate: { duration: 12, repeat: Infinity, ease: "easeInOut" },
              }}
              style={{ transformOrigin: "50% 55%", willChange: reduceMotion ? "auto" : "transform" }}
            />
          </div>
        </mComponent.div>
      </mComponent.div>
    </div>
  );
}

function PhonePreview() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const springX = useSpring(mx, { stiffness: 115, damping: 17, mass: 0.7 });
  const springY = useSpring(my, { stiffness: 115, damping: 17, mass: 0.7 });
  const rotateY = useTransform(springX, [-0.5, 0.5], [-8, 8]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [6, -6]);
  const reduceMotion = useReducedMotion();

  return (
    <div
      className="philosophy-phone-stage"
      role="group"
      aria-label={tr("پیش‌نمایش تعاملی از برنامه روی گوشی", "Interactive phone preview of the app")}
      onPointerMove={(event) => {
        if (reduceMotion || event.pointerType === "touch") return;
        const bounds = event.currentTarget.getBoundingClientRect();
        mx.set((event.clientX - bounds.left) / bounds.width - 0.5);
        my.set((event.clientY - bounds.top) / bounds.height - 0.5);
      }}
      onPointerLeave={() => { mx.set(0); my.set(0); }}
    >
      <span className="phone-halo" aria-hidden="true" />
      <mComponent.div
        className="phone-float"
        style={{ rotateY: reduceMotion ? 0 : rotateY, rotateX: reduceMotion ? 0 : rotateX, transformStyle: "preserve-3d" }}
        animate={reduceMotion ? { y: 0 } : { y: [0, -5, 0] }}
        transition={{ duration: 6.5, repeat: reduceMotion ? 0 : Infinity, ease: "easeInOut" }}
      >
        <div className="philosophy-phone-shell">
          <div className="phone-camera" aria-hidden="true" />
          <div className="philosophy-phone-screen" dir={isEnglish() ? "ltr" : "rtl"}>
            <div className="phone-status-row">
              <span>{tr("فیزیک (۱) · تجربی", "Physics (1) · Science")}</span>
              <span dir="ltr">v{VERSION}</span>
            </div>
            <h2>{tr("مدل چگالی", "Density model")}</h2>
            <div className="phone-water-model" aria-hidden="true">
              <div className="phone-waterline" />
              <svg className="phone-wave" viewBox="0 0 120 10" preserveAspectRatio="none">
                <path d="M0 5 Q 10 0 20 5 T 40 5 T 60 5 T 80 5 T 100 5 T 120 5" />
              </svg>
              <div className="phone-sample">0.8</div>
            </div>
            <div className="phone-reading-grid">
              <div><small>{tr("چگالی", "Density")}</small><strong>0.8</strong></div>
              <div><small>{tr("وضعیت", "Status")}</small><strong>{tr("شناور", "Floating")}</strong></div>
            </div>
            <div className="phone-progress-lines" aria-hidden="true"><i /><i /></div>
            <div className="phone-bottom-nav"><b>{tr("فصل‌ها", "Chapters")}</b><span>{tr("تمرین", "Practice")}</span><span>{tr("آزمون", "Quiz")}</span></div>
          </div>
        </div>
      </mComponent.div>
      <span className="phone-float-chip phone-chip-formula" dir="ltr"><b aria-hidden="true">↗</b> F = 24 N</span>
      <span className="phone-float-chip phone-chip-offline"><b aria-hidden="true">◌</b> {tr("آفلاین", "Offline")}</span>
      <span className="phone-float-chip phone-chip-practice"><b aria-hidden="true">✓</b> {tr("تمرین حل شد", "Practice complete")}</span>
    </div>
  );
}

function FormulaMarquee() {
  const items = [...formulas, ...formulas];
  return (
    <div className="formula-strip" dir="ltr" aria-label={tr("فرمول‌های فیزیک", "Physics formulas")}>
      <div className="marquee">
        {items.map((formula, index) => (
          <div key={`${formula}-${index}`} className="formula-item">
            <span>{formula}</span><i aria-hidden="true" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Hero() {
  const links = [
    ["#start", tr("شروع سریع", "Start here")],
    ["#formulas", tr("فرمول‌ها", "Formulas")],
    ["#chapters", tr("فصل‌ها", "Chapters")],
    ["#books", tr("کد کتاب‌ها", "Textbook codes")],
    ["#download", tr("اطلاعات دریافت", "Download details")],
    ["#faq", tr("راهنما", "Help")],
  ];

  return (
    <>
      <section id="top" className="philosophy-hero-section">
        <div className="mx-auto max-w-6xl px-5">
          <mComponent.div
            className="philosophy-hero-frame"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="philosophy-art">
              <div className="philosophy-art-stage" dir="ltr">
                <EinsteinPortrait />
                <PhonePreview />
              </div>
            </div>
            <div className="philosophy-hero-copy">
              <div className="philosophy-eyebrow">
                <span className="philosophy-eyebrow-dot"><Sparkles aria-hidden="true" /></span>
                <span>{tr("فیزیک پایه‌های دهم تا دوازدهم", "Physics for grades 10–12")}</span>
              </div>
              <h1 className="philosophy-title" id="hero-title">
                {tr("عطاویژن", "AtaVision")} <span>{tr("فیزیک", "Physics")}</span>
              </h1>
              <p className="philosophy-description">
                {tr(
                  "برنامه‌ای تعاملی برای آموزش و مرور فیزیک پایه‌های دهم تا دوازدهم، برای رشته‌های علوم تجربی و ریاضی‌فیزیک؛ نه دورهٔ فروشی است و نه آموزشگاه.",
                  "An interactive learning companion for grades 10–12 physics, with models and practice for both science and mathematics tracks. No account or subscription required."
                )}
              </p>
              <div className="philosophy-actions">
                <a href="#download" className="philosophy-primary-action">
                  {tr("دریافت نسخهٔ ", "Get version ")}{faDigits(VERSION)}
                  <ArrowLeft aria-hidden="true" className={isEnglish() ? "rotate-180" : ""} />
                </a>
                <a href="#lab" className="philosophy-secondary-action">
                  {tr("آزمایشگاه تعاملی", "Interactive lab")}
                </a>
              </div>
              <nav className="philosophy-quick-links" aria-label={tr("پیوندهای سریع", "Quick links")}>
                {links.map(([href, label]) => <a href={href} key={href}>{label}</a>)}
              </nav>
              <dl className="philosophy-stats">
                {[
                  [26, tr("فصل آموزشی", "chapters")],
                  [88, tr("پیش‌نمایش تصویری", "image previews")],
                  [4, tr("پلتفرم", "platforms")],
                ].map(([count, label]) => (
                  <div key={label}>
                    <dt><Counter to={count as number} /></dt>
                    <dd>{label}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </mComponent.div>
        </div>
      </section>
      <FormulaMarquee />
      <section className="professor-mascot-section" aria-label={tr("استاد عطاویژن", "The AtaVision professor")}>
        <div id="professor-mascot" className="professor-mascot-mount" />
      </section>
    </>
  );
}
