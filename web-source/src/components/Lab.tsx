import { m as mComponent, AnimatePresence } from "motion/react";
import { CircleHelp, RotateCcw, Pause, Play, ArrowLeftRight } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "../utils/cn";
import CopyButton from "./CopyButton";
import { fa } from "../data";
import { isEnglish, tr } from "../utils/i18n";
import { ElectricityIcon, ForceIcon, MeasurementIcon, MotionIcon, OpticsIcon, QuizIcon, WaveIcon, EightfoldLattice, ColumnFrieze } from "./HeritageAssets";
import { HeritageMark } from "./Heritage";
import { getMediaQueryList, matchesMediaQuery, subscribeMediaQuery } from "../utils/media";

/* ---------- shared bits ---------- */
function useTime(speed = 1) {
  const [t, setT] = useState(0);
  const [paused, setPaused] = useState(false);
  const [systemReducedMotion, setSystemReducedMotion] = useState(() =>
    matchesMediaQuery("(prefers-reduced-motion: reduce)")
    || document.documentElement.classList.contains("performance-lite")
  );
  const elapsedRef = useRef(0);
  const stageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const motionPreference = getMediaQueryList("(prefers-reduced-motion: reduce)");
    const performanceLite = document.documentElement.classList.contains("performance-lite");
    let reducedMotion = (motionPreference?.matches ?? false) || performanceLite;
    if (reducedMotion) {
      elapsedRef.current = 0.8;
      setT(0.8);
    }

    let raf = 0;
    let lastFrame = 0;
    let lastCommit = 0;
    let pageVisible = !document.hidden;
    let stageVisible = typeof IntersectionObserver === "undefined";
    const frame = (now: number) => {
      if (lastFrame) elapsedRef.current += (now - lastFrame) * speed;
      lastFrame = now;
      if (now - lastCommit >= 1000 / 30) {
        setT(elapsedRef.current / 1000);
        lastCommit = now;
      }
      raf = window.requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf && !reducedMotion && !paused && pageVisible && stageVisible) {
        lastFrame = 0;
        raf = window.requestAnimationFrame(frame);
      }
    };
    const stop = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      lastFrame = 0;
    };
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      stageVisible = entry.isIntersecting;
      if (stageVisible) start();
      else stop();
    }, { rootMargin: "80px" });
    if (stageRef.current) observer?.observe(stageRef.current);
    const onVisibilityChange = () => {
      pageVisible = !document.hidden;
      if (pageVisible) start();
      else stop();
    };
    const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches || performanceLite;
      setSystemReducedMotion(reducedMotion);
      if (reducedMotion) {
        stop();
        elapsedRef.current = 0.8;
        setT(0.8);
      } else {
        start();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    const unsubscribeMotionPreference = subscribeMediaQuery(motionPreference, onMotionPreferenceChange);
    start();
    return () => {
      stop();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      unsubscribeMotionPreference();
    };
  }, [paused, speed]);
  return { t, stageRef, paused, setPaused, systemReducedMotion };
}

function AnimationControls({
  paused,
  speed,
  onPausedChange,
  onSpeedChange,
}: {
  paused: boolean;
  speed: number;
  onPausedChange: (paused: boolean) => void;
  onSpeedChange: (speed: number) => void;
}) {
  const speeds = [
    { value: 0.5, label: tr("۰٫۵×", "0.5×") },
    { value: 1, label: tr("۱×", "1×") },
    { value: 1.5, label: tr("۱٫۵×", "1.5×") },
  ];

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="muted text-xs font-semibold">{tr("سرعت نمایش", "Playback speed")}</span>
        <div role="group" aria-label={tr("سرعت پویانمایی", "Animation speed")} className="card flex items-center gap-1 rounded-xl p-1" dir="ltr">
          {speeds.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={speed === option.value}
              onClick={() => onSpeedChange(option.value)}
              className={cn("rounded-lg px-2.5 py-1.5 text-xs font-bold transition", speed === option.value ? "bg-brand-600 text-white shadow-sm" : "muted hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-300")}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => onPausedChange(!paused)}
        aria-pressed={paused}
        aria-label={paused ? tr("ادامهٔ پویانمایی", "Resume animation") : tr("توقف پویانمایی", "Pause animation")}
        className="card inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition hover:-translate-y-0.5 hover:text-brand-600 dark:hover:text-brand-300"
      >
        {paused ? <Play aria-hidden="true" className="h-3.5 w-3.5" /> : <Pause aria-hidden="true" className="h-3.5 w-3.5" />}
        {paused ? tr("ادامهٔ حرکت", "Resume motion") : tr("توقف حرکت", "Pause motion")}
      </button>
      <p className="muted basis-full text-[11px]">{tr("سرعت پخش فقط حرکت نمودار را تغییر می‌دهد، نه مقدارهای فیزیکی.", "Playback speed affects only the animation, not the physics values.")}</p>
    </div>
  );
}

function ResetButton({ onReset, disabled = false }: { onReset: () => void; disabled?: boolean }) {
  return (
    <button type="button" onClick={onReset} disabled={disabled} className="muted inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition hover:bg-brand-500/10 hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-current dark:hover:text-accent-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500">
      <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
      {tr("بازگرداندن مقدارهای آغازین", "Restore default values")}
    </button>
  );
}

function Slider({
  label,
  unit,
  value,
  min,
  max,
  step = 1,
  digits = 1,
  onChange,
}: {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  digits?: number;
  onChange: (v: number) => void;
}) {
  const p = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <div className="mb-2.5 flex items-center justify-between text-sm">
        <span className="muted font-medium">{label}</span>
        <span className="rounded-lg bg-brand-500/15 px-2.5 py-1 text-xs font-bold text-brand-600 dark:text-brand-300">
          {fa(value, digits)} <span dir="ltr">{unit}</span>
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ ["--p" as string]: `${p}%` }}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        aria-valuetext={`${fa(value, digits)} ${unit}`}
      />
    </label>
  );
}

function Stat({ label, value, unit, tone = "brand" }: { label: string; value: string; unit: string; tone?: "brand" | "accent" }) {
  return (
    <div className="card rounded-2xl p-4 text-center">
      <div className="muted text-xs font-medium">{label}</div>
      <AnimatePresence initial={false}>
        <mComponent.div
          key={value}
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -10, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={cn(
            "mt-1 text-2xl font-black",
            tone === "accent" ? "text-accent-600 dark:text-accent-400" : "text-brand-600 dark:text-brand-300"
          )}
        >
          {value}
        </mComponent.div>
      </AnimatePresence>
      <div className="muted mt-0.5 text-[11px]" dir="ltr">
        {unit}
      </div>
    </div>
  );
}

