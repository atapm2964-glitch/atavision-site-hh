import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowLeft, Check, Sparkles, WifiOff, Zap } from "lucide-react";
import { useEffect, useRef } from "react";
import { Counter } from "./ui";
import { formulas, VERSION } from "../data";
import { isEnglish, tr } from "../utils/i18n";

/* ---------- Interactive wave-interference dot field ---------- */
function WaveField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let dpr = 1;
    const motionPreference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let reduce = motionPreference?.matches ?? false;
    const gap = 30;
    const mouse = { x: -9999, y: -9999, on: false };
    let w = 0,
      h = 0,
      raf = 0,
      pageVisible = !document.hidden,
      canvasVisible = typeof IntersectionObserver === "undefined";

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 640 ? 1.5 : 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduce) draw(900);
    };

    const draw = (t: number) => {
      const dark = document.documentElement.classList.contains("dark");
      const time = t / 1000;
      ctx.clearRect(0, 0, w, h);
      const s1x = w * 0.28, s1y = h * 0.4;
      const s2x = w * 0.82, s2y = h * 0.68;
      for (let y = gap / 2; y < h; y += gap) {
        for (let x = gap / 2; x < w; x += gap) {
          const a = (Math.sin(Math.hypot(x - s1x, y - s1y) / 36 - time * 1.7) + Math.sin(Math.hypot(x - s2x, y - s2y) / 44 - time * 1.3)) / 2;
          const boost = mouse.on ? Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / 170) : 0;
          const r = 1 + (a + 1) * 0.95 + boost * 2.6;
          const alpha = 0.1 + (a + 1) * 0.24 + boost * 0.55;
          const hue = 240 - (x / w) * 62;
          ctx.fillStyle = `hsla(${hue},${dark ? 88 : 72}%,${dark ? 70 : 46}%,${Math.min(alpha, 0.95)})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, 6.2832);
          ctx.fill();
        }
      }
      if (!reduce && pageVisible && canvasVisible) raf = requestAnimationFrame(draw);
    };

    const start = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      if (!reduce && pageVisible && canvasVisible) raf = window.requestAnimationFrame(draw);
    };
    const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
      reduce = event.matches;
      if (reduce) {
        if (raf) window.cancelAnimationFrame(raf);
        raf = 0;
        draw(900);
      } else {
        start();
      }
    };

    resize();
    start();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
    ro?.observe(canvas);
    const io = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      canvasVisible = entry.isIntersecting;
      if (canvasVisible) start();
      else if (raf) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io?.observe(canvas);
    window.addEventListener("resize", resize, { passive: true });
    const onVisibilityChange = () => {
      pageVisible = !document.hidden;
      if (pageVisible) start();
      else if (raf) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    motionPreference?.addEventListener?.("change", onMotionPreferenceChange);

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.on = mouse.y >= 0 && mouse.y <= r.height;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      motionPreference?.removeEventListener?.("change", onMotionPreferenceChange);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{
        maskImage: "radial-gradient(ellipse 80% 75% at 50% 40%, #000 30%, transparent 78%)",
        WebkitMaskImage: "radial-gradient(ellipse 80% 75% at 50% 40%, #000 30%, transparent 78%)",
      }}
    />
  );
}

/* ---------- Phone mockup with 3D tilt ---------- */
function Phone() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 120, damping: 14 });
  const sy = useSpring(my, { stiffness: 120, damping: 14 });
  const rotY = useTransform(sx, [-0.5, 0.5], [-14, 14]);
  const rotX = useTransform(sy, [-0.5, 0.5], [10, -10]);

  const chip =
    "card absolute flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-bold shadow-2xl shadow-black/20";

  return (
    <div
      className="relative mx-auto flex h-[560px] w-full max-w-md items-center justify-center [perspective:1200px]"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      <div className="absolute h-72 w-72 rounded-full bg-gradient-to-br from-brand-500/40 to-accent-500/40 blur-[90px]" />

      <motion.div
        style={{ rotateY: rotY, rotateX: rotX, transformStyle: "preserve-3d" }}
        initial={{ opacity: 0, y: 40, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="relative"
      >
        <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
          {/* Device */}
          <div
            className="gborder relative h-[500px] w-[250px] rounded-[2.6rem] border p-2.5 shadow-2xl shadow-brand-500/30"
            style={{ background: "var(--card-solid)", borderColor: "var(--border)" }}
            dir={isEnglish() ? "ltr" : "rtl"}
          >
            <div className="absolute left-1/2 top-3.5 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-black/80" />
            <div className="relative flex h-full flex-col overflow-hidden rounded-[2.1rem] bg-gradient-to-b from-[#12183a] to-[#0a0e24] p-4 pt-10 text-white">
              <div className="flex items-center justify-between text-[10px] text-white/60">
                <span>{tr("فیزیک (۱) · تجربی", "Physics (1) · Experimental")}</span>
                <span dir="ltr">v{VERSION}</span>
              </div>
              <div className="mt-3 text-lg font-extrabold">{tr("مدل چگالی", "Density model")}</div>

              {/* mini sim */}
              <div className="relative mt-3 h-40 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-cyan-400/35 to-indigo-500/35">
                  <svg className="absolute -top-2 left-0 w-full" height="10" viewBox="0 0 120 10" preserveAspectRatio="none">
                    <path d="M0 5 Q 10 0 20 5 T 40 5 T 60 5 T 80 5 T 100 5 T 120 5" fill="none" stroke="rgba(103,232,249,.9)" strokeWidth="1.6" strokeDasharray="60 60" className="animate-wave-move" />
                  </svg>
                </div>
                <div className="animate-bob absolute left-1/2 top-[52px] h-12 w-12 -translate-x-1/2 rounded-lg bg-gradient-to-br from-violet-400 to-indigo-600 shadow-xl">
                  <span className="flex h-full items-center justify-center text-[11px] font-bold">{tr("۰٫۸", "0.8")}</span>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-xl bg-white/[0.06] p-2">
                  <div className="text-[9px] text-white/50">{tr("چگالی", "Density")}</div>
                  <div className="text-base font-extrabold text-cyan-300">{tr("۰٫۸", "0.8")}</div>
                </div>
                <div className="rounded-xl bg-white/[0.06] p-2">
                  <div className="text-[9px] text-white/50">{tr("وضعیت", "Status")}</div>
                  <div className="text-base font-extrabold text-indigo-300">{tr("شناور", "Floating")}</div>
                </div>
              </div>

              <div className="mt-3 space-y-2.5">
                {[62, 38].map((p, i) => (
                  <div key={i} className="h-1.5 rounded-full bg-white/10" dir="ltr">
                    <div className={i ? "h-full rounded-full bg-cyan-400" : "h-full rounded-full bg-indigo-400"} style={{ width: `${p}%` }} />
                  </div>
                ))}
              </div>

              <div className="mt-auto flex justify-around rounded-2xl bg-white/[0.06] py-2.5 text-[10px] text-white/60">
                <span className="font-bold text-cyan-300">{tr("فصل‌ها", "Chapters")}</span>
                <span>{tr("تمرین", "Practice")}</span>
                <span>{tr("آزمون", "Quiz")}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* floating chips */}
        <motion.div
          style={{ translateZ: 70 }}
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
          className={chip + " -right-12 top-16"}
        >
          <Zap className="h-4 w-4 text-amber-400" />
          <span dir="ltr">F = 24 N</span>
        </motion.div>
        <motion.div
          style={{ translateZ: 90 }}
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className={chip + " -left-14 top-48"}
        >
          <WifiOff className="h-4 w-4 text-accent-400" />
          {tr("آفلاین", "Offline")}
        </motion.div>
        <motion.div
          style={{ translateZ: 60 }}
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className={chip + " -right-10 bottom-20"}
        >
          <Check className="h-4 w-4 text-emerald-400" />
          {tr("تمرین حل شد", "Practice complete")}
        </motion.div>
      </motion.div>
    </div>
  );
}

function FormulaMarquee() {
  const items = [...formulas, ...formulas];
  return (
    <div
      className="relative overflow-hidden border-y py-5 hairline"
      dir="ltr"
      style={{
        maskImage: "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)",
        WebkitMaskImage: "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)",
      }}
    >
      <div className="marquee">
        {items.map((f, i) => (
          <div key={i} className="flex shrink-0 items-center gap-8 pr-8">
            <span className="muted font-mono text-lg font-semibold tracking-wide">{f}</span>
            <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-br from-brand-500 to-accent-400" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Hero() {
  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.11, delayChildren: 0.1 } },
  };
  const item = {
    hidden: { opacity: 0, y: 26, filter: "blur(8px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] as const } },
  };

  return (
    <>
      <section id="top" className="hero-cinematic relative isolate min-h-[100svh] overflow-hidden">
        <div aria-hidden className="hero-cinematic-glow pointer-events-none absolute inset-0" />
        <WaveField />
        <div aria-hidden className="hero-equation hero-equation-one" dir="ltr">F = ma</div>
        <div aria-hidden className="hero-equation hero-equation-two" dir="ltr">ρ = m / V</div>

        <div className="relative mx-auto grid min-h-[100svh] max-w-6xl items-end gap-8 px-5 pb-12 pt-32 sm:px-8 md:items-center md:pb-16 lg:grid-cols-[1.08fr_0.92fr] lg:px-10 lg:py-28">
          <motion.div variants={container} initial="hidden" animate="show" className="relative z-10 max-w-2xl">
            <motion.div variants={item} className="hero-version-chip mb-7 inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-cyan-200" />
                <span dir="ltr">ATAVISION</span>
              </span>
              <span aria-hidden className="text-white/35">·</span>
              <span>{tr("پایه‌های دهم تا دوازدهم", "Grades 10–12")}</span>
              <span aria-hidden className="text-white/35">·</span>
              <span dir="ltr">v{VERSION}</span>
            </motion.div>

            <motion.p variants={item} className="hero-blurred-intro mb-4" aria-hidden="true">
              {tr("فیزیک تعاملی؛ ببین و تجربه کن", "Interactive physics; see it and explore it")}
            </motion.p>

            <motion.h1 variants={item} className={`max-w-3xl text-[clamp(2.5rem,7.5vw,6.2rem)] font-medium leading-[1.03] text-white ${isEnglish() ? "tracking-[-0.055em]" : "tracking-normal"}`}>
              {tr("فیزیک دهم تا دوازدهم،", "Physics for grades 10–12,")}
              <br />
              <span className="text-white/65">{tr("تعاملی و قابل لمس.", "made interactive.")}</span>
            </motion.h1>

            <motion.p variants={item} className="hero-type-line mt-6 max-w-2xl text-[clamp(1.15rem,3.2vw,1.8rem)] leading-relaxed text-white/90">
              <span className="hero-type-reveal" dir={isEnglish() ? "ltr" : "rtl"}>
                {tr("فرمول‌ها را فقط نخوان؛ تجربه‌شان کن.", "Don't just read the formula. Explore it.")}
              </span>
              <span className="hero-type-cursor ms-1" aria-hidden="true" />
            </motion.p>

            <motion.p variants={item} className="mt-5 max-w-xl text-sm leading-7 text-white/60 sm:text-base sm:leading-8">
              {tr("مدل‌های فیزیک، فصل‌ها و آزمون‌های کوتاه در یک تجربهٔ تعاملی؛ بدون نیاز به حساب کاربری.", "Interactive physics models, chapters, and quick quizzes—without an account.")}
            </motion.p>

            <motion.div variants={item} className="mt-8 flex max-w-2xl flex-wrap gap-2.5">
              <a href="#lab" className="hero-pill hero-pill-primary">
                {tr("آزمایشگاه را ببین", "Explore the lab")}
                <ArrowLeft className={`h-4 w-4 ${isEnglish() ? "rotate-180" : ""}`} />
              </a>
              <a href="#chapters" className="hero-pill hero-pill-outline">
                {tr("مرور فصل‌ها", "Browse chapters")}
              </a>
              <a href="#download" className="hero-pill hero-pill-outline">
                {tr("دریافت برنامهٔ آفلاین", "Get the offline app")}
              </a>
            </motion.div>

            <motion.dl variants={item} className="mt-10 grid max-w-lg grid-cols-3 gap-5 border-t border-white/20 pt-6 sm:mt-12 sm:gap-8 sm:pt-7">
              {[
                [26, tr("فصل آموزشی", "chapters")],
                [88, tr("پیش‌نمایش تصویری", "image previews")],
                [4, tr("پلتفرم", "platforms")],
              ].map(([n, label]) => (
                <div key={label}>
                  <dt className="text-3xl font-medium tracking-tight text-white sm:text-4xl">
                    <Counter to={n as number} />
                  </dt>
                  <dd className="mt-1 text-xs font-medium leading-5 text-white/55 sm:text-sm">{label}</dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>

          <div className="relative z-[1] hidden lg:block">
            <Phone />
          </div>
        </div>
      </section>
      <FormulaMarquee />
    </>
  );
}
