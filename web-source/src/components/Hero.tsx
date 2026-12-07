import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import einsteinPortrait from "../assets/einstein-ai-portrait.webp";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Counter } from "./ui";
import { faDigits, formulas, VERSION } from "../data";
import { isEnglish, tr } from "../utils/i18n";

function EinsteinPortrait() {
  const reduceMotion = useReducedMotion();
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
    >
      <span className="philosophy-art-glow" aria-hidden="true" />
      <span className="philosophy-orbit" aria-hidden="true" />
      <span className="philosophy-orbit philosophy-orbit-two" aria-hidden="true" />
      {equations.map(({ className, text, delay }) => (
        <motion.span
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
        </motion.span>
      ))}
      <motion.img
        className="philosophy-portrait"
        src={einsteinPortrait}
        alt=""
        aria-hidden="true"
        draggable={false}
        decoding="async"
        initial={reduceMotion ? false : { opacity: 0, y: 30, scale: 0.9, rotate: -2.5 }}
        animate={reduceMotion
          ? { opacity: 1, y: 0, scale: 1, rotate: 0 }
          : { opacity: 1, y: [0, -5, 0], scale: [1, 1.014, 1], rotate: [0, 0.28, 0] }}
        transition={reduceMotion ? { duration: 0.01 } : {
          opacity: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
          y: { duration: 7.2, repeat: Infinity, ease: "easeInOut" },
          scale: { duration: 8.5, repeat: Infinity, ease: "easeInOut" },
          rotate: { duration: 8.5, repeat: Infinity, ease: "easeInOut" },
        }}
        style={{ transformOrigin: "50% 55%", willChange: reduceMotion ? "auto" : "transform" }}
      />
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
      aria-label={tr("پیش‌نمایش برنامه روی آیفون ۱۸ شرابی‌رنگ با چرخش ۳۶۰ درجه", "Interactive 360-degree preview on a burgundy iPhone 18")}
      onPointerMove={(event) => {
        if (reduceMotion || event.pointerType === "touch") return;
        const bounds = event.currentTarget.getBoundingClientRect();
        mx.set((event.clientX - bounds.left) / bounds.width - 0.5);
        my.set((event.clientY - bounds.top) / bounds.height - 0.5);
      }}
      onPointerLeave={() => { mx.set(0); my.set(0); }}
    >
      <span className="phone-halo" aria-hidden="true" />
      <motion.div
        className="phone-float"
        style={{ rotateY: reduceMotion ? 0 : rotateY, rotateX: reduceMotion ? 0 : rotateX, transformStyle: "preserve-3d" }}
        animate={reduceMotion ? { y: 0 } : { y: [0, -5, 0] }}
        transition={{ duration: 6.5, repeat: reduceMotion ? 0 : Infinity, ease: "easeInOut" }}
      >
        <div className="philosophy-phone-shell">
          <div className="phone-back-face" aria-hidden="true">
            <div className="phone-rear-camera"><i /><i /><i /></div>
            <span className="phone-back-mark">A</span>
            <span className="phone-back-model">iPhone 18</span>
          </div>
          <div className="phone-front-face">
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
        </div>
      </motion.div>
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
    ["#chapters", tr("فصل‌ها", "Chapters")],
    ["#books", tr("کد کتاب‌ها", "Textbook codes")],
    ["#download", tr("اطلاعات دریافت", "Download details")],
    ["#faq", tr("راهنما", "Help")],
  ];

  return (
    <>
      <section id="top" className="philosophy-hero-section">
        <div className="mx-auto max-w-6xl px-5">
          <motion.div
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
          </motion.div>
        </div>
      </section>
      <FormulaMarquee />
    </>
  );
}