function Stage({ children, className, padding = "p-4" }: { children: ReactNode; className?: string; padding?: string }) {
  return (
    <div
      className={cn("gborder relative overflow-hidden rounded-3xl border hairline", padding, className)}
      style={{ background: "color-mix(in srgb, var(--bg) 55%, transparent)" }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage: "radial-gradient(var(--border) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}

function Formula({ children }: { children: ReactNode }) {
  return (
    <p className="muted rounded-xl border border-dashed p-3 text-center font-mono text-sm hairline" dir="ltr">
      {children}
    </p>
  );
}

/* ---------- 1. Density ---------- */
function Density() {
  const [speed, setSpeed] = useState(1);
  const { t, stageRef, paused, setPaused, systemReducedMotion } = useTime(speed);
  const [m, setM] = useState(120);
  const [v, setV] = useState(150);
  const rho = m / v;
  const floats = rho < 1;
  const neutralBuoyancy = rho === 1;
  const side = 36 + Math.cbrt(v / 500) * 64;
  const tankH = 250;
  const waterTop = 80;
  const blockTop = rho <= 1 ? waterTop + side * rho - side : tankH - side - 6;
  const colorMix = Math.round(48 + Math.min(1, rho / 5) * 28);
  const buoyancyBob = floats && !systemReducedMotion ? Math.sin(t * 2 * Math.PI) * 2.5 : 0;

  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div className="space-y-6">
        <div className="flex justify-end"><ResetButton disabled={m === 120 && v === 150} onReset={() => { setM(120); setV(150); setPaused(false); setSpeed(1); }} /></div>
        <Slider label={tr("جرم", "Mass")} unit="g" value={m} min={10} max={500} step={5} digits={0} onChange={setM} />
        <Slider label={tr("حجم", "Volume")} unit="cm³" value={v} min={10} max={500} step={5} digits={0} onChange={setV} />
        <div className="grid grid-cols-2 gap-3">
          <Stat label={tr("چگالی", "Density")} value={fa(rho, 2)} unit="g/cm³" />
          <Stat label={tr("در آب", "In water")} value={floats ? tr("شناور", "Floating") : neutralBuoyancy ? tr("شناوری خنثی", "Neutrally buoyant") : tr("غوطه‌ور", "Sinking")} unit={floats ? "ρ < ρ water" : neutralBuoyancy ? "ρ = ρ water" : "ρ > ρ water"} tone="accent" />
        </div>
        <Formula>ρ = m / V = {fa(m, 0)} / {fa(v, 0)} = {fa(rho, 2)}</Formula>
        <p className="muted text-xs leading-6">{tr("وضعیت نمونه با چگالی مرجع ۱ g/cm³ برای آب سنجیده می‌شود: چگالی کمتر یعنی شناوری، چگالی بیشتر یعنی فرورفتن و برابری چگالی‌ها یعنی شناوری خنثی. تغییر چگالی آب با دما در نظر گرفته نشده است.", "The sample is compared with a reference water density of 1 g/cm³: a lower density means it floats, a higher density means it sinks, and equal densities mean neutral buoyancy. Temperature-related changes in water density are not modeled.")}</p>
      </div>
      <div ref={stageRef}>
      <Stage>
        {!systemReducedMotion && <AnimationControls paused={paused} speed={speed} onPausedChange={setPaused} onSpeedChange={setSpeed} />}
        <div className="relative mx-auto w-full max-w-xs overflow-hidden rounded-b-3xl border-x-4 border-b-4 border-brand-400/40" style={{ height: tankH }}>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-b from-accent-400/40 to-brand-500/45" style={{ height: tankH - waterTop }}>
            <svg className="absolute -top-2 left-0 w-full" height="10" viewBox="0 0 200 10" preserveAspectRatio="none">
              <mComponent.path d="M0 5 Q 12 0 25 5 T 50 5 T 75 5 T 100 5 T 125 5 T 150 5 T 175 5 T 200 5" fill="none" stroke="var(--color-accent-400)" strokeWidth="2" strokeDasharray="60 60" strokeDashoffset={systemReducedMotion ? 0 : -t * 40} />
            </svg>
            {[18, 46, 70, 86].map((l, i) => {
              const duration = 3 + i * 0.7;
              const progress = systemReducedMotion ? 0 : (t / duration + i * 0.17) % 1;
              return <span
                key={i}
                aria-hidden="true"
                className="absolute h-1.5 w-1.5 rounded-full bg-white/50"
                style={{ left: `${l}%`, bottom: `${8 + progress * 135}px`, opacity: systemReducedMotion ? 0.35 : Math.sin(Math.PI * progress) * 0.8 }}
              />;
            })}
          </div>
          <mComponent.div
            className="absolute inset-x-0 flex justify-center"
            animate={{ top: blockTop }}
            transition={{ type: "spring", stiffness: 90, damping: 14 }}
          >
            <mComponent.div
              animate={{ width: side, height: side }}
              transition={{ type: "spring", stiffness: 90, damping: 14 }}
              className="flex items-center justify-center rounded-xl text-sm font-black text-white shadow-2xl"
              style={{ backgroundColor: "var(--color-brand-700)", background: `linear-gradient(135deg, color-mix(in srgb, var(--color-brand-500) ${colorMix}%, var(--color-brand-700)), var(--color-brand-600))`, transform: `translateY(${buoyancyBob}px)` }}
            >
              {fa(rho, 1)}
            </mComponent.div>
          </mComponent.div>
        </div>
      </Stage>
      </div>
    </div>
  );
}

/* ---------- 2. Coulomb ---------- */
function Coulomb() {
  const [speed, setSpeed] = useState(1);
  const { t, stageRef, paused, setPaused, systemReducedMotion } = useTime(speed);
  const [q1, setQ1] = useState(6);
  const [q2, setQ2] = useState(-4);
  const [r, setR] = useState(24);
  const F = (8.99e9 * Math.abs(q1 * q2) * 1e-12) / Math.pow(r / 100, 2);
  const neutral = q1 === 0 || q2 === 0;
  const attract = q1 * q2 < 0;
  const d = 80 + r * 6.4;
  const x1 = 300 - d / 2;
  const x2 = 300 + d / 2;
  const rad = (q: number) => 18 + Math.abs(q) * 1.5;
  const arrow = Math.min(46, 14 + Math.log10(F + 1) * 12);
  const color = (q: number) => q > 0
    ? ["var(--color-success)", "color-mix(in srgb, var(--color-success) 72%, var(--text))"]
    : q < 0
      ? ["var(--color-warning)", "color-mix(in srgb, var(--color-warning) 68%, var(--bg))"]
      : ["var(--muted)", "var(--text-secondary)"];
  const sign = (q: number) => (q > 0 ? "+" : q < 0 ? "−" : "0");
  const fTxt = F >= 1000 ? fa(F / 1000, 2) : fa(F, 2);

  const charges = [
    { x: x1, q: q1, dir: attract ? 1 : -1, id: "a" },
    { x: x2, q: q2, dir: attract ? -1 : 1, id: "b" },
  ];
  const vectorPhase = systemReducedMotion ? 0.5 : (t % 1.8) / 1.8;

  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div className="space-y-6">
        <div className="flex justify-end"><ResetButton disabled={q1 === 6 && q2 === -4 && r === 24} onReset={() => { setQ1(6); setQ2(-4); setR(24); setPaused(false); setSpeed(1); }} /></div>
        <Slider label={tr("بار اول (q₁)", "Charge 1 (q₁)")} unit="μC" value={q1} min={-10} max={10} digits={0} onChange={setQ1} />
        <Slider label={tr("بار دوم (q₂)", "Charge 2 (q₂)")} unit="μC" value={q2} min={-10} max={10} digits={0} onChange={setQ2} />
        <Slider label={tr("فاصله (r)", "Distance (r)")} unit="cm" value={r} min={5} max={50} digits={0} onChange={setR} />
        <div className="grid grid-cols-2 gap-3">
          <Stat label={tr("اندازهٔ نیرو", "Force magnitude")} value={neutral ? fa(0, 0) : fTxt} unit={F >= 1000 ? "kN" : "N"} />
          <Stat label={tr("نوع نیرو", "Force type")} value={neutral ? "—" : attract ? tr("جاذبه", "Attraction") : tr("دافعه", "Repulsion")} unit="F = k|q₁q₂| / r²" tone="accent" />
        </div>
        <p className="muted text-xs leading-6">{tr("مدل، دو بار نقطه‌ای در خلأ و ثابت کولن k = 8.99×10⁹ N·m²/C² را فرض می‌کند. نقطه‌های متحرک فقط جهت بردار نیرو را نشان می‌دهند؛ مسیرشان جریان بار نیست.", "This model assumes two point charges in vacuum and uses k = 8.99×10⁹ N·m²/C². Moving markers indicate force-vector direction; they do not represent charge flow.")}</p>
      </div>
      <div ref={stageRef}>
      <Stage>
        {!systemReducedMotion && <AnimationControls paused={paused} speed={speed} onPausedChange={setPaused} onSpeedChange={setSpeed} />}
        <svg viewBox="0 0 600 240" className="w-full" role="img" aria-label={tr("نمودار نیروی کولن بین دو بار", "Coulomb force diagram between two charges")}>
          <defs>
            {[0, 1, 2].map((i) => {
              const c = i === 0 ? color(1) : i === 1 ? color(-1) : color(0);
              return (
                <radialGradient key={i} id={`cg${i}`} cx="35%" cy="30%">
                  <stop offset="0" stopColor={c[0]} />
                  <stop offset="1" stopColor={c[1]} />
                </radialGradient>
              );
            })}
            <marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="var(--color-brand-400)" />
            </marker>
          </defs>
          <mComponent.line animate={{ x1, x2 }} y1="195" y2="195" stroke="currentColor" strokeOpacity=".4" strokeDasharray="4 5" className="text-brand-400" />
          <mComponent.text animate={{ x: 300 }} y="222" textAnchor="middle" className="fill-current text-[13px] font-bold text-brand-500" direction="ltr">
            r = {fa(r, 0)} cm
          </mComponent.text>
          {charges.map((c) => {
            const g = c.q > 0 ? 0 : c.q < 0 ? 1 : 2;
            return (
              <g key={c.id}>
                {!neutral && (
                  <mComponent.g animate={{ x: c.x }} transition={{ type: "spring", stiffness: 120, damping: 18 }}>
                    <mComponent.line
                      animate={{ x2: c.dir * (rad(c.q) + arrow) }}
                      x1={c.dir * (rad(c.q) + 6)}
                      y1="110"
                      y2="110"
                      stroke="var(--color-brand-400)"
                      strokeWidth="5"
                      strokeLinecap="round"
                      markerEnd="url(#ah)"
                    />
                  </mComponent.g>
                )}
                <mComponent.g animate={{ x: c.x }} transition={{ type: "spring", stiffness: 120, damping: 18 }}>
                  {c.q !== 0 && (
                    <circle className="physics-pulse" cy="110" r={rad(c.q)} fill="none" stroke={color(c.q)[0]} strokeOpacity=".5" style={{ animation: "pulse-ring 2.2s ease-out infinite", transformOrigin: "center", transformBox: "fill-box" }} />
                  )}
                  <mComponent.circle cy="110" animate={{ r: rad(c.q) }} fill={`url(#cg${g})`} />
                  <text y="119" textAnchor="middle" className="fill-white text-[28px] font-black">
                    {sign(c.q)}
                  </text>
                </mComponent.g>
              </g>
            );
          })}
          {!systemReducedMotion && !neutral && charges.map((charge) => {
            const travel = rad(charge.q) + 12 + vectorPhase * arrow;
            return <circle key={`force-marker-${charge.id}`} cx={charge.x + charge.dir * travel} cy="110" r="4.5" fill="var(--color-accent-400)" stroke="var(--bg)" strokeWidth="2" />;
          })}
        </svg>
      </Stage>
      </div>
    </div>
  );
}

/* ---------- 3. Newton ---------- */
function NewtonLane({ name, mass, acceleration, force, relativeForce, position, grad }: {
  name: string;
  mass: number;
  acceleration: number;
  force: number;
  relativeForce: number;
  position: number;
  grad: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs">
        <span className="font-bold">{name}</span>
        <span className="muted" dir="ltr">
          {fa(mass, 0)}kg · {fa(acceleration, 0)}m/s² → <b className="text-current">{fa(force, 0)} N</b>
        </span>
      </div>
      <div className="relative h-14 rounded-xl border hairline" dir="ltr" style={{ background: "var(--card)" }}>
        <div className="absolute inset-x-3 bottom-2 h-px bg-current opacity-20" />
        <div className="absolute bottom-[9px] top-2 ps-3" style={{ left: `calc(${position}% * 0.82)` }}>
          <div className={cn("flex h-full items-center justify-center rounded-md bg-gradient-to-br px-2 text-[10px] font-black text-white shadow-lg", grad)} style={{ minWidth: 22 + mass * 1.2 }}>
            {fa(mass, 0)}
          </div>
        </div>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full" style={{ background: "var(--border)" }} dir="ltr">
        <mComponent.div className={cn("h-full rounded-full bg-gradient-to-r", grad)} animate={{ width: `${relativeForce * 100}%` }} transition={{ type: "spring", stiffness: 100, damping: 18 }} />
      </div>
    </div>
  );
}

// Keep the frame clock inside the visualization so physics controls stay idle between input changes.
function NewtonVisualization({ mA, aA, mB, aB, fA, fB, max, winner }: {
  mA: number;
  aA: number;
  mB: number;
  aB: number;
  fA: number;
  fB: number;
  max: number;
  winner: string;
}) {
  const [speed, setSpeed] = useState(1);
  const { t, stageRef, paused, setPaused, systemReducedMotion } = useTime(speed);
  const tau = t % 4.5;
  const pos = (a: number) => Math.min(100, ((0.5 * a * tau * tau) / (0.5 * 20 * 4.5 * 4.5)) * 100 * 1.15);



  return (
    <div ref={stageRef}>
      <Stage className="space-y-5">
        {!systemReducedMotion && <AnimationControls paused={paused} speed={speed} onPausedChange={setPaused} onSpeedChange={setSpeed} />}
        <div className="text-center">
          <div className="muted text-sm font-medium">{tr("نیروی خالصِ کدام سامانه بیشتر است؟", "Which system has the greater net force?")}</div>
          <div className="gradient-text mt-1 text-4xl font-black">{winner}</div>
          <div className="muted mt-1 font-mono text-xs" dir="ltr">F = m · a</div>
        </div>
        <NewtonLane name={tr("سامانهٔ A", "System A")} mass={mA} acceleration={aA} force={fA} relativeForce={fA / max} position={pos(aA)} grad="from-brand-600 to-brand-300" />
        <NewtonLane name={tr("سامانهٔ B", "System B")} mass={mB} acceleration={aB} force={fB} relativeForce={fB / max} position={pos(aB)} grad="from-accent-600 to-accent-300" />
        <p className="muted text-xs leading-6">{tr("هر دو حرکت از سکون و با شتاب ثابت مدل شده‌اند؛ جایگاه روی نوار برای نمایش نرمال‌سازی شده و فاصلهٔ واقعی نیست.", "Both motions start from rest with constant acceleration. Positions are normalized for display and are not to scale.")}</p>
      </Stage>
    </div>
  );
}

function Newton() {
  const [mA, setMA] = useState(12);
  const [aA, setAA] = useState(3);
  const [mB, setMB] = useState(5);
  const [aB, setAB] = useState(8);
  const fA = mA * aA;
  const fB = mB * aB;
  const max = Math.max(fA, fB, 1);
  const winner = fA === fB ? tr("برابر", "Equal") : fA > fB ? tr("سامانهٔ A", "System A") : tr("سامانهٔ B", "System B");

  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div className="space-y-4">
        <div className="flex justify-end"><ResetButton disabled={mA === 12 && aA === 3 && mB === 5 && aB === 8} onReset={() => { setMA(12); setAA(3); setMB(5); setAB(8); }} /></div>
        <div className="card space-y-4 rounded-2xl p-4">
          <div className="text-sm font-black text-brand-600 dark:text-brand-300">{tr("سامانهٔ A", "System A")}</div>
          <Slider label={tr("جرم", "Mass")} unit="kg" value={mA} min={1} max={30} digits={0} onChange={setMA} />
          <Slider label={tr("شتاب", "Acceleration")} unit="m/s²" value={aA} min={1} max={20} digits={0} onChange={setAA} />
        </div>
        <div className="card space-y-4 rounded-2xl p-4">
          <div className="text-sm font-black text-accent-600 dark:text-accent-400">{tr("سامانهٔ B", "System B")}</div>
          <Slider label={tr("جرم", "Mass")} unit="kg" value={mB} min={1} max={30} digits={0} onChange={setMB} />
          <Slider label={tr("شتاب", "Acceleration")} unit="m/s²" value={aB} min={1} max={20} digits={0} onChange={setAB} />
        </div>
      </div>
      <NewtonVisualization mA={mA} aA={aA} mB={mB} aB={aB} fA={fA} fB={fB} max={max} winner={winner} />
    </div>
  );
}

