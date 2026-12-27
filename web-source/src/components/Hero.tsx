import { m as mComponent, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { lazy, Suspense, useEffect, useRef, type CSSProperties } from "react";
import biruniPortrait from "../assets/al-biruni-illustration.webp";
import { ArrowLeft, Sparkles } from "lucide-react";
import { HeritageColonnade } from "./Heritage";
import PhoneMockup from "./PhoneMockup";
import { Counter } from "./ui";
import { formulas } from "../data";
import { gradePath, pathFor } from "../routing";
import { isEnglish, tr } from "../utils/i18n";
import { getMediaQueryList, subscribeMediaQuery } from "../utils/media";
import { isDoomsdayEdition } from "../utils/doomsday";
import { useElementVisibility } from "../utils/use-element-visibility";
import { useRafPointerMove } from "../utils/use-raf-pointer-move";

const DoomsdaySplash = lazy(() => Promise.all([
  import("./DoomsdaySplash"),
  import("../doomsday.css"),
]).then(([module]) => module));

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
    const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1 : 1.5);
    const gap = lite ? 48 : 36;
    const pointer = { x: -9999, y: -9999, active: false };
    let width = 0, height = 0, raf = 0, visible = true, pageVisible = !document.hidden;
    let lastDraw = Number.NEGATIVE_INFINITY;
    let points: { x: number; y: number; sin1: number; cos1: number; sin2: number; cos2: number; hue: number }[] = [];
    const rebuildPoints = () => {
      const sx1 = width * 0.28, sy1 = height * 0.4;
      const sx2 = width * 0.82, sy2 = height * 0.68;
      points = [];
      for (let y = gap / 2; y < height; y += gap) {
        for (let x = gap / 2; x < width; x += gap) {
          const phase1 = Math.hypot(x - sx1, y - sy1) / 36;
          const phase2 = Math.hypot(x - sx2, y - sy2) / 44;
          points.push({
            x,
            y,
            sin1: Math.sin(phase1),
            cos1: Math.cos(phase1),
            sin2: Math.sin(phase2),
            cos2: Math.cos(phase2),
            hue: 82 + (x / Math.max(width, 1)) * 30,
          });
        }
      }
    };
    const draw = (time: number) => {
      if (lite && !staticFrame && time - lastDraw < 1000 / 30) {
        if (visible && pageVisible) raf = requestAnimationFrame(draw);
        return;
      }
      lastDraw = time;
      context.clearRect(0, 0, width, height);
      const t = staticFrame ? 900 : time;
      const phase1 = t / 1000 * 1.7;
      const phase2 = t / 1000 * 1.3;
      const sinPhase1 = Math.sin(phase1), cosPhase1 = Math.cos(phase1);
      const sinPhase2 = Math.sin(phase2), cosPhase2 = Math.cos(phase2);
      const darkTheme = document.documentElement.classList.contains("dark");
      for (const point of points) {
        const wave = ((point.sin1 * cosPhase1 - point.cos1 * sinPhase1)
          + (point.sin2 * cosPhase2 - point.cos2 * sinPhase2)) / 2;
        const boost = pointer.active ? Math.max(0, 1 - Math.hypot(point.x - pointer.x, point.y - pointer.y) / 170) : 0;
        const radius = 1 + (wave + 1) * 0.95 + boost * 2.6;
        const alpha = 0.1 + (wave + 1) * 0.24 + boost * 0.55;
        context.fillStyle = `hsla(${point.hue}, ${darkTheme ? 34 : 25}%, ${darkTheme ? 68 : 38}%, ${Math.min(alpha, 0.78)})`;
        context.beginPath();
        context.arc(point.x, point.y, radius, 0, Math.PI * 2);
        context.fill();
      }
      if (!staticFrame && visible && pageVisible) raf = requestAnimationFrame(draw);
    };
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildPoints();
      if (staticFrame) draw(900);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      if (!staticFrame && visible && pageVisible) raf = requestAnimationFrame(draw);
    };
    const onVisibilityChange = () => {
      pageVisible = !document.hidden;
      if (pageVisible) start();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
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
      pointer.x = event.offsetX;
      pointer.y = event.offsetY;
      pointer.active = pointer.x >= 0 && pointer.x <= width && pointer.y >= 0 && pointer.y <= height;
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
    document.addEventListener("visibilitychange", onVisibilityChange);
    const unsubscribeMotionPreference = subscribeMediaQuery(motionPreference, onMotionPreferenceChange);
    return () => {
      cancelAnimationFrame(raf);
      unsubscribeMotionPreference();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);
  return <canvas ref={canvasRef} aria-hidden="true" className="philosophy-wave-field" />;
}

function BiruniPortrait({ active }: { active: boolean }) {
  const reduceMotion = useReducedMotion();
  const freezeMotion = Boolean(reduceMotion || !active);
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
  const { onPointerMove, cancelPending } = useRafPointerMove<HTMLDivElement>(!freezeMotion, (target, clientX, clientY) => {
    const bounds = target.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (clientY - bounds.top) / bounds.height));
    pointerX.set(x - 0.5);
    pointerY.set(y - 0.5);
    target.style.setProperty("--light-x", `${(x * 100).toFixed(1)}%`);
    target.style.setProperty("--light-y", `${(y * 100).toFixed(1)}%`);
  });

  return (
    <div
      className="biruni-artwork"
      role="img"
      aria-label={tr("تصویرسازی تفسیری از ابوریحان بیرونی، دانشمند ایرانی؛ چهره بازآفرینی هنری است", "An interpretive illustration of Abu Rayhan al-Biruni, an Iranian scholar; this is not a verified historical likeness")}
      onPointerMove={onPointerMove}
      onPointerLeave={(event) => {
        cancelPending();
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
              width={384}
              height={476}
              alt=""
              aria-hidden="true"
              draggable={false}
              loading="eager"
              fetchPriority="high"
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
  const { ref: heroRef, isVisible: heroVisible } = useElementVisibility<HTMLElement>("80px");
  const links = [
    [gradePath(10), tr("شروع سریع · دهم", "Start here · Grade 10")],
    [pathFor("formulas"), tr("فرمول‌ها", "Formulas")],
    [gradePath(12), tr("فصل‌های دوازدهم", "Grade 12 chapters")],
    [pathFor("resources"), tr("کد کتاب‌ها", "Textbook codes")],
    ["#download", tr("دریافت برنامه", "Get the apps")],
    [`${pathFor("home")}#heritage`, tr("میراث ایرانی", "Iranian heritage")],
    [pathFor("about"), tr("دربارهٔ پروژه", "About the project")],
  ];

  if (isDoomsdayEdition()) {
    return <Suspense fallback={<div className="doomsday-splash" role="status">{tr("نسخهٔ ویژه در حال بارگذاری است…", "Loading the special edition…")}</div>}><DoomsdaySplash /><FormulaMarquee /></Suspense>;
  }

  return (
    <>
      <section id="top" ref={heroRef} className={`philosophy-hero-section${heroVisible ? "" : " is-offscreen"}`}>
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
                <BiruniPortrait active={heroVisible} />
                <PhoneMockup />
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
                <a href="#download" className="philosophy-primary-action">
                  {tr("مشاهدهٔ گزینه‌های دریافت", "See download options")}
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
