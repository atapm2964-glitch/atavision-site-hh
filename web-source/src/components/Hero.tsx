import { m as mComponent, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, type CSSProperties } from "react";
import biruniPortrait from "../assets/al-biruni-illustration.webp";
import { ArrowLeft, Sparkles } from "lucide-react";
import { HeritageColonnade } from "./Heritage";
import { Counter } from "./ui";
import { faDigits, formulas, VERSION } from "../data";
import { gradePath, pathFor } from "../routing";
import { isEnglish, tr } from "../utils/i18n";
import { getMediaQueryList, subscribeMediaQuery } from "../utils/media";

/** Adaptive interference field: keeps reference motion, lowers pixel density on constrained devices, and pauses off-screen. */
function WaveField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !context) return;
    const motionPreference = getMediaQueryList("(prefers-reduced-motion: reduce)");
    const lite = document.documentElement.classList.contains("performance-lite");
    let staticFrame = motionPreference?.matches ?? false;
    const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1 : 2);
    const gap = 30;
    const pointer = { x: -9999, y: -9999, active: false };
    let width = 0, height = 0, raf = 0, visible = true;
    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);
      const t = staticFrame ? 900 : time;
      const darkTheme = document.documentElement.classList.contains("dark");
      const sx1 = width * 0.28, sy1 = height * 0.4;
      const sx2 = width * 0.82, sy2 = height * 0.68;
      for (let y = gap / 2; y < height; y += gap) {
        for (let x = gap / 2; x < width; x += gap) {
          const wave = (Math.sin(Math.hypot(x - sx1, y - sy1) / 36 - t / 1000 * 1.7)
            + Math.sin(Math.hypot(x - sx2, y - sy2) / 44 - t / 1000 * 1.3)) / 2;
          const boost = pointer.active ? Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / 170) : 0;
          const radius = 1 + (wave + 1) * 0.95 + boost * 2.6;
          const alpha = 0.1 + (wave + 1) * 0.24 + boost * 0.55;
          const hue = 82 + (x / Math.max(width, 1)) * 30;
          context.fillStyle = `hsla(${hue}, ${darkTheme ? 34 : 25}%, ${darkTheme ? 68 : 38}%, ${Math.min(alpha, 0.78)})`;
          context.beginPath();
          context.arc(x, y, radius, 0, Math.PI * 2);
          context.fill();
        }
      }
      if (!staticFrame && visible) raf = requestAnimationFrame(draw);
    };
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (staticFrame) draw(900);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (!staticFrame && visible) raf = requestAnimationFrame(draw);
    };
    const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
      staticFrame = event.matches;
      cancelAnimationFrame(raf);
      raf = 0;
      if (staticFrame) draw(900);
      else start();
    };
    const leave = () => { pointer.active = false; };
    const move = (event: PointerEvent) => {
      if (staticFrame || event.pointerType !== "mouse") return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = pointer.x >= 0 && pointer.x <= rect.width && pointer.y >= 0 && pointer.y <= rect.height;
    };
    resize();
    start();
    const resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
    resizeObserver?.observe(canvas);
    const intersectionObserver = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start(); else cancelAnimationFrame(raf);
    });
    intersectionObserver?.observe(canvas);
    canvas.addEventListener("pointermove", move, { passive: true });
    canvas.addEventListener("pointerleave", leave, { passive: true });
    const unsubscribeMotionPreference = subscribeMediaQuery(motionPreference, onMotionPreferenceChange);
    return () => {
      cancelAnimationFrame(raf);
      unsubscribeMotionPreference();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
    };
  }, []);
  return <canvas ref={canvasRef} aria-hidden="true" className="philosophy-wave-field" />;
}