/* ---------- 4. Projectile motion ---------- */
function Projectile() {
  const [speed, setSpeed] = useState(25);
  const [animationSpeed, setAnimationSpeed] = useState(1);
  const { t, stageRef, paused, setPaused, systemReducedMotion } = useTime(animationSpeed);
  const [angle, setAngle] = useState(45);
  const radians = angle * Math.PI / 180;
  const gravity = 9.81;
  const flightTime = 2 * speed * Math.sin(radians) / gravity;
  const range = speed ** 2 * Math.sin(2 * radians) / gravity;
  const peak = (speed * Math.sin(radians)) ** 2 / (2 * gravity);
  const chartMaxRange = 170;
  const chartMaxHeight = 85;
  const landingX = 60 + range / chartMaxRange * 480;
  const peakX = (60 + landingX) / 2;
  const peakY = 210 - peak / chartMaxHeight * 160;
  const trajectory = Array.from({ length: 41 }, (_, index) => {
    const progress = index / 40;
    const x = 60 + range * progress / chartMaxRange * 480;
    const height = 4 * peak * progress * (1 - progress);
    const y = 210 - height / chartMaxHeight * 160;
    return `${index === 0 ? "M" : "L"}${x} ${y}`;
  }).join(" ");
  const animationTime = systemReducedMotion ? flightTime / 2 : t % flightTime;
  const progress = Math.min(1, animationTime / flightTime);
  const projectileHeight = speed * Math.sin(radians) * animationTime - 0.5 * gravity * animationTime ** 2;
  const projectileX = 60 + range * progress / chartMaxRange * 480;
  const projectileY = 210 - Math.max(0, projectileHeight) / chartMaxHeight * 160;

  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div className="space-y-6">
        <div className="flex justify-end"><ResetButton disabled={speed === 25 && angle === 45} onReset={() => { setSpeed(25); setAngle(45); setPaused(false); setAnimationSpeed(1); }} /></div>
        <Slider label={tr("تندی آغازین", "Launch speed")} unit="m/s" value={speed} min={5} max={40} digits={0} onChange={setSpeed} />
        <Slider label={tr("زاویهٔ پرتاب", "Launch angle")} unit="°" value={angle} min={15} max={75} digits={0} onChange={setAngle} />
        <div className="grid grid-cols-3 gap-2">
          <Stat label={tr("برد افقی", "Range")} value={fa(range, 1)} unit="m" />
          <Stat label={tr("اوج مسیر", "Peak height")} value={fa(peak, 1)} unit="m" tone="accent" />
          <Stat label={tr("زمان پرواز", "Flight time")} value={fa(flightTime, 2)} unit="s" />
        </div>
        <Formula>R = v₀² sin(2θ) / g　 ·　 H = v₀² sin²(θ) / 2g</Formula>
        <p className="muted text-xs leading-6">{tr("مدل ایده‌آل با g = 9.81 m/s² است: مقاومت هوا نادیده گرفته شده و پرتابه در همان ارتفاع آغازین فرود می‌آید.", "Idealized model with g = 9.81 m/s²: air resistance is ignored and the projectile lands at its launch height.")}</p>
      </div>
      <div ref={stageRef}>
      <Stage>
        {!systemReducedMotion && <AnimationControls paused={paused} speed={animationSpeed} onPausedChange={setPaused} onSpeedChange={setAnimationSpeed} />}
        <svg viewBox="0 0 600 250" className="w-full" role="img" aria-label={tr(`مسیر پرتابه با زاویهٔ ${fa(angle, 0)} درجه؛ برد ${fa(range, 1)} متر و بیشینه‌ارتفاع ${fa(peak, 1)} متر`, `Projectile path at ${fa(angle, 0)} degrees; range ${fa(range, 1)} metres and peak height ${fa(peak, 1)} metres`)}>
          <defs>
            <linearGradient id="projectile-gradient" x1="0" x2="1">
              <stop offset="0" stopColor="var(--color-brand-500)" />
              <stop offset="1" stopColor="var(--color-brand-400)" />
            </linearGradient>
          </defs>
          <line x1="45" x2="560" y1="210" y2="210" stroke="currentColor" strokeOpacity=".28" strokeWidth="2" />
          <line x1="60" x2="60" y1="30" y2="215" stroke="currentColor" strokeOpacity=".2" strokeDasharray="4 6" />
          <path d={trajectory} fill="none" stroke="url(#projectile-gradient)" strokeWidth="14" strokeOpacity=".16" strokeLinecap="round" />
          <path d={trajectory} fill="none" stroke="url(#projectile-gradient)" strokeWidth="4" strokeLinecap="round" />
          <circle cx={projectileX} cy={projectileY} r="7" fill="var(--color-accent-400)" stroke="var(--bg)" strokeWidth="3" aria-hidden="true" />
          <line x1={peakX} x2={peakX} y1={peakY} y2="210" stroke="var(--color-brand-400)" strokeOpacity=".7" strokeDasharray="5 5" />
          <circle cx={peakX} cy={peakY} r="7" fill="var(--color-brand-400)" />
          <circle cx="60" cy="210" r="6" fill="var(--color-brand-500)" />
          <circle cx={landingX} cy="210" r="6" fill="var(--color-accent-500)" />
          <text x={peakX} y={Math.max(24, peakY - 16)} textAnchor="middle" className="fill-current text-sm font-bold">H = {fa(peak, 1)} m</text>
          <text x={(60 + landingX) / 2} y="238" textAnchor="middle" className="fill-current text-sm font-bold">R = {fa(range, 1)} m</text>
          <text x="60" y="236" textAnchor="middle" className="fill-current text-xs">0</text>
        </svg>
      </Stage>
      </div>
    </div>
  );
}

