import { LayoutGroup, motion, AnimatePresence } from "motion/react";
import { Scale, Zap, Gauge, Waves } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "../utils/cn";
import { handleTabKeyDown } from "./ui";
import { fa } from "../data";

/* ---------- shared bits ---------- */
function useTime() {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setT(0.8);
      return;
    }
    let raf = 0;
    const s = performance.now();
    const loop = (n: number) => {
      setT((n - s) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return t;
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
      />
    </label>
  );
}

function Stat({ label, value, unit, tone = "brand" }: { label: string; value: string; unit: string; tone?: "brand" | "accent" }) {
  return (
    <div className="card rounded-2xl p-4 text-center">
      <div className="muted text-xs font-medium">{label}</div>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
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
        </motion.div>
      </AnimatePresence>
      <div className="muted mt-0.5 text-[11px]" dir="ltr">
        {unit}
      </div>
    </div>
  );
}

function Stage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn("gborder relative overflow-hidden rounded-3xl border p-4 hairline", className)}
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
  const [m, setM] = useState(120);
  const [v, setV] = useState(150);
  const rho = m / v;
  const floats = rho < 1;
  const side = 36 + Math.cbrt(v / 500) * 64;
  const tankH = 250;
  const waterTop = 80;
  const blockTop = floats ? waterTop + side * rho - side : tankH - side - 6;
  const hue = 270 - Math.min(1, rho / 5) * 120;

  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div className="space-y-6">
        <Slider label="جرم" unit="g" value={m} min={10} max={500} step={5} digits={0} onChange={setM} />
        <Slider label="حجم" unit="cm³" value={v} min={10} max={500} step={5} digits={0} onChange={setV} />
        <div className="grid grid-cols-2 gap-3">
          <Stat label="چگالی" value={fa(rho, 2)} unit="g/cm³" />
          <Stat label="در آب" value={floats ? "شناور" : "غوطه‌ور"} unit={floats ? "ρ < ρ آب" : "ρ ≥ ρ آب"} tone="accent" />
        </div>
        <Formula>ρ = m / V = {fa(m, 0)} / {fa(v, 0)} = {fa(rho, 2)}</Formula>
      </div>
      <Stage>
        <div className="relative mx-auto w-full max-w-xs overflow-hidden rounded-b-3xl border-x-4 border-b-4 border-brand-400/40" style={{ height: tankH }}>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-b from-accent-400/40 to-brand-500/45" style={{ height: tankH - waterTop }}>
            <svg className="absolute -top-2 left-0 w-full" height="10" viewBox="0 0 200 10" preserveAspectRatio="none">
              <path d="M0 5 Q 12 0 25 5 T 50 5 T 75 5 T 100 5 T 125 5 T 150 5 T 175 5 T 200 5" fill="none" stroke="rgba(103,232,249,.9)" strokeWidth="2" strokeDasharray="60 60" className="animate-wave-move" />
            </svg>
            {[18, 46, 70, 86].map((l, i) => (
              <motion.span
                key={i}
                className="absolute bottom-2 h-1.5 w-1.5 rounded-full bg-white/50"
                style={{ left: `${l}%` }}
                animate={{ y: [0, -150], opacity: [0, 0.8, 0] }}
                transition={{ duration: 3 + i * 0.7, repeat: Infinity, delay: i * 0.6, ease: "easeOut" }}
              />
            ))}
          </div>
          <motion.div
            className="absolute inset-x-0 flex justify-center"
            animate={{ top: blockTop }}
            transition={{ type: "spring", stiffness: 90, damping: 14 }}
          >
            <motion.div
              animate={{ width: side, height: side }}
              transition={{ type: "spring", stiffness: 90, damping: 14 }}
              className="animate-bob flex items-center justify-center rounded-xl text-sm font-black text-white shadow-2xl"
              style={{ background: `linear-gradient(135deg, hsl(${hue} 85% 66%), hsl(${hue - 30} 80% 45%))` }}
            >
              {fa(rho, 1)}
            </motion.div>
          </motion.div>
        </div>
      </Stage>
    </div>
  );
}

