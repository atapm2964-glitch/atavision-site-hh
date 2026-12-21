/* From Uiverse.io by ashif_6672 - https://uiverse.io/ashif_6672/wise-ape-51
 * MIT License, Copyright (c) mobinkakei (Mobeen), ashif_6672 (Ashif)
 */
import {
  BatteryFull,
  BookOpen,
  Calculator,
  Camera,
  FlaskConical,
  MessageCircle,
  Phone,
  Search,
  Sparkles,
  Wifi,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { VERSION } from "../data";
import { isEnglish, tr } from "../utils/i18n";
import "./PhoneMockup.css";

export default function PhoneMockup() {
  const [unlocked, setUnlocked] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const english = isEnglish();
  const locale = english ? "en-GB" : "fa-IR-u-nu-arabext";
  const time = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);
  const date = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(now);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const apps = [
    { label: tr("آزمایشگاه", "Lab"), Icon: FlaskConical, color: "bg-brand-400 shadow-brand-500/20" },
    { label: tr("فرمول‌ها", "Formulas"), Icon: Calculator, color: "bg-white text-slate-800" },
    { label: tr("فصل‌ها", "Chapters"), Icon: BookOpen, color: "bg-gradient-to-tr from-brand-300 via-accent-400 to-brand-600" },
    { label: tr("جست‌وجو", "Search"), Icon: Search, color: "bg-neutral-200 text-neutral-800" },
  ];

  return (
    <div className="philosophy-phone-stage">
      <span className="phone-halo" aria-hidden="true" />
      <button
        type="button"
        className={`ata-phone-card group relative flex justify-center select-none border-[3px] border-gray-800 rounded-[32px] bg-gray-900 shadow-xl ring-1 ring-gray-900/50 transition-all duration-500 hover:shadow-2xl hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-300 ${unlocked ? "is-unlocked" : ""}`}
        aria-label={tr("باز و بسته‌کردن پیش‌نمایش گوشی عطاویژن", "Toggle the AtaVision phone preview")}
        aria-pressed={unlocked}
        onClick={() => setUnlocked((value) => !value)}
      >
        <div className="absolute inset-0 rounded-[30px] border border-white/10 pointer-events-none" aria-hidden="true" />
        <div className="ata-phone-screen relative h-full w-full overflow-hidden rounded-[28px] bg-black">
          <div className="ata-phone-wallpaper absolute inset-0 bg-gradient-to-tr from-[#10150f] via-[#1b261a] to-[#10150f] transition-transform duration-700 group-hover:scale-110" aria-hidden="true" />
          <div className="ata-phone-glow ata-phone-glow-purple absolute top-0 right-0 w-[150px] h-[150px] bg-brand-500/20 blur-[40px] rounded-full mix-blend-screen transition-all duration-700 group-hover:translate-x-4 group-hover:-translate-y-4" aria-hidden="true" />
          <div className="ata-phone-glow ata-phone-glow-cyan absolute bottom-0 left-0 w-[150px] h-[150px] bg-accent-300/15 blur-[40px] rounded-full mix-blend-screen transition-all duration-700 group-hover:-translate-x-4 group-hover:translate-y-4" aria-hidden="true" />

          <div className="absolute top-1 inset-x-0 px-4 py-1 flex justify-between items-center z-20 text-white text-[8px] font-medium opacity-80" dir="ltr" aria-hidden="true">
            <span>{time}</span>
            <div className="flex gap-1 items-center"><Wifi className="w-2.5 h-2.5" /><BatteryFull className="w-3.5 h-3.5" /></div>
          </div>

          <div className="ata-phone-lockscreen absolute inset-0 z-10 flex flex-col items-center pt-12 pb-2 px-3 text-white transition-all duration-500 ease-in-out group-hover:opacity-0 group-hover:-translate-y-4 group-hover:scale-95 group-focus-visible:opacity-0 group-focus-visible:-translate-y-4 group-focus-visible:scale-95" aria-hidden={unlocked}>
            <div className="flex flex-col items-center text-white/90">
              <span className="text-[8px] font-semibold tracking-[0.16em] uppercase">{tr("آزمایشگاه فیزیک عطاویژن", "ATAVISION PHYSICS LAB")}</span>
              <span className="ata-phone-clock text-6xl font-thin tracking-tighter -mt-1" dir="ltr">{time}</span>
              <span className="mt-1 text-[9px] font-medium tracking-wide opacity-75">{date}</span>
            </div>
            <div className="absolute bottom-7 inset-x-0 px-6 flex justify-between" aria-hidden="true">
              <span className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/5"><Zap className="w-4 h-4" strokeWidth={1.5} /></span>
              <span className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/5"><Camera className="w-4 h-4" strokeWidth={1.5} /></span>
            </div>
            <span className="absolute bottom-2 w-[40%] h-[3px] bg-white/50 rounded-full" aria-hidden="true" />
          </div>

          <div className="ata-phone-home absolute inset-0 pt-10 pb-4 px-3 flex flex-col justify-between opacity-0 scale-105 translate-y-4 transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:opacity-100 group-hover:scale-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:scale-100 group-focus-visible:translate-y-0 z-0" aria-hidden={!unlocked}>
            <div>
              <div className="flex items-center justify-between px-1 mt-1 mb-3 text-white/90">
                <span className="flex items-center gap-1.5 text-[9px] font-semibold"><Sparkles className="w-3 h-3 text-accent-300" aria-hidden="true" />{tr("عطاویژن", "AtaVision")}</span>
                <span className="text-[7px] font-medium tracking-wide text-white/55" dir="ltr">v{VERSION}</span>
              </div>
              <div className="ata-phone-apps grid grid-cols-4 gap-x-2 gap-y-3 place-items-center">
                {apps.map(({ label, Icon, color }) => (
                  <div className="ata-phone-app flex flex-col items-center gap-1 text-white/80" key={label}>
                    <span className={`w-9 h-9 rounded-xl shadow-md flex items-center justify-center ${color}`}><Icon className="w-5 h-5" aria-hidden="true" /></span>
                    <span className="text-[7px] leading-none">{label}</span>
                  </div>
                ))}
              </div>
              <div className="ata-phone-density mt-3 mx-1 flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/10 px-2.5 py-2 text-white/90 backdrop-blur-xl">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand-400/20 text-sm font-semibold text-accent-300" aria-hidden="true">ρ</span>
                <span className="min-w-0 flex-1 text-start leading-tight">
                  <span className="block truncate text-[8px] font-semibold">{tr("مدل چگالی", "Density model")}</span>
                  <span className="block truncate text-[7px] text-white/60" dir="ltr">120 g · 150 cm³</span>
                </span>
                <span className="text-[9px] font-semibold text-accent-300" dir="ltr">0.8</span>
              </div>
            </div>

            <div className="ata-phone-dock w-full h-12 rounded-[18px] border border-white/10 bg-white/20 backdrop-blur-xl flex items-center justify-evenly px-2 mb-1 shadow-lg" aria-hidden="true">
              <span className="w-9 h-9 rounded-xl bg-brand-600 shadow-md shadow-brand-500/20 flex items-center justify-center text-white"><Phone className="w-4 h-4" /></span>
              <span className="w-9 h-9 rounded-xl bg-accent-400 shadow-md shadow-accent-400/20 flex items-center justify-center text-white"><MessageCircle className="w-4 h-4" /></span>
              <span className="w-9 h-9 rounded-xl bg-brand-400 shadow-md shadow-brand-500/20 flex items-center justify-center text-white"><Search className="w-4 h-4" /></span>
            </div>
          </div>
        </div>

        <div className="ata-phone-sheen absolute top-0 right-0 w-[120%] h-full bg-gradient-to-tr from-white/0 via-white/5 to-white/0 -skew-x-12 translate-x-[20%] pointer-events-none group-hover:translate-x-[-100%] transition-transform duration-1000 ease-in-out" aria-hidden="true" />
        <div className="ata-phone-notch group/notch absolute top-[10px] left-1/2 z-30 h-5 w-16 -translate-x-1/2 rounded-full bg-black transition-all duration-300 ease-[cubic-bezier(0.68,-0.55,0.27,1.55)] hover:w-[150px] hover:h-12 hover:rounded-[18px] flex items-center justify-between px-2 overflow-hidden cursor-pointer shadow-lg border border-white/5" aria-hidden="true">
          <div className="ata-phone-notch-content opacity-0 group-hover/notch:opacity-100 transition-opacity duration-300 delay-100 flex items-center gap-2 w-full text-white text-[8px]">
            <span className="h-8 w-8 rounded-lg bg-gradient-to-br from-brand-500 to-accent-400 flex items-center justify-center shadow-inner"><FlaskConical className="w-4 h-4" /></span>
            <span className="flex flex-col leading-tight whitespace-nowrap text-start"><b className="font-semibold text-[9px]">{tr("مدل چگالی", "Density model")}</b><small className="text-gray-400 text-[8px]">{tr("آمادهٔ کاوش", "Ready to explore")}</small></span>
            <span className="ata-phone-equalizer flex items-end gap-[1.5px] h-3 ml-auto pr-1"><i /><i /><i /></span>
          </div>
        </div>

        <span className="absolute -right-[4px] top-16 h-10 w-[3px] rounded-r-md bg-gray-700 shadow-sm border-l border-gray-900" aria-hidden="true" />
        <span className="absolute -left-[4px] top-12 h-6 w-[3px] rounded-l-md bg-gray-700 shadow-sm border-r border-gray-900" aria-hidden="true" />
        <span className="absolute -left-[4px] top-20 h-10 w-[3px] rounded-l-md bg-gray-700 shadow-sm border-r border-gray-900" aria-hidden="true" />
      </button>
    </div>
  );
}