/* ---------- 5. Wave ---------- */
function WaveGraph({ amplitude, wavelength, frequency }: { amplitude: number; wavelength: number; frequency: number }) {
  const [speed, setSpeed] = useState(1);
  const { t, stageRef, paused, setPaused, systemReducedMotion } = useTime(speed);
  const middle = 120;
  const pixelsPerCm = 6;
  const points: string[] = [];
  for (let x = 0; x <= 600; x += 4) {
    const y = middle - amplitude * 10 * Math.sin(2 * Math.PI * (x / (wavelength * pixelsPerCm) - frequency * t));
    points.push(`${x === 0 ? "M" : "L"}${x} ${y.toFixed(1)}`);
  }
  const path = points.join(" ");
  const buoyY = middle - amplitude * 10 * Math.sin(2 * Math.PI * (300 / (wavelength * pixelsPerCm) - frequency * t));

  return (
    <div ref={stageRef}>
      <Stage>
        {!systemReducedMotion && <AnimationControls paused={paused} speed={speed} onPausedChange={setPaused} onSpeedChange={setSpeed} />}
        <svg viewBox="0 0 600 240" className="w-full" role="img" aria-label={tr("موج سینوسی", "Sine wave")}>
          <defs>
            <linearGradient id="wg" x1="0" x2="1">
              <stop offset="0" stopColor="var(--color-brand-500)" />
              <stop offset=".5" stopColor="var(--color-brand-400)" />
              <stop offset="1" stopColor="var(--color-brand-400)" />
            </linearGradient>
          </defs>
          <line x1="0" x2="600" y1={middle} y2={middle} stroke="currentColor" strokeOpacity=".25" strokeDasharray="4 6" />
          <path d={path} fill="none" stroke="url(#wg)" strokeWidth="10" strokeOpacity=".2" strokeLinecap="round" />
          <path d={path} fill="none" stroke="url(#wg)" strokeWidth="4" strokeLinecap="round" />
          <line x1="300" x2="300" y1={middle} y2={buoyY} stroke="var(--color-brand-400)" strokeWidth="2" strokeDasharray="3 3" />
          <circle cx="300" cy={buoyY} r="10" fill="var(--color-brand-400)" />
          <circle cx="300" cy={buoyY} r="16" fill="none" stroke="var(--color-brand-400)" strokeOpacity=".4" />
          <g transform={`translate(40 ${middle + 105})`} className="text-brand-500">
            <line x1="0" x2={wavelength * pixelsPerCm} y1="0" y2="0" stroke="currentColor" strokeWidth="2" />
            <line x1="0" x2="0" y1="-6" y2="6" stroke="currentColor" strokeWidth="2" />
            <line x1={wavelength * pixelsPerCm} x2={wavelength * pixelsPerCm} y1="-6" y2="6" stroke="currentColor" strokeWidth="2" />
            <text x={(wavelength * pixelsPerCm) / 2} y="-10" textAnchor="middle" className="fill-current text-[13px] font-bold">λ</text>
          </g>
        </svg>
      </Stage>
    </div>
  );
}

function Wave() {
  const [amplitude, setAmplitude] = useState(5);
  const [wavelength, setWavelength] = useState(30);
  const [frequency, setFrequency] = useState(1);
  const speed = wavelength * frequency;

  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div className="space-y-6">
        <div className="flex justify-end"><ResetButton disabled={amplitude === 5 && wavelength === 30 && frequency === 1} onReset={() => { setAmplitude(5); setWavelength(30); setFrequency(1); }} /></div>
        <Slider label={tr("دامنه (A)", "Amplitude (A)")} unit="cm" value={amplitude} min={1} max={10} step={0.5} onChange={setAmplitude} />
        <Slider label={tr("طول موج (λ)", "Wavelength (λ)")} unit="cm" value={wavelength} min={10} max={60} digits={0} onChange={setWavelength} />
        <Slider label={tr("بسامد (f)", "Frequency (f)")} unit="Hz" value={frequency} min={0.25} max={3} step={0.25} digits={2} onChange={setFrequency} />
        <div className="grid grid-cols-2 gap-3">
          <Stat label={tr("تندی موج", "Wave speed")} value={fa(speed, 1)} unit="cm/s" />
          <Stat label={tr("دوره (T)", "Period (T)")} value={fa(1 / frequency, 2)} unit="s" tone="accent" />
        </div>
        <Formula>v = λ · f = {fa(wavelength, 0)} × {fa(frequency, 2)} = {fa(speed, 1)}</Formula>
      </div>
      <WaveGraph amplitude={amplitude} wavelength={wavelength} frequency={frequency} />
    </div>
  );
}

/* ---------- Mathematical demonstration: rotational symmetry ---------- */
function SymmetryDemo() {
  const performanceLite = document.documentElement.classList.contains("performance-lite");
  const [angle, setAngle] = useState(20);
  const [reflected, setReflected] = useState(false);
  const remainder = angle % 45;
  const alignmentError = Math.min(remainder, 45 - remainder);
  const isAligned = alignmentError === 0;
  const petal = "M160 54C169 68 177 80 177 91C177 103 169 113 160 119C151 113 143 103 143 91C143 80 151 68 160 54Z";
  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div className="space-y-6">
        <div className="flex justify-end"><ResetButton disabled={angle === 20 && !reflected} onReset={() => { setAngle(20); setReflected(false); }} /></div>
        <Slider label={tr("زاویهٔ چرخش", "Rotation angle")} unit="°" value={angle} min={0} max={360} step={1} digits={0} onChange={setAngle} />
        <label className="lab-toggle-row">
          <input type="checkbox" checked={reflected} onChange={(event) => setReflected(event.target.checked)} />
          <span>{tr("بازتاب نسبت به محور عمودی", "Reflect across the vertical axis")}</span>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <Stat label={tr("نظم چرخشی", "Rotational order")} value="8" unit="45° / step" />
          <Stat label={tr("خطای هم‌پوشانی", "Alignment offset")} value={fa(alignmentError, 0)} unit="°" tone="accent" />
        </div>
        <Formula>Δθ = min(θ mod 45°, 45° − (θ mod 45°))</Formula>
        <p className="muted text-sm leading-7" role="status" aria-live="polite">
          {isAligned
            ? tr("در این زاویه، نقشِ هشت‌پَر با دورانِ یکی از گام‌های ۴۵ درجه بر خودش منطبق می‌شود.", "At this angle, the eight-part rosette maps onto itself by an integer 45° rotation.")
            : tr(`این نقش در نزدیک‌ترین گامِ ۴۵ درجه، ${fa(alignmentError, 0)} درجه جابه‌جایی دارد؛ انطباق کامل نیست.`, `The nearest 45° symmetry step is offset by ${fa(alignmentError, 0)}°; the outlines do not fully align.`)}
        </p>
        <p className="muted text-xs leading-6">{tr("نمایش ریاضیِ تقارن است، نه آزمایش فیزیکی. نقش، هندسهٔ معاصر عطاویژن است.", "A mathematical symmetry demonstration, not a physics experiment. The pattern is contemporary AtaVision geometry.")}</p>
      </div>
      <Stage className="geometry-demo-stage">
        <svg viewBox="0 0 320 260" className="mx-auto block w-full max-w-sm" role="img" aria-label={tr("دو خط‌نگارهٔ هشت‌پر برای مقایسهٔ دوران و بازتاب", "Two eight-part rosette outlines compare rotation and reflection")}>
          <circle cx="160" cy="130" r="92" fill="none" stroke="var(--heritage-bronze)" strokeOpacity=".22" strokeDasharray="3 7" />
          <g fill="none" stroke="var(--color-brand-500)" strokeOpacity=".3" strokeWidth="2">
            {Array.from({ length: 8 }, (_, index) => <path key={`reference-${index}`} d={petal} transform={`rotate(${index * 45} 160 130)`} />)}
          </g>
          <g transform={`translate(160 130) scale(${reflected ? -1 : 1} 1) translate(-160 -130)`} fill="color-mix(in srgb, var(--color-brand-500) 9%, transparent)" stroke="var(--heritage-bronze)" strokeWidth="2.2">
            <mComponent.g
              initial={false}
              transform={performanceLite ? `rotate(${angle} 160 130)` : undefined}
              animate={performanceLite ? undefined : { rotate: angle }}
              transition={{ type: "spring", stiffness: 90, damping: 16 }}
              style={{ transformBox: "view-box", transformOrigin: "160px 130px" }}
            >
              {Array.from({ length: 8 }, (_, index) => <path key={`active-${index}`} d={petal} transform={`rotate(${index * 45} 160 130)`} />)}
            </mComponent.g>
          </g>
          <circle cx="160" cy="130" r="4" fill="var(--color-brand-500)" />
          <path d="M160 28V232M58 130H262" stroke="var(--heritage-bronze)" strokeOpacity=".28" strokeDasharray="4 6" />
          <text x="160" y="250" textAnchor="middle" className="fill-current text-xs font-semibold">θ = {fa(angle, 0)}°</text>
        </svg>
      </Stage>
    </div>
  );
}