/* ---------- 2. Coulomb ---------- */
function Coulomb() {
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
  const color = (q: number) => (q > 0 ? ["#fb7185", "#e11d48"] : q < 0 ? ["#38bdf8", "#2563eb"] : ["#94a3b8", "#475569"]);
  const sign = (q: number) => (q > 0 ? "+" : q < 0 ? "−" : "0");
  const fTxt = F >= 1000 ? fa(F / 1000, 2) : fa(F, 2);

  const charges = [
    { x: x1, q: q1, dir: attract ? 1 : -1, id: "a" },
    { x: x2, q: q2, dir: attract ? -1 : 1, id: "b" },
  ];

  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div className="space-y-6">
        <Slider label="بار اول (q₁)" unit="μC" value={q1} min={-10} max={10} digits={0} onChange={setQ1} />
        <Slider label="بار دوم (q₂)" unit="μC" value={q2} min={-10} max={10} digits={0} onChange={setQ2} />
        <Slider label="فاصله (r)" unit="cm" value={r} min={5} max={50} digits={0} onChange={setR} />
        <div className="grid grid-cols-2 gap-3">
          <Stat label="اندازهٔ نیرو" value={neutral ? "۰" : fTxt} unit={F >= 1000 ? "kN" : "N"} />
          <Stat label="نوع نیرو" value={neutral ? "—" : attract ? "جاذبه" : "دافعه"} unit="F = k|q₁q₂| / r²" tone="accent" />
        </div>
      </div>
      <Stage>
        <svg viewBox="0 0 600 240" className="w-full" role="img" aria-label="نمودار نیروی کولن بین دو بار">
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
              <path d="M0 0 L10 5 L0 10 z" fill="#fbbf24" />
            </marker>
          </defs>
          <motion.line animate={{ x1, x2 }} y1="195" y2="195" stroke="currentColor" strokeOpacity=".4" strokeDasharray="4 5" className="text-brand-400" />
          <motion.text animate={{ x: 300 }} y="222" textAnchor="middle" className="fill-current text-[13px] font-bold text-brand-500" direction="ltr">
            r = {fa(r, 0)} cm
          </motion.text>
          {charges.map((c) => {
            const g = c.q > 0 ? 0 : c.q < 0 ? 1 : 2;
            return (
              <g key={c.id}>
                {!neutral && (
                  <motion.g animate={{ x: c.x }} transition={{ type: "spring", stiffness: 120, damping: 18 }}>
                    <motion.line
                      animate={{ x2: c.dir * (rad(c.q) + arrow) }}
                      x1={c.dir * (rad(c.q) + 6)}
                      y1="110"
                      y2="110"
                      stroke="#fbbf24"
                      strokeWidth="5"
                      strokeLinecap="round"
                      markerEnd="url(#ah)"
                    />
                  </motion.g>
                )}
                <motion.g animate={{ x: c.x }} transition={{ type: "spring", stiffness: 120, damping: 18 }}>
                  {c.q !== 0 && (
                    <circle cy="110" r={rad(c.q)} fill="none" stroke={color(c.q)[0]} strokeOpacity=".5" style={{ animation: "pulse-ring 2.2s ease-out infinite", transformOrigin: "center", transformBox: "fill-box" }} />
                  )}
                  <motion.circle cy="110" animate={{ r: rad(c.q) }} fill={`url(#cg${g})`} />
                  <text y="119" textAnchor="middle" className="fill-white text-[28px] font-black">
                    {sign(c.q)}
                  </text>
                </motion.g>
              </g>
            );
          })}
        </svg>
      </Stage>
    </div>
  );
}

