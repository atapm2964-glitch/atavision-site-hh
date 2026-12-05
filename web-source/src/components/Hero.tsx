import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowLeft, Check, Sparkles, WifiOff, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Counter } from "./ui";
import { faDigits, formulas, VERSION } from "../data";

const HERO_INTRO = "فیزیک را فقط نخوان؛ کشفش کن.";

function useTypewriter(text: string) {
  const [displayed, setDisplayed] = useState(text);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let interval: number | undefined;
    let index = 0;
    const delay = window.setTimeout(() => {
      setDisplayed("");
      interval = window.setInterval(() => {
        index += 1;
        setDisplayed(text.slice(0, index));
        if (index >= text.length && interval !== undefined) window.clearInterval(interval);
      }, 48);
    }, 450);

    return () => {
      window.clearTimeout(delay);
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, [text]);

  return displayed;
}

/* ---------- Interactive wave-interference dot field ---------- */
function WaveField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gap = 30;
    const mouse = { x: -9999, y: -9999, on: false };
    let w = 0,
      h = 0,
      raf = 0,
      visible = true;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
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
      if (!reduce && visible) raf = requestAnimationFrame(draw);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    };

    resize();
    if (!reduce) start();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !reduce) start();
    });
    io.observe(canvas);

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.on = mouse.y >= 0 && mouse.y <= r.height;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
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
        initial={false}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="relative"
      >
        <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
          {/* Device */}
          <div
            className="gborder relative h-[500px] w-[250px] rounded-[2.6rem] border p-2.5 shadow-2xl shadow-brand-500/30"
            style={{ background: "var(--card-solid)", borderColor: "var(--border)" }}
            dir="rtl"
          >
            <div className="absolute left-1/2 top-3.5 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-black/80" />
            <div className="relative flex h-full flex-col overflow-hidden rounded-[2.1rem] bg-gradient-to-b from-[#12183a] to-[#0a0e24] p-4 pt-10 text-white">
              <div className="flex items-center justify-between text-[10px] text-white/60">
                <span>فیزیک (۱) · تجربی</span>
                <span dir="ltr">v{VERSION}</span>
              </div>
              <div className="mt-3 text-lg font-extrabold">مدل چگالی</div>

              {/* mini sim */}
              <div className="relative mt-3 h-40 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-cyan-400/35 to-indigo-500/35">
                  <svg className="absolute -top-2 left-0 w-full" height="10" viewBox="0 0 120 10" preserveAspectRatio="none">
                    <path d="M0 5 Q 10 0 20 5 T 40 5 T 60 5 T 80 5 T 100 5 T 120 5" fill="none" stroke="rgba(103,232,249,.9)" strokeWidth="1.6" strokeDasharray="60 60" className="animate-wave-move" />
                  </svg>
                </div>
                <div className="animate-bob absolute left-1/2 top-[52px] h-12 w-12 -translate-x-1/2 rounded-lg bg-gradient-to-br from-violet-400 to-indigo-600 shadow-xl">
                  <span className="flex h-full items-center justify-center text-[11px] font-bold">۰٫۸</span>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-xl bg-white/[0.06] p-2">
                  <div className="text-[9px] text-white/50">چگالی</div>
                  <div className="text-base font-extrabold text-cyan-300">۰٫۸</div>
                </div>
                <div className="rounded-xl bg-white/[0.06] p-2">
                  <div className="text-[9px] text-white/50">وضعیت</div>
                  <div className="text-base font-extrabold text-indigo-300">شناور</div>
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
                <span className="font-bold text-cyan-300">فصل‌ها</span>
                <span>تمرین</span>
                <span>آزمون</span>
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
          <span dir="ltr">F = m · a</span>
        </motion.div>
        <motion.div
          style={{ translateZ: 90 }}
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className={chip + " -left-14 top-48"}
        >
          <WifiOff className="h-4 w-4 text-accent-400" />
          آفلاین
        </motion.div>
        <motion.div
          style={{ translateZ: 60 }}
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className={chip + " -right-10 bottom-20"}
        >
          <Check className="h-4 w-4 text-emerald-400" />
          تمرین حل شد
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
  const intro = useTypewriter(HERO_INTRO);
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
      <section id="top" className="relative overflow-hidden pb-16 pt-32 md:flex md:min-h-svh md:items-center md:pb-16 md:pt-24">
        <WaveField />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 lg:grid-cols-[1.1fr_1fr]">
          <motion.div variants={container} initial={false} animate="show">
            <motion.div variants={item} className="card gborder mb-7 inline-flex items-center gap-2.5 rounded-full py-1.5 pe-4 ps-2 text-xs font-semibold">
              <span className="flex items-center gap-1 rounded-full bg-gradient-to-l from-brand-600 to-accent-500 px-2.5 py-1 text-[11px] font-bold text-white">
                <Sparkles className="h-3 w-3" /> جدید
              </span>
              <span>
                نسخهٔ <span dir="ltr">{faDigits(VERSION)}</span> · حساب کاربری لازم نیست
              </span>
            </motion.div>

            <motion.p
              variants={item}
              className="mb-3 min-h-6 text-sm font-bold tracking-wide text-accent-400"
            >
              <span className="sr-only">{HERO_INTRO}</span>
              <span aria-hidden="true">{intro}</span>
              <span aria-hidden="true" className="typewriter-cursor ms-1 inline-block h-4 w-[2px] align-middle bg-accent-400" />
            </motion.p>

            <motion.h1 variants={item} className="text-[clamp(2.4rem,6.2vw,4.6rem)] font-black leading-[1.28] tracking-tight">
              فیزیک دهم تا دوازدهم
              <br />
              <span className="gradient-text">با تمرین و آزمون</span>
            </motion.h1>

            <motion.p variants={item} className="muted mt-7 max-w-xl text-lg leading-9">
              فصل‌های علوم تجربی و ریاضی‌فیزیک، تمرین‌ها و ابزار مطالعه در یک برنامهٔ تعاملی. بخش‌های آموزشی پس از دریافت فایل‌های لازم آفلاین اجرا می‌شوند.
            </motion.p>

            <motion.div variants={item} className="mt-9 flex flex-wrap gap-3">
              <a href="#download" className="btn-primary group inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-bold">
                دریافت نسخهٔ {faDigits(VERSION)}
                <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
              </a>
              <a href="#lab" className="card inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-bold hover:-translate-y-0.5">
                امتحان آزمایشگاه
              </a>
            </motion.div>

            <motion.dl variants={item} className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t pt-8 hairline">
              {[
                [26, "فصل آموزشی"],
                [88, "تصویر اصلی"],
                [4, "پلتفرم"],
              ].map(([n, l]) => (
                <div key={l}>
                  <dt className="gradient-text text-4xl font-black">
                    <Counter to={n as number} />
                  </dt>
                  <dd className="muted mt-1 text-xs font-medium">{l}</dd>
                </div>
              ))}
            </motion.dl>
          </motion.div>

          <Phone />
        </div>
      </section>
      <FormulaMarquee />
    </>
  );
}