/* ---------- Optics demonstration: specular reflection at a plane mirror ---------- */
function OpticsReflection() {
  const [incidentAngle, setIncidentAngle] = useState(35);
  const [animationSpeed, setAnimationSpeed] = useState(1);
  const { t, stageRef, paused, setPaused, systemReducedMotion } = useTime(animationSpeed);
  const radians = incidentAngle * Math.PI / 180;
  const reach = 102;
  const hitX = 180;
  const mirrorY = 188;
  const dx = reach * Math.sin(radians);
  const dy = reach * Math.cos(radians);
  const incoming = { x: hitX - dx, y: mirrorY - dy };
  const outgoing = { x: hitX + dx, y: mirrorY - dy };
  const incidentBase = { x: hitX - 14 * Math.sin(radians), y: mirrorY - 14 * Math.cos(radians) };
  const incidentSide = { x: 5 * Math.cos(radians), y: -5 * Math.sin(radians) };
  const reflectedTip = { x: hitX + reach * .58 * Math.sin(radians), y: mirrorY - reach * .58 * Math.cos(radians) };
  const reflectedBase = { x: reflectedTip.x - 14 * Math.sin(radians), y: reflectedTip.y + 14 * Math.cos(radians) };
  const reflectedSide = { x: 5 * Math.cos(radians), y: 5 * Math.sin(radians) };
  const rayPhase = systemReducedMotion ? 0.5 : (t % 2.4) / 2.4;
  const incomingPulse = {
    x: incoming.x + (hitX - incoming.x) * Math.min(1, rayPhase * 2),
    y: incoming.y + (mirrorY - incoming.y) * Math.min(1, rayPhase * 2),
  };
  const reflectedProgress = Math.max(0, (rayPhase - 0.5) * 2);
  const reflectedPulse = {
    x: hitX + (outgoing.x - hitX) * reflectedProgress,
    y: mirrorY + (outgoing.y - mirrorY) * reflectedProgress,
  };
  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div className="space-y-6">
        <div className="flex justify-end"><ResetButton disabled={incidentAngle === 35} onReset={() => { setIncidentAngle(35); setPaused(false); setAnimationSpeed(1); }} /></div>
        <Slider label={tr("زاویهٔ تابش نسبت به خط عمود", "Incident angle from the normal")} unit="°" value={incidentAngle} min={10} max={70} step={1} digits={0} onChange={setIncidentAngle} />
        <div className="grid grid-cols-2 gap-3">
          <Stat label={tr("زاویهٔ تابش", "Angle of incidence")} value={fa(incidentAngle, 0)} unit="°" />
          <Stat label={tr("زاویهٔ بازتاب", "Angle of reflection")} value={fa(incidentAngle, 0)} unit="°" tone="accent" />
        </div>
        <Formula>θᵢ = θᵣ　　(measured from the normal)</Formula>
        <p className="muted text-sm leading-7">{tr(
          "در بازتاب آینه‌ای از سطح تخت، زاویهٔ تابش و بازتاب نسبت به خط عمود برابرند. نقطهٔ متحرک فقط مسیر هندسی پرتو را نشان می‌دهد؛ فوتون، شدت نور یا رفتار مواد را مدل نمی‌کند.",
          "For ideal specular reflection at a plane mirror, the incident and reflected angles are equal when measured from the normal. The moving marker only illustrates the geometric ray path; it does not model photons, intensity, or material behavior."
        )}</p>
      </div>
      <div ref={stageRef}>
      <Stage className="optics-demo-stage">
        {!systemReducedMotion && <AnimationControls paused={paused} speed={animationSpeed} onPausedChange={setPaused} onSpeedChange={setAnimationSpeed} />}
        <svg viewBox="0 0 360 250" className="mx-auto block w-full max-w-sm" role="img" aria-label={tr("پرتوی تابشی و بازتابی با زاویه‌های برابر نسبت به خط عمود بر آینه", "Incident and reflected rays with equal angles from the normal")}>
          <path d="M54 188H306" stroke="var(--heritage-bronze)" strokeWidth="5" strokeLinecap="round" />
          <path d="M65 199L82 188L65 177M295 199L278 188L295 177" fill="none" stroke="var(--heritage-bronze)" strokeWidth="2" />
          <path d={`M${incoming.x} ${incoming.y}L${hitX} ${mirrorY}`} stroke="var(--color-brand-500)" strokeWidth="4" strokeLinecap="round" />
          <path d={`M${hitX} ${mirrorY}L${outgoing.x} ${outgoing.y}`} stroke="var(--color-accent-400)" strokeWidth="4" strokeLinecap="round" />
          <path d={`M${incidentBase.x+incidentSide.x} ${incidentBase.y+incidentSide.y}L${hitX} ${mirrorY}L${incidentBase.x-incidentSide.x} ${incidentBase.y-incidentSide.y}`} fill="none" stroke="var(--color-brand-500)" strokeWidth="3" strokeLinejoin="round" />
          <path d={`M${reflectedBase.x+reflectedSide.x} ${reflectedBase.y+reflectedSide.y}L${reflectedTip.x} ${reflectedTip.y}L${reflectedBase.x-reflectedSide.x} ${reflectedBase.y-reflectedSide.y}`} fill="none" stroke="var(--color-accent-400)" strokeWidth="3" strokeLinejoin="round" />
          {rayPhase < 0.5
            ? <circle cx={incomingPulse.x} cy={incomingPulse.y} r="5" fill="var(--color-accent-400)" stroke="var(--bg)" strokeWidth="2" aria-hidden="true" />
            : <circle cx={reflectedPulse.x} cy={reflectedPulse.y} r="5" fill="var(--color-brand-400)" stroke="var(--bg)" strokeWidth="2" aria-hidden="true" />}
          <path d="M180 36V188" stroke="var(--muted)" strokeOpacity=".7" strokeDasharray="5 6" />
          <path d={`M180 160 A28 28 0 0 0 ${180-dx/reach*28} ${160-dy/reach*28}`} fill="none" stroke="var(--color-brand-500)" strokeWidth="2" />
          <path d={`M180 160 A28 28 0 0 1 ${180+dx/reach*28} ${160-dy/reach*28}`} fill="none" stroke="var(--color-accent-400)" strokeWidth="2" />
          <circle cx="180" cy="188" r="5" fill="var(--heritage-bronze)" />
          <text x="85" y="56" className="fill-current text-sm font-bold">θᵢ</text>
          <text x="260" y="56" className="fill-current text-sm font-bold">θᵣ</text>
          <text x="190" y="45" className="muted text-[11px]">{tr("خط عمود", "normal")}</text>
        </svg>
      </Stage>
      </div>
    </div>
  );
}

function Ohm() {
  const [animationSpeed, setAnimationSpeed] = useState(1);
  const { t, stageRef, paused, setPaused, systemReducedMotion } = useTime(animationSpeed);
  const [voltage, setVoltage] = useState(12);
  const [resistance, setResistance] = useState(6);
  const current = voltage / resistance;
  const power = voltage * current;
  const circuitPath = [[90, 107], [90, 55], [235, 55], [247, 40], [262, 70], [277, 40], [292, 70], [307, 40], [322, 70], [337, 40], [352, 70], [365, 55], [510, 55], [510, 185], [90, 185], [90, 132], [90, 107]] as const;
  const circuitSegments = circuitPath.slice(1).map((point, index) => {
    const start = circuitPath[index];
    return { start, end: point, length: Math.hypot(point[0] - start[0], point[1] - start[1]) };
  });
  const circuitLength = circuitSegments.reduce((sum, segment) => sum + segment.length, 0);
  const pointOnCircuit = (progress: number) => {
    let remaining = ((progress % 1) + 1) % 1 * circuitLength;
    for (const segment of circuitSegments) {
      if (remaining <= segment.length) {
        const ratio = remaining / segment.length;
        return {
          x: segment.start[0] + (segment.end[0] - segment.start[0]) * ratio,
          y: segment.start[1] + (segment.end[1] - segment.start[1]) * ratio,
        };
      }
      remaining -= segment.length;
    }
    return { x: 90, y: 107 };
  };
  const flowPhase = systemReducedMotion ? 0 : (t * (0.2 + current / 12 * 0.8)) % 1;

  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div className="space-y-6">
        <div className="flex justify-end"><ResetButton disabled={voltage === 12 && resistance === 6} onReset={() => { setVoltage(12); setResistance(6); setPaused(false); setAnimationSpeed(1); }} /></div>
        <Slider label={tr("ولتاژ", "Voltage")} unit="V" value={voltage} min={1} max={24} step={1} digits={0} onChange={setVoltage} />
        <Slider label={tr("مقاومت", "Resistance")} unit="Ω" value={resistance} min={2} max={48} step={2} digits={0} onChange={setResistance} />
        <div className="grid grid-cols-2 gap-3">
          <Stat label={tr("جریان", "Current")} value={fa(current, 2)} unit="A" />
          <Stat label={tr("توان", "Power")} value={fa(power, 2)} unit="W" tone="accent" />
        </div>
        <Formula>V = I · R　　P = V · I</Formula>
      </div>
      <div ref={stageRef}>
      <Stage padding="p-5">
        {!systemReducedMotion && <AnimationControls paused={paused} speed={animationSpeed} onPausedChange={setPaused} onSpeedChange={setAnimationSpeed} />}
        <svg viewBox="0 0 600 240" className="w-full" role="img" aria-label={tr("مدار ساده با باتری و مقاومت؛ ولتاژ و مقاومت قابل تنظیم‌اند", "Simple battery-and-resistor circuit; voltage and resistance are adjustable")}>
          <path d="M90 55H235 M365 55H510V185H90V145 M90 95V55" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="muted" />
          <path d="M235 55l12-15 15 30 15-30 15 30 15-30 15 30 15-15" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="text-brand-600 dark:text-accent-400" />
          <line x1="90" y1="95" x2="90" y2="145" stroke="currentColor" strokeWidth="5" className="text-accent-500" />
          <line x1="72" y1="107" x2="108" y2="107" stroke="currentColor" strokeWidth="5" className="text-accent-500" />
          <line x1="80" y1="132" x2="100" y2="132" stroke="currentColor" strokeWidth="5" className="text-accent-500" />
          <text x="300" y="28" textAnchor="middle" className="fill-current text-lg font-bold">R = {fa(resistance, 0)} Ω</text>
          <text x="40" y="126" textAnchor="middle" className="fill-current text-lg font-bold">{fa(voltage, 0)} V</text>
          <text x="485" y="125" textAnchor="middle" className="fill-current text-base font-bold">I = {fa(current, 2)} A</text>
          <path d="M425 55h44m-10-10 10 10-10 10" fill="none" stroke="currentColor" strokeWidth="3" className="text-brand-600 dark:text-accent-400" />
          {!systemReducedMotion && Array.from({ length: 5 }, (_, index) => {
            const point = pointOnCircuit(flowPhase + index / 5);
            return <circle key={`current-marker-${index}`} cx={point.x} cy={point.y} r="4" fill="var(--color-accent-400)" stroke="var(--bg)" strokeWidth="1.5" aria-hidden="true" />;
          })}
        </svg>
      </Stage>
      </div>
      <p className="muted text-sm leading-7 md:col-span-2">{tr("با ثابت‌بودن مقاومت، افزایش ولتاژ جریان را بیشتر می‌کند؛ با ثابت‌بودن ولتاژ، افزایش مقاومت جریان را کاهش می‌دهد. نقطه‌ها جهت قراردادی جریان را شماتیک نشان می‌دهند؛ سرعت و فاصلهٔ آن‌ها مقیاس فیزیکی ندارد.", "At fixed resistance, raising voltage increases current; at fixed voltage, raising resistance reduces current. The moving markers schematically show conventional current direction; their speed and spacing are not to scale.")}</p>
    </div>
  );
}