/* ---------- 3. Newton ---------- */
function Newton() {
  const [mA, setMA] = useState(12);
  const [aA, setAA] = useState(3);
  const [mB, setMB] = useState(5);
  const [aB, setAB] = useState(8);
  const t = useTime();
  const fA = mA * aA;
  const fB = mB * aB;
  const max = Math.max(fA, fB, 1);
  const winner = fA === fB ? "برابر" : fA > fB ? "سامانهٔ A" : "سامانهٔ B";
  const tau = t % 4.5;
  const pos = (a: number) => Math.min(100, ((0.5 * a * tau * tau) / (0.5 * 20 * 4.5 * 4.5)) * 100 * 1.15);

  const Lane = ({ name, m, a, f, grad }: { name: string; m: number; a: number; f: number; grad: string }) => (
    <div>
      <div className="mb-1.5 flex justify-between text-xs">
        <span className="font-bold">{name}</span>
        <span className="muted" dir="ltr">
          {fa(m, 0)}kg · {fa(a, 0)}m/s² → <b className="text-current">{fa(f, 0)} N</b>
        </span>
      </div>
      <div className="relative h-14 rounded-xl border hairline" dir="ltr" style={{ background: "var(--card)" }}>
        <div className="absolute inset-x-3 bottom-2 h-px bg-current opacity-20" />
        <div className="absolute bottom-[9px] top-2 ps-3" style={{ left: `calc(${pos(a)}% * 0.82)` }}>
          <div className={cn("flex h-full items-center justify-center rounded-md bg-gradient-to-br px-2 text-[10px] font-black text-white shadow-lg", grad)} style={{ minWidth: 22 + m * 1.2 }}>
            {fa(m, 0)}
          </div>
        </div>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full" style={{ background: "var(--border)" }} dir="ltr">
        <motion.div className={cn("h-full rounded-full bg-gradient-to-r", grad)} animate={{ width: `${(f / max) * 100}%` }} transition={{ type: "spring", stiffness: 100, damping: 18 }} />
      </div>
    </div>
  );

  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div className="space-y-4">
        <div className="card space-y-4 rounded-2xl p-4">
          <div className="text-sm font-black text-brand-600 dark:text-brand-300">سامانهٔ A</div>
          <Slider label="جرم" unit="kg" value={mA} min={1} max={30} digits={0} onChange={setMA} />
          <Slider label="شتاب" unit="m/s²" value={aA} min={1} max={20} digits={0} onChange={setAA} />
        </div>
        <div className="card space-y-4 rounded-2xl p-4">
          <div className="text-sm font-black text-accent-600 dark:text-accent-400">سامانهٔ B</div>
          <Slider label="جرم" unit="kg" value={mB} min={1} max={30} digits={0} onChange={setMB} />
          <Slider label="شتاب" unit="m/s²" value={aB} min={1} max={20} digits={0} onChange={setAB} />
        </div>
      </div>
      <Stage className="space-y-5">
        <div className="text-center">
          <div className="muted text-sm font-medium">کدام نیرو بیشتر است؟</div>
          <div className="gradient-text mt-1 text-4xl font-black">{winner}</div>
          <div className="muted mt-1 font-mono text-xs" dir="ltr">F = m · a</div>
        </div>
        <Lane name="سامانهٔ A" m={mA} a={aA} f={fA} grad="from-brand-600 to-brand-300" />
        <Lane name="سامانهٔ B" m={mB} a={aB} f={fB} grad="from-accent-600 to-accent-300" />
      </Stage>
    </div>
  );
}