function BiruniPortrait() {
  const reduceMotion = useReducedMotion();
  const freezeMotion = Boolean(reduceMotion);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, { stiffness: 120, damping: 14, mass: 0.8 });
  const springY = useSpring(pointerY, { stiffness: 120, damping: 14, mass: 0.8 });
  const rotateY = useTransform(springX, [-0.5, 0.5], [-14, 14]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [10, -10]);
  const depthX = useTransform(springX, [-0.5, 0.5], [-3.2, 3.2]);
  const depthY = useTransform(springY, [-0.5, 0.5], [-2.5, 2.5]);
  const equations = [
    { className: "equation-one", text: "2πr", delay: 0.15 },
    { className: "equation-two", text: "v = λf", delay: 0.4 },
    { className: "equation-three", text: "ΣF = ma", delay: 0.65 },
  ];

  return (
    <div
      className="biruni-artwork"
      role="img"
      aria-label={tr("تصویرسازی تفسیری از ابوریحان بیرونی، دانشمند ایرانی؛ چهره بازآفرینی هنری است", "An interpretive illustration of Abu Rayhan al-Biruni, an Iranian scholar; this is not a verified historical likeness")}
      onPointerMove={(event) => {
        if (freezeMotion || event.pointerType !== "mouse") return;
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
          initial={freezeMotion ? false : { opacity: 0, y: 12, scale: 0.92 }}
          animate={freezeMotion
            ? { opacity: 0.82, y: 0, scale: 1 }
            : { opacity: [0.62, 1, 0.62], y: [0, -7, 0], scale: [0.96, 1, 0.96] }}
          transition={freezeMotion ? { duration: 0.01 } : {
            opacity: { duration: 5.6, repeat: Infinity, delay, ease: "easeInOut" },
            y: { duration: 5.6, repeat: Infinity, delay, ease: "easeInOut" },
            scale: { duration: 5.6, repeat: Infinity, delay, ease: "easeInOut" },
          }}
        >
          {text}
        </mComponent.span>
      ))}
      <mComponent.div
        className="biruni-portrait-wrap"
        style={{
          x: freezeMotion ? 0 : depthX,
          y: freezeMotion ? 0 : depthY,
          rotateX: freezeMotion ? 0 : rotateX,
          rotateY: freezeMotion ? 0 : rotateY,
          transformOrigin: "50% 55%",
          transformStyle: "preserve-3d",
          willChange: freezeMotion ? "auto" : "transform",
        }}
      >
        <mComponent.div
          className="biruni-idle-motion"
          animate={freezeMotion
            ? { rotateX: 0, rotateY: 0, y: 0 }
            : { rotateY: [-1.6, 1.6, -1.6], rotateX: [0.45, -0.45, 0.45], y: [0, -1.8, 0] }}
          transition={freezeMotion ? { duration: 0.01 } : {
            rotateX: { duration: 17, repeat: Infinity, ease: "easeInOut" },
            rotateY: { duration: 19, repeat: Infinity, ease: "easeInOut" },
            y: { duration: 11, repeat: Infinity, ease: "easeInOut" },
          }}
          style={{ transformStyle: "preserve-3d", willChange: freezeMotion ? "auto" : "transform" }}
        >
          <div className="biruni-portrait-front" style={{ "--biruni-mask": `url("${biruniPortrait}")` } as CSSProperties}>
            <mComponent.img
              className="philosophy-portrait"
              src={biruniPortrait}
              alt=""
              aria-hidden="true"
              draggable={false}
              decoding="async"
              initial={freezeMotion ? false : { opacity: 0, y: 16, scale: 0.97, rotate: -1.1 }}
              animate={freezeMotion
                ? { opacity: 1, y: 0, scale: 1, rotate: 0 }
                : { opacity: 1, y: [0, -2, 0], scale: [1, 1.009, 1], rotate: [0, 0.16, 0] }}
              transition={freezeMotion ? { duration: 0.01 } : {
                opacity: { duration: 1, ease: [0.22, 1, 0.36, 1] },
                y: { duration: 10, repeat: Infinity, ease: "easeInOut" },
                scale: { duration: 10, repeat: Infinity, ease: "easeInOut" },
                rotate: { duration: 12, repeat: Infinity, ease: "easeInOut" },
              }}
              style={{ transformOrigin: "50% 55%", willChange: freezeMotion ? "auto" : "transform" }}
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
  const springX = useSpring(mx, { stiffness: 120, damping: 14, mass: 0.7 });
  const springY = useSpring(my, { stiffness: 120, damping: 14, mass: 0.7 });
  const rotateY = useTransform(springX, [-0.5, 0.5], [-14, 14]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [10, -10]);
  const reduceMotion = useReducedMotion();
  const freezeMotion = Boolean(reduceMotion);

  return (
    <div
      className="philosophy-phone-stage"
      role="img"
      aria-label={tr("ماکت ثابتِ مدل چگالی با مقادیر پیش‌فرض: جرم ۱۲۰ گرم، حجم ۱۵۰ سانتی‌متر مکعب و چگالی ۰٫۸ گرم بر سانتی‌متر مکعب؛ در مدل آب با چگالی مرجع ۱ گرم بر سانتی‌متر مکعب، نمونه شناور است.", "Static density-model mock-up at its default values: mass 120 g, volume 150 cm³, and density 0.8 g/cm³. It floats in the model's water reference of 1 g/cm³.")}
      onPointerMove={(event) => {
        if (freezeMotion || event.pointerType !== "mouse") return;
        const bounds = event.currentTarget.getBoundingClientRect();
        mx.set((event.clientX - bounds.left) / bounds.width - 0.5);
        my.set((event.clientY - bounds.top) / bounds.height - 0.5);
      }}
      onPointerLeave={() => { mx.set(0); my.set(0); }}
    >
      <span className="phone-halo" aria-hidden="true" />
      <mComponent.div
        initial={freezeMotion ? false : { opacity: 0, y: 40, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: freezeMotion ? 0 : 1, delay: freezeMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        <mComponent.div
          className="phone-float"
          style={{ rotateY: freezeMotion ? 0 : rotateY, rotateX: freezeMotion ? 0 : rotateX, transformStyle: "preserve-3d" }}
          animate={freezeMotion ? { y: 0 } : { y: [0, -10, 0] }}
          transition={{ duration: 6, repeat: freezeMotion ? 0 : Infinity, ease: "easeInOut" }}
        >
          <div className="philosophy-phone-shell">
            <div className="phone-camera" aria-hidden="true" />
            <div className="philosophy-phone-screen" dir={isEnglish() ? "ltr" : "rtl"}>
              <div className="phone-status-row">
                <span>{tr("فیزیک (۱) · تجربی", "Physics (1) · Science track")}</span>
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
                <div><small>{tr("چگالی", "Density")}</small><strong>0.8 g/cm³</strong></div>
                <div><small dir="auto">{tr("آب: چگالی مرجع ۱ g/cm³", "Water reference: 1 g/cm³")}</small><strong>{tr("شناور", "Floating")}</strong></div>
              </div>
              <div className="phone-bottom-nav" dir="ltr"><b>ρ = m / V</b><span>120 g / 150 cm³</span></div>
            </div>
          </div>
        </mComponent.div>
      </mComponent.div>
      <mComponent.span className="phone-float-chip phone-chip-formula" dir="ltr" animate={freezeMotion ? { y: 0 } : { y: [0, -8, 0] }} transition={{ duration: 5, repeat: freezeMotion ? 0 : Infinity, ease: "easeInOut", delay: 0.4 }}><b aria-hidden="true">↗</b> ρ = m / V</mComponent.span>
      <mComponent.span className="phone-float-chip phone-chip-offline" animate={freezeMotion ? { y: 0 } : { y: [0, 8, 0] }} transition={{ duration: 6, repeat: freezeMotion ? 0 : Infinity, ease: "easeInOut" }}><b aria-hidden="true">◌</b> {tr("بستهٔ آفلاین", "Offline package")}</mComponent.span>
    </div>
  );
}

function FormulaMarquee() {
  return (
    <div className="formula-strip" dir="ltr" role="region" tabIndex={0} aria-label={tr("فرمول‌های فیزیک", "Physics formulas")}>
      <div className="marquee">
        <div className="marquee-track">
          {[false, true].map((duplicate) => (
            <div className="marquee-group" aria-hidden={duplicate || undefined} key={duplicate ? "copy" : "source"}>
              {formulas.map((formula, index) => (
                <div key={`${formula}-${index}`} className="formula-item">
                  <span>{formula}</span><i aria-hidden="true" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  const links = [
    [gradePath(10), tr("شروع سریع · دهم", "Start here · Grade 10")],
    [pathFor("formulas"), tr("فرمول‌ها", "Formulas")],
    [gradePath(12), tr("فصل‌های دوازدهم", "Grade 12 chapters")],
    [pathFor("resources"), tr("کد کتاب‌ها", "Textbook codes")],
    [pathFor("resources"), tr("دریافت آفلاین", "Offline download")],
    [pathFor("about"), tr("ریشه‌های بصری", "Visual heritage")],
    [pathFor("about"), tr("دربارهٔ پروژه", "About the project")],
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
              <HeritageColonnade />
              <WaveField />
              <div className="philosophy-art-stage" dir="ltr">
                <BiruniPortrait />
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
                  "ابزاری تعاملی برای مرور فیزیک پایه‌های دهم تا دوازدهم؛ با نقشهٔ فصل‌ها، مدل‌های فیزیکی و یک آزمون عمومی کوتاه.",
                  "An interactive physics resource for grades 10–12, with chapter maps, physics models, and one short general quiz."
                )}
              </p>
              <div className="philosophy-actions">
                <a href={pathFor("resources")} className="philosophy-primary-action">
                  {tr("مشاهدهٔ دریافت‌های نسخهٔ ", "View downloads for ")}{faDigits(VERSION)}
                  <ArrowLeft aria-hidden="true" className={isEnglish() ? "rotate-180" : ""} />
                </a>
                <a href={pathFor("laboratory")} className="philosophy-secondary-action">
                  {tr("آزمایشگاه تعاملی", "Interactive lab")}
                </a>
              </div>
              <nav className="philosophy-quick-links" aria-label={tr("پیوندهای سریع", "Quick links")}>
                {links.map(([href, label]) => <a href={href} key={`${href}-${label}`}>{label}</a>)}
              </nav>
              <dl className="philosophy-stats">
                {[
                  [26, tr("عنوان در نقشهٔ فصل", "chapter-map entries")],
                  [88, tr("پیش‌نمایش در ZIP رسمی", "previews in the official ZIP")],
                  [11, tr("فعالیت تعاملی", "interactive activities")],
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
    </>
  );
}