type QuantityUnit = { id: string; label: string; symbol: string; factor: number };
type Quantity = { id: string; label: string; units: QuantityUnit[] };
const quantities: Quantity[] = [
  { id: "length", label: tr("طول", "Length"), units: [{ id: "m", label: tr("متر", "metre"), symbol: "m", factor: 1 }, { id: "km", label: tr("کیلومتر", "kilometre"), symbol: "km", factor: 1000 }, { id: "cm", label: tr("سانتی‌متر", "centimetre"), symbol: "cm", factor: .01 }, { id: "mm", label: tr("میلی‌متر", "millimetre"), symbol: "mm", factor: .001 }] },
  { id: "mass", label: tr("جرم", "Mass"), units: [{ id: "kg", label: tr("کیلوگرم", "kilogram"), symbol: "kg", factor: 1 }, { id: "g", label: tr("گرم", "gram"), symbol: "g", factor: .001 }, { id: "mg", label: tr("میلی‌گرم", "milligram"), symbol: "mg", factor: .000001 }] },
  { id: "time", label: tr("زمان", "Time"), units: [{ id: "s", label: tr("ثانیه", "second"), symbol: "s", factor: 1 }, { id: "min", label: tr("دقیقه", "minute"), symbol: "min", factor: 60 }, { id: "h", label: tr("ساعت", "hour"), symbol: "h", factor: 3600 }] },
  { id: "speed", label: tr("تندی", "Speed"), units: [{ id: "ms", label: tr("متر بر ثانیه", "metres per second"), symbol: "m/s", factor: 1 }, { id: "kmh", label: tr("کیلومتر بر ساعت", "kilometres per hour"), symbol: "km/h", factor: 1 / 3.6 }] },
  { id: "volume", label: tr("حجم", "Volume"), units: [{ id: "m3", label: tr("متر مکعب", "cubic metre"), symbol: "m³", factor: 1 }, { id: "l", label: tr("لیتر", "litre"), symbol: "L", factor: .001 }, { id: "ml", label: tr("میلی‌لیتر", "millilitre"), symbol: "mL", factor: .000001 }] },
  { id: "energy", label: tr("انرژی", "Energy"), units: [{ id: "j", label: tr("ژول", "joule"), symbol: "J", factor: 1 }, { id: "kj", label: tr("کیلوژول", "kilojoule"), symbol: "kJ", factor: 1000 }, { id: "cal", label: tr("کالری کوچک", "small calorie"), symbol: "cal", factor: 4.184 }] },
  { id: "pressure", label: tr("فشار", "Pressure"), units: [{ id: "pa", label: tr("پاسکال", "pascal"), symbol: "Pa", factor: 1 }, { id: "kpa", label: tr("کیلوپاسکال", "kilopascal"), symbol: "kPa", factor: 1000 }, { id: "bar", label: tr("بار", "bar"), symbol: "bar", factor: 100000 }] },
];

function UnitConverter() {
  const [quantityId, setQuantityId] = useState("length");
  const [fromId, setFromId] = useState("m");
  const [toId, setToId] = useState("km");
  const [value, setValue] = useState("1");
  const quantity = quantities.find((item) => item.id === quantityId) ?? quantities[0];
  const from = quantity.units.find((unit) => unit.id === fromId) ?? quantity.units[0];
  const to = quantity.units.find((unit) => unit.id === toId) ?? quantity.units[1] ?? quantity.units[0];
  const parsedValue = value.trim() === "" ? Number.NaN : Number(value);
  const result = parsedValue * from.factor / to.factor;
  const validResult = Number.isFinite(parsedValue) && Number.isFinite(result);
  const conversionError = Number.isFinite(parsedValue)
    ? tr("نتیجهٔ تبدیل از محدودهٔ عددی بیرون است.", "This conversion exceeds the numeric range.")
    : tr("یک مقدار عددی معتبر وارد کن.", "Enter a valid number.");
  const selectClass = "card min-h-12 w-full rounded-xl border px-3 text-sm font-semibold hairline";

  const changeQuantity = (id: string) => {
    const next = quantities.find((item) => item.id === id) ?? quantities[0];
    setQuantityId(id);
    setFromId(next.units[0].id);
    setToId(next.units[1]?.id ?? next.units[0].id);
  };
  const swap = () => { setFromId(to.id); setToId(from.id); };

  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div className="space-y-5">
        <div className="flex justify-end"><ResetButton disabled={quantityId === "length" && fromId === "m" && toId === "km" && value === "1"} onReset={() => { setQuantityId("length"); setFromId("m"); setToId("km"); setValue("1"); }} /></div>
        <label className="block space-y-2 text-sm font-semibold"><span className="muted">{tr("کمیت فیزیکی", "Physical quantity")}</span><select className={selectClass} value={quantityId} onChange={(event) => changeQuantity(event.target.value)} aria-label={tr("انتخاب کمیت فیزیکی", "Choose a quantity")}>{quantities.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
        <label className="block space-y-2 text-sm font-semibold"><span className="muted">{tr("مقدار", "Amount")}</span><input className={selectClass} type="number" inputMode="decimal" step="any" value={value} onChange={(event) => setValue(event.target.value)} aria-label={tr("مقدار برای تبدیل", "Amount to convert")} aria-invalid={!validResult} aria-describedby={!validResult ? "unit-converter-error" : undefined} />{!validResult && <span id="unit-converter-error" className="block text-xs font-medium text-brand-600 dark:text-brand-300" role="status">{conversionError}</span>}</label>
        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
          <label className="block min-w-0 space-y-2 text-xs font-semibold"><span className="muted">{tr("از یکا", "From unit")}</span><select className={selectClass} value={from.id} onChange={(event) => setFromId(event.target.value)} aria-label={tr("یکای مبدأ", "Source unit")}>{quantity.units.map((unit) => <option key={unit.id} value={unit.id}>{unit.label} ({unit.symbol})</option>)}</select></label>
          <button type="button" onClick={swap} aria-label={tr("جابه‌جایی یکاهای مبدأ و مقصد", "Swap source and target units")} className="card mb-0.5 flex h-11 w-11 items-center justify-center rounded-xl transition hover:text-brand-600 dark:hover:text-accent-300"><ArrowLeftRight aria-hidden="true" className="h-4 w-4" /></button>
          <label className="block min-w-0 space-y-2 text-xs font-semibold"><span className="muted">{tr("به یکا", "To unit")}</span><select className={selectClass} value={to.id} onChange={(event) => setToId(event.target.value)} aria-label={tr("یکای مقصد", "Target unit")}>{quantity.units.map((unit) => <option key={unit.id} value={unit.id}>{unit.label} ({unit.symbol})</option>)}</select></label>
        </div>
        <p className="muted rounded-xl border border-dashed p-3 text-center text-xs leading-6 hairline">{tr("تبدیل بر پایهٔ یکاهای SI و ضریب تبدیل استاندارد انجام می‌شود.", "Conversions use SI base units and standard conversion factors.")}</p>
      </div>
      <Stage padding="p-6 md:p-8">
        <div className="text-center">
          <p className="muted text-sm">{tr("مقدار تبدیل‌شده", "Converted amount")}</p>
          <output className="mt-3 block break-words text-3xl font-black text-brand-600 dark:text-brand-300" aria-live="polite" dir="ltr">
            <AnimatePresence mode="wait" initial={false}>
              <mComponent.span key={validResult ? `${result}-${to.id}` : "invalid-conversion"} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
                {validResult ? <>{fa(result, 6)} <span className="text-xl">{to.symbol}</span></> : "—"}
              </mComponent.span>
            </AnimatePresence>
          </output>
          {validResult && <>
            <p className="muted mt-5 rounded-xl bg-brand-500/5 p-3 font-mono text-xs leading-6" dir="ltr">{fa(parsedValue, 6)} {from.symbol} × {fa(from.factor / to.factor, 8)} = {fa(result, 6)} {to.symbol}</p>
            <CopyButton value={`${result} ${to.symbol}`} label={tr("نتیجه", "result")} className="card mt-4 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold">{tr("کپی نتیجه", "Copy result")}</CopyButton>
          </> }
        </div>
      </Stage>
    </div>
  );
}