/* ---------- 4. Wave ---------- */
function Wave() {
  const [A, setA] = useState(5);
  const [lambda, setLambda] = useState(30);
  const [f, setF] = useState(1);
  const t = useTime();
  const W = 600;
  const mid = 120;
  const px = 6; // px per cm
  const pts: string[] = [];
  for (let x = 0; x <= W; x += 4) {
    const y = mid - A * 10 * Math.sin(2 * Math.PI * (x / (lambda * px) - f * t));
    pts.push(`${x === 0 ? "M" : "L"}${x} ${y.toFixed(1)}`);
  }
  const d = pts.join(" ");
  const buoyY = mid - A * 10 * Math.sin(2 * Math.PI * (300 / (lambda * px) - f * t));
  const v = lambda * f;

  return (
    <div className="grid items-center gap-8 md:grid-cols-2">
      <div className="space-y-6">
        <Slider label="دامنه (A)" unit="cm" value={A} min={1} max={10} step={0.5} onChange={setA} />
        <Slider label="طول موج (λ)" unit="cm" value={lambda} min={10} max={60} digits={0} onChange={setLambda} />
        <Slider label="بسامد (f)" unit="Hz" value={f} min={0.25} max={3} step={0.25} digits={2} onChange={setF} />
        <div className="grid grid-cols-2 gap-3">
          <Stat label="تندی موج" value={fa(v, 1)} unit="cm/s" />
          <Stat label="دوره (T)" value={fa(1 / f, 2)} unit="s" tone="accent" />
        </div>
        <Formula>v = λ · f = {fa(lambda, 0)} × {fa(f, 2)} = {fa(v, 1)}</Formula>
      </div>
      <Stage>
        <svg viewBox="0 0 600 240" className="w-full" role="img" aria-label="موج سینوسی">
          <defs>
            <linearGradient id="wg" x1="0" x2="1">
              <stop offset="0" stopColor="#6366f1" />
              <stop offset=".5" stopColor="#22d3ee" />
              <stop offset="1" stopColor="#a78bfa" />
            </linearGradient>
          </defs>
          <line x1="0" x2="600" y1={mid} y2={mid} stroke="currentColor" strokeOpacity=".25" strokeDasharray="4 6" />
          <path d={d} fill="none" stroke="url(#wg)" strokeWidth="10" strokeOpacity=".2" strokeLinecap="round" />
          <path d={d} fill="none" stroke="url(#wg)" strokeWidth="4" strokeLinecap="round" />
          <line x1="300" x2="300" y1={mid} y2={buoyY} stroke="#fbbf24" strokeWidth="2" strokeDasharray="3 3" />
          <circle cx="300" cy={buoyY} r="10" fill="#fbbf24" />
          <circle cx="300" cy={buoyY} r="16" fill="none" stroke="#fbbf24" strokeOpacity=".4" />
          {/* wavelength marker */}
          <g transform={`translate(40 ${mid + 105})`} className="text-brand-500">
            <line x1="0" x2={lambda * px} y1="0" y2="0" stroke="currentColor" strokeWidth="2" />
            <line x1="0" x2="0" y1="-6" y2="6" stroke="currentColor" strokeWidth="2" />
            <line x1={lambda * px} x2={lambda * px} y1="-6" y2="6" stroke="currentColor" strokeWidth="2" />
            <text x={(lambda * px) / 2} y="-10" textAnchor="middle" className="fill-current text-[13px] font-bold">λ</text>
          </g>
        </svg>
      </Stage>
    </div>
  );
}

const tabs = [
  { id: "density", label: "چگالی", Icon: Scale, C: Density },
  { id: "coulomb", label: "نیروی کولن", Icon: Zap, C: Coulomb },
  { id: "newton", label: "قانون دوم نیوتن", Icon: Gauge, C: Newton },
  { id: "wave", label: "موج", Icon: Waves, C: Wave },
] as const;

export default function Lab() {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("density");
  const Active = tabs.find((t) => t.id === tab)!.C;
  return (
    <div className="gborder card relative rounded-[2rem] shadow-2xl shadow-brand-500/10">
      {/* window chrome */}
      <div className="flex items-center justify-between border-b px-5 py-3.5 hairline">
        <div className="flex gap-1.5" dir="ltr">
          <span className="h-3 w-3 rounded-full bg-rose-400/80" />
          <span className="h-3 w-3 rounded-full bg-amber-400/80" />
          <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
        </div>
        <span className="muted font-mono text-xs" dir="ltr">atavision.ir / lab</span>
        <span className="w-12" />
      </div>
      <div className="p-5 md:p-9">
        <LayoutGroup>
          <div role="tablist" aria-label="انتخاب مدل" aria-orientation="horizontal" className="mx-auto mb-10 flex w-fit max-w-full flex-wrap justify-center gap-1.5 rounded-2xl border p-1.5 hairline" style={{ background: "var(--card)" }}>
            {tabs.map(({ id, label, Icon }) => (
              <button
                key={id}
                id={`lab-tab-${id}`}
                type="button"
                role="tab"
                aria-controls="lab-panel"
                aria-selected={tab === id}
                tabIndex={tab === id ? 0 : -1}
                onKeyDown={(event) => handleTabKeyDown(event, tab, tabs.map((item) => item.id), setTab)}
                onClick={() => setTab(id)}
                className={cn("relative flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors", tab === id ? "text-white" : "muted hover:text-current")}
              >
                {tab === id && (
                  <motion.span layoutId="lab-pill" className="absolute inset-0 rounded-xl bg-gradient-to-l from-brand-600 to-accent-500 shadow-lg shadow-brand-500/30" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                )}
                <Icon className="relative h-4 w-4" />
                <span className="relative">{label}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>
        <AnimatePresence mode="wait">
          <motion.div
            id="lab-panel"
            key={tab}
            role="tabpanel"
            aria-labelledby={`lab-tab-${tab}`}
            tabIndex={0}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
          >
            <Active />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