const gravities = [
  { id: "moon", label: tr("ماه", "Moon"), value: 1.62 },
  { id: "earth", label: tr("زمین", "Earth"), value: 9.81 },
  { id: "jupiter", label: tr("مشتری", "Jupiter"), value: 24.79 },
];

function Pendulum() {
  const [length, setLength] = useState(1);
  const [mass, setMass] = useState(0.5);
  const [angle, setAngle] = useState(12);
  const [gravityId, setGravityId] = useState("earth");
  const [speed, setSpeed] = useState(1);
  const { t, stageRef, paused, setPaused, systemReducedMotion } = useTime(speed);
  const gravity = gravities.find((item) => item.id === gravityId)?.value ?? 9.81;
  const period = 2 * Math.PI * Math.sqrt(length / gravity);
  const maxSpeed = angle * Math.PI / 180 * Math.sqrt(gravity * length);
  const swing = systemReducedMotion ? 0 : angle * Math.cos(2 * Math.PI * t / period);
  const displayLength = 55 + length * 52;
  const arc = angle * Math.PI / 180;
  const arcStartX = 300 - Math.sin(arc) * displayLength;
  const arcStartY = 42 + Math.cos(arc) * displayLength;
  const arcEndX = 300 + Math.sin(arc) * displayLength;
  const arcEndY = arcStartY;

  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div className="space-y-5">
        <div className="flex justify-end"><ResetButton disabled={length === 1 && mass === 0.5 && angle === 12 && gravityId === "earth"} onReset={() => { setLength(1); setMass(0.5); setAngle(12); setGravityId("earth"); setPaused(false); setSpeed(1); }} /></div>
        <Slider label={tr("طول نخ", "String length")} unit="m" value={length} min={0.2} max={2} step={0.05} digits={2} onChange={setLength} />
        <Slider label={tr("جرم آونگ", "Bob mass")} unit="kg" value={mass} min={0.1} max={2} step={0.1} onChange={setMass} />
        <Slider label={tr("زاویهٔ آغازین", "Initial angle")} unit="°" value={angle} min={3} max={15} digits={0} onChange={setAngle} />
        <label className="block space-y-2 text-sm font-semibold"><span className="muted">{tr("میدان گرانش", "Gravity")}</span><select className="card min-h-12 w-full rounded-xl border px-3 text-sm font-semibold hairline" value={gravityId} onChange={(event) => setGravityId(event.target.value)} aria-label={tr("انتخاب گرانش سیاره", "Choose planetary gravity")}>{gravities.map((item) => <option key={item.id} value={item.id}>{item.label} · {fa(item.value, 2)} m/s²</option>)}</select></label>
        <div className="grid grid-cols-2 gap-3">
          <Stat label={tr("دورهٔ نوسان", "Period")} value={fa(period, 2)} unit="s" />
          <Stat label={tr("تندی بیشینه", "Maximum speed")} value={fa(maxSpeed, 2)} unit="m/s" tone="accent" />
        </div>
        <Formula>T ≈ 2π√(L / g)　 ·　 vₘₐₓ ≈ θ₀(rad)√(gL)</Formula>
        <p className="muted text-xs leading-6">{tr("مدل آونگ ساده، زاویهٔ کوچک و نبودِ اتلاف انرژی را فرض می‌کند؛ جرم بر دوره اثر ندارد. شتاب‌های گرانشیِ سیاره‌ها تقریبی و تا دو رقم اعشار گرد شده‌اند.", "The simple-pendulum model assumes a small angle and no energy loss; bob mass does not affect the period. Planetary gravitational accelerations are approximate and rounded to two decimal places.")}</p>
      </div>
      <div ref={stageRef}>
        <AnimationControls paused={paused} speed={speed} onPausedChange={setPaused} onSpeedChange={setSpeed} />
        <Stage>
          <svg viewBox="0 0 600 270" className="w-full" role="img" aria-label={tr(`آونگ با طول ${fa(length, 2)} متر در گرانش ${fa(gravity, 2)} متر بر مجذور ثانیه؛ دوره ${fa(period, 2)} ثانیه`, `Pendulum of length ${fa(length, 2)} metres at ${fa(gravity, 2)} metres per second squared; period ${fa(period, 2)} seconds`)}>
            <path d={`M${arcStartX} ${arcStartY} A${displayLength} ${displayLength} 0 0 1 ${arcEndX} ${arcEndY}`} fill="none" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" strokeDasharray="4 6" />
            <circle cx="300" cy="42" r="8" fill="var(--color-brand-400)" />
            <g transform={`rotate(${swing} 300 42)`}>
              <line x1="300" y1="42" x2="300" y2={42 + displayLength} stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="muted" />
              <circle cx="300" cy={42 + displayLength} r="22" fill="url(#pendulum-bob)" stroke="var(--color-brand-400)" strokeWidth="2" />
            </g>
            <defs><radialGradient id="pendulum-bob" cx="35%" cy="30%"><stop offset="0" stopColor="var(--color-brand-400)" /><stop offset="1" stopColor="var(--color-brand-500)" /></radialGradient></defs>
            <text x="300" y="250" textAnchor="middle" className="fill-current text-sm font-bold">{tr("جرم", "Mass")} = {fa(mass, 1)} kg　·　θ = {fa(swing, 1)}°</text>
          </svg>
          <div className="mt-2 flex justify-center"><span className="rounded-full bg-brand-500/10 px-3 py-1 text-xs font-bold">{tr("طول نخ", "Length")}: {fa(length, 2)} m　·　g: {fa(gravity, 2)} m/s²</span></div>
        </Stage>
      </div>
    </div>
  );
}

type QuizQuestion = { prompt: string; options: [string, string, string]; answer: number; explanation: string };

const quizQuestions: QuizQuestion[] = isEnglish() ? [
  { prompt: "A 200 g object has a volume of 100 cm³. What is its density?", options: ["0.5 g/cm³", "2 g/cm³", "20 g/cm³"], answer: 1, explanation: "Density = mass ÷ volume = 200 ÷ 100 = 2 g/cm³." },
  { prompt: "A 12 V source is connected across a 6 Ω resistor. What current flows?", options: ["0.5 A", "2 A", "72 A"], answer: 1, explanation: "Ohm's law gives I = V ÷ R = 12 ÷ 6 = 2 A." },
  { prompt: "For two point charges in vacuum, if their separation doubles while both charges stay fixed, how does the Coulomb force change?", options: ["It doubles", "It becomes half", "It becomes one quarter"], answer: 2, explanation: "Coulomb force follows the inverse-square law: doubling the separation makes the force one quarter as large." },
  { prompt: "A wave has a wavelength of 2 m and a frequency of 3 Hz. What is its speed?", options: ["1.5 m/s", "5 m/s", "6 m/s"], answer: 2, explanation: "Wave speed = wavelength × frequency = 2 × 3 = 6 m/s." },
] : [
  { prompt: "جرم جسمی ۲۰۰ گرم و حجم آن ۱۰۰ سانتی‌متر مکعب است. چگالی چقدر است؟", options: ["۰٫۵ گرم بر سانتی‌متر مکعب", "۲ گرم بر سانتی‌متر مکعب", "۲۰ گرم بر سانتی‌متر مکعب"], answer: 1, explanation: "چگالی = جرم ÷ حجم = ۲۰۰ ÷ ۱۰۰ = ۲ گرم بر سانتی‌متر مکعب." },
  { prompt: "منبع ۱۲ ولتی به مقاومت ۶ اهم وصل است. جریان مدار چقدر است؟", options: ["۰٫۵ آمپر", "۲ آمپر", "۷۲ آمپر"], answer: 1, explanation: "طبق قانون اهم، جریان = ولتاژ ÷ مقاومت = ۱۲ ÷ ۶ = ۲ آمپر." },
  { prompt: "برای دو بار نقطه‌ای در خلأ، اگر فاصلهٔ آن‌ها دو برابر شود و اندازهٔ هر دو بار ثابت بماند، نیروی کولن چه تغییری می‌کند؟", options: ["دو برابر می‌شود", "نصف می‌شود", "یک‌چهارم می‌شود"], answer: 2, explanation: "نیروی کولن با مجذور فاصله نسبت وارون دارد؛ دو برابرشدن فاصله، نیرو را به یک‌چهارم می‌رساند." },
  { prompt: "طول موجی ۲ متر و بسامدی ۳ هرتز است. تندی موج چقدر است؟", options: ["۱٫۵ متر بر ثانیه", "۵ متر بر ثانیه", "۶ متر بر ثانیه"], answer: 2, explanation: "تندی موج = طول موج × بسامد = ۲ × ۳ = ۶ متر بر ثانیه." },
];

export function QuickQuiz() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [complete, setComplete] = useState(false);
  const question = quizQuestions[index];

  const answer = (choice: number) => {
    if (selected !== null || complete) return;
    setSelected(choice);
    if (choice === question.answer) setScore((value) => value + 1);
  };
  const next = () => {
    if (index === quizQuestions.length - 1) setComplete(true);
    else {
      setIndex((value) => value + 1);
      setSelected(null);
    }
  };
  const restart = () => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setComplete(false);
  };

  return (
    <div className="gborder card phase5-quiz-card rounded-[2rem] p-6 md:p-9">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-300"><CircleHelp aria-hidden="true" className="h-5 w-5" /></span>
        <div><h3 className="font-black">{tr("آزمون کوتاه فیزیک", "Quick physics quiz")}</h3><p className="muted mt-1 text-xs">{tr("چهار پرسش کوتاه؛ امتیاز فقط در همین صفحه نگه داشته می‌شود.", "Four quick questions; your score stays on this page only.")}</p></div>
      </div>
      {complete ? (
        <div className="py-5 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-500/15 text-brand-600 dark:text-accent-300"><CircleHelp aria-hidden="true" className="h-7 w-7" /></div>
          <h3 className="text-2xl font-black">{tr("آفرین!", "Nice work!")}</h3>
          <p className="muted mt-2" role="status" aria-live="polite">{tr("امتیاز تو: ", "Your score: ")}<b className="text-current">{fa(score, 0)} / {fa(quizQuestions.length, 0)}</b></p>
          <span className="phase5-learning-badge">{tr("آزمون پایان یافت · امتیاز نمایش داده شد", "Quiz complete · score shown")}</span>
          <button type="button" onClick={restart} className="btn-primary mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"><RotateCcw aria-hidden="true" className="h-4 w-4" />{tr("شروع دوباره", "Try again")}</button>
        </div>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <span className="rounded-full bg-brand-500/10 px-3 py-1.5 text-xs font-bold text-brand-600 dark:text-accent-300">{tr("پرسش", "Question")} {fa(index + 1, 0)} / {fa(quizQuestions.length, 0)}</span>
            <span className="muted text-sm">{tr("امتیاز", "Score")}: <b className="text-current">{fa(score, 0)}</b></span>
          </div>
          <div className="mb-7 h-2 overflow-hidden rounded-full bg-brand-500/10" role="progressbar" aria-label={tr("پیشرفت آزمون", "Quiz progress")} aria-valuemin={1} aria-valuemax={quizQuestions.length} aria-valuenow={index + 1}>
            <div className="h-full rounded-full bg-gradient-to-r from-brand-600 to-accent-400 transition-[width] duration-300" style={{ width: `${((index + 1) / quizQuestions.length) * 100}%` }} />
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <mComponent.div key={index} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
              <h3 id="quiz-question" className="text-xl font-black leading-9 md:text-2xl">{question.prompt}</h3>
              <div className="mt-5 grid gap-3" role="group" aria-labelledby="quiz-question">
                {question.options.map((option, choice) => {
                  const isChosen = selected === choice;
                  const isCorrect = selected !== null && question.answer === choice;
                  return <button key={option} type="button" aria-pressed={isChosen} onClick={() => answer(choice)} className={cn("w-full rounded-2xl border p-4 text-start text-sm font-semibold transition hover:border-brand-400 hover:bg-brand-500/5", isCorrect && "border-accent-500 bg-accent-500/15 text-accent-700 dark:text-accent-300", isChosen && !isCorrect && "border-brand-500 bg-brand-500/10 text-brand-600 dark:text-accent-300")}>
                    <span dir={tr("rtl", "ltr")}>{option}</span>
                  </button>;
                })}
              </div>
            </mComponent.div>
          </AnimatePresence>
          <p className="mt-4 min-h-14 text-sm leading-7" role="status" aria-live="polite" aria-atomic="true">
            {selected !== null && <><b>{selected === question.answer ? tr("درست! ", "Correct! ") : tr(`نه؛ پاسخ درست «${question.options[question.answer]}» است. `, `Not quite—the correct answer is “${question.options[question.answer]}”. `)}</b><span className="muted">{question.explanation}</span><span className="sr-only"> {tr("امتیاز فعلی", "Current score")}: {fa(score, 0)}</span></>}
          </p>
          {selected !== null && <button type="button" onClick={next} className="btn-primary mt-2 rounded-xl px-5 py-3 text-sm font-bold">{index === quizQuestions.length - 1 ? tr("دیدن نتیجه", "See results") : tr("پرسش بعدی", "Next question")}</button>}
        </>
      )}
    </div>
  );
}

const tabs = [
  { id: "density", label: tr("چگالی", "Density"), Icon: MeasurementIcon, C: Density },
  { id: "coulomb", label: tr("نیروی کولن", "Coulomb's law"), Icon: ElectricityIcon, C: Coulomb },
  { id: "newton", label: tr("قانون دوم نیوتن", "Newton's second law"), Icon: ForceIcon, C: Newton },
  { id: "projectile", label: tr("پرتابه", "Projectile"), Icon: MotionIcon, C: Projectile },
  { id: "wave", label: tr("موج", "Wave"), Icon: WaveIcon, C: Wave },
  { id: "ohm", label: tr("قانون اهم", "Ohm's law"), Icon: ElectricityIcon, C: Ohm },
  { id: "converter", label: tr("تبدیل یکا", "Unit converter"), Icon: MeasurementIcon, C: UnitConverter },
  { id: "pendulum", label: tr("آونگ", "Pendulum"), Icon: MotionIcon, C: Pendulum },
  { id: "quiz", label: tr("آزمون کوتاه", "Quick quiz"), Icon: QuizIcon, C: QuickQuiz },
  { id: "symmetry", label: tr("تقارن هندسی", "Geometric symmetry"), Icon: EightfoldLattice, C: SymmetryDemo },
  { id: "optics", label: tr("بازتاب نور", "Light reflection"), Icon: OpticsIcon, C: OpticsReflection },
] as const;

export default function Lab() {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>(() => {
    const requested = new URLSearchParams(window.location.search).get("experiment");
    return tabs.find((item) => item.id === requested)?.id ?? "density";
  });
  const Active = tabs.find((t) => t.id === tab)?.C ?? Density;

  useEffect(() => {
    const onOpenLab = (event: Event) => {
      const selected = tabs.find((item) => item.id === (event as CustomEvent<string>).detail);
      if (!selected) return;
      setTab(selected.id);
      requestAnimationFrame(() => document.getElementById(`lab-tab-${selected.id}`)?.focus());
    };
    window.addEventListener("atavision:open-lab", onOpenLab);
    return () => window.removeEventListener("atavision:open-lab", onOpenLab);
  }, []);

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    const rtl = document.documentElement.dir === "rtl";
    let nextIndex = currentIndex;
    if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    else if (event.key === "ArrowRight") nextIndex = (currentIndex + (rtl ? -1 : 1) + tabs.length) % tabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex + (rtl ? 1 : -1) + tabs.length) % tabs.length;
    else return;

    event.preventDefault();
    const nextTab = tabs[nextIndex];
    setTab(nextTab.id);
    document.getElementById(`lab-tab-${nextTab.id}`)?.focus();
  };

  return (
    <div className="gborder card phase5-lab-shell relative rounded-[2rem] shadow-2xl shadow-brand-500/10">
      {/* Compact laboratory identity detail; all interaction remains the existing physics UI. */}
      <div className="phase5-lab-identity">
        <span className="phase5-lab-seal" aria-hidden="true"><HeritageMark /></span>
        <span className="phase5-lab-title">{tr("کارگاه فیزیک عطاویژن", "ATAVISION PHYSICS STUDIO")}</span>
        <span className="phase5-lab-mode">{tr("مدل‌های تعاملی", "INTERACTIVE MODELS")}</span>
      </div>
      {/* window chrome */}
      <div className="flex items-center justify-between border-b px-5 py-3.5 hairline">
        <div className="flex gap-1.5" dir="ltr">
          <span className="h-3 w-3 rounded-full bg-brand-400/80" />
          <span className="h-3 w-3 rounded-full bg-accent-400/80" />
          <span className="h-3 w-3 rounded-full bg-accent-600/80" />
        </div>
        <span className="muted font-mono text-xs" dir="ltr">atavision.ir / lab</span>
        <span className="w-12" />
      </div>
      <div className="p-5 md:p-9">
        <ColumnFrieze className="lab-architecture-divider mx-auto mb-4" />
        <div role="tablist" aria-label={tr("انتخاب فعالیت آزمایشگاه", "Choose a lab activity")} className="lab-tablist mx-auto mb-10 flex w-fit max-w-full flex-wrap justify-center gap-1.5 rounded-2xl border p-1.5 hairline" style={{ background: "var(--card)" }}>
            {tabs.map(({ id, label, Icon }, index) => (
              <button
                key={id}
                id={`lab-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={tab === id}
                aria-controls="lab-panel"
                tabIndex={tab === id ? 0 : -1}
                onKeyDown={(event) => onTabKeyDown(event, index)}
                onClick={() => setTab(id)}
                className={cn("relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors", tab === id ? "text-white" : "muted hover:text-current")}
              >
                {tab === id && (
                  <span aria-hidden="true" className="selection-lens-enter absolute inset-0 rounded-xl bg-gradient-to-l from-brand-600 to-accent-500 shadow-lg shadow-brand-500/30" />
                )}
                <Icon className="lab-tab-icon relative h-4 w-4" />
                <span className="relative">{label}</span>
              </button>
            ))}
        </div>
        <AnimatePresence mode="wait">
          <mComponent.div key={tab} id="lab-panel" role="tabpanel" aria-labelledby={`lab-tab-${tab}`} tabIndex={0} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
            <Active />
          </mComponent.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
