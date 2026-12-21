import { isEnglish } from "./utils/i18n";
import {
  Magnet,
  Monitor,
  Gauge,
  Ruler,
  Scale,
  Smartphone,
  Waves,
  Zap,
  type LucideIcon,
} from "lucide-react";

export const SITE_URL = "https://atavision.ir";
export const CONTACT_EMAIL = "atapm2964@gmail.com";
export const VERSION = "88.0.0.13"; // Web/curriculum release, not the downloadable Windows app version.
export const WINDOWS_APP_VERSION = "8.8";

export const faNum = new Intl.NumberFormat(isEnglish() ? "en-US" : "fa-IR", { maximumFractionDigits: 2 });
export const fa = (n: number, digits = 2) =>
  new Intl.NumberFormat(isEnglish() ? "en-US" : "fa-IR", { maximumFractionDigits: digits }).format(n);
export const faDigits = (s: string) => isEnglish() ? s : s.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

export type Track = "tajrobi" | "riazi";

export interface Chapter {
  grade: string;
  gradeNo: 10 | 11 | 12;
  track: Track;
  title: string;
  desc: string;
  icon: LucideIcon;
  formula: string;
}

const persianChapters: Chapter[] = [
  {
    grade: "پایهٔ دهم · تجربی",
    gradeNo: 10,
    track: "tajrobi",
    title: "مدل اندازه‌گیری چگالی",
    desc: "جرم و حجم را در مدل تغییر بده و چگالی را از نسبت جرم به حجم بررسی کن.",
    icon: Scale,
    formula: "ρ = m / V",
  },
  {
    grade: "پایهٔ یازدهم · تجربی",
    gradeNo: 11,
    track: "tajrobi",
    title: "بار الکتریکی و نیروی کولن",
    desc: "بارها و فاصله را در مدل تغییر بده و نیروی الکتریکی را مشاهده کن.",
    icon: Zap,
    formula: "F = k·|q₁q₂| / r²",
  },
  {
    grade: "پایهٔ دوازدهم · تجربی",
    gradeNo: 12,
    track: "tajrobi",
    title: "حرکت و شتاب",
    desc: "رابطهٔ جابه‌جایی در شتاب ثابت را مرور کن و مدل پرتابه را ببین.",
    icon: Gauge,
    formula: "Δx = v₀t + ½at²",
  },
  {
    grade: "پایهٔ دهم · ریاضی",
    gradeNo: 10,
    track: "riazi",
    title: "اندازه‌گیری در فیزیک",
    desc: "کمیت‌ها، یکاها و ابزار اندازه‌گیری را مرور کن.",
    icon: Ruler,
    formula: "ρ = m / V",
  },
  {
    grade: "پایهٔ یازدهم · ریاضی",
    gradeNo: 11,
    track: "riazi",
    title: "الکتریسیتهٔ ساکن",
    desc: "در مدل کولن، اثر بارها و فاصله را بر نیروی الکتریکی بررسی کن.",
    icon: Magnet,
    formula: "E = F / q",
  },
  {
    grade: "پایهٔ دوازدهم · ریاضی",
    gradeNo: 12,
    track: "riazi",
    title: "نوسان و موج",
    desc: "مدل آونگ و موج را برای مرور نوسان و بسامد به‌کار ببر.",
    icon: Waves,
    formula: "v = λ·f",
  },
];

const englishChapters: Chapter[] = [
  { grade: "Grade 10 · Science", gradeNo: 10, track: "tajrobi", title: "Measuring density", desc: "Adjust mass and volume, then explore density as their ratio.", icon: Scale, formula: "ρ = m / V" },
  { grade: "Grade 11 · Science", gradeNo: 11, track: "tajrobi", title: "Electric charge & Coulomb force", desc: "Change the charges and distance to see how electric force responds.", icon: Zap, formula: "F = k·|q₁q₂| / r²" },
  { grade: "Grade 12 · Science", gradeNo: 12, track: "tajrobi", title: "Motion and acceleration", desc: "Review constant-acceleration motion and explore the projectile model.", icon: Gauge, formula: "Δx = v₀t + ½at²" },
  { grade: "Grade 10 · Mathematics", gradeNo: 10, track: "riazi", title: "Measurements in physics", desc: "Review physical quantities and SI units, including density.", icon: Ruler, formula: "ρ = m / V" },
  { grade: "Grade 11 · Mathematics", gradeNo: 11, track: "riazi", title: "Electrostatics", desc: "Use the Coulomb model to compare how charge and separation affect electric force.", icon: Magnet, formula: "F = k·|q₁q₂| / r²" },
  { grade: "Grade 12 · Mathematics", gradeNo: 12, track: "riazi", title: "Oscillations and waves", desc: "Explore oscillations and wave speed with the pendulum and wave models.", icon: Waves, formula: "v = λ·f" },
];
export const chapters = isEnglish() ? englishChapters : persianChapters;

export const books = isEnglish() ? [
  { grade: "Grade 10 · Science", name: "Physics (1)", code: "110214" },
  { grade: "Grade 10 · Mathematics", name: "Physics (1)", code: "110209" },
  { grade: "Grade 11 · Science", name: "Physics (2)", code: "111244" },
  { grade: "Grade 11 · Mathematics", name: "Physics (2)", code: "111209" },
  { grade: "Grade 12 · Science", name: "Physics (3)", code: "112244" },
  { grade: "Grade 12 · Mathematics", name: "Physics (3)", code: "112209" },
] : [
  { grade: "دهم · تجربی", name: "فیزیک (۱)", code: "110214" },
  { grade: "دهم · ریاضی", name: "فیزیک (۱)", code: "110209" },
  { grade: "یازدهم · تجربی", name: "فیزیک (۲)", code: "111244" },
  { grade: "یازدهم · ریاضی", name: "فیزیک (۲)", code: "111209" },
  { grade: "دوازدهم · تجربی", name: "فیزیک (۳)", code: "112244" },
  { grade: "دوازدهم · ریاضی", name: "فیزیک (۳)", code: "112209" },
];

export interface Platform {
  key: "android" | "windows";
  no: string;
  title: string;
  tag: string;
  icon: LucideIcon;
  desc: string;
  available: boolean;
  actions: { label: string; href: string }[];
}

// Retained for the repository's verified offline compatibility artifact; it is no longer offered in the website download UI.
export const ARCHIVE_FILE = "AtaVision-88.0.0.13-Offline-Release.zip";
export const ARCHIVE_BYTES = 3158057;
export const ARCHIVE_SHA256 = "aa3e3a134017d448f26586dc8b914407653994abf87a57024939ecf09f667705";
const WINDOWS_88_EXE = "https://drive.google.com/uc?export=download&id=1D7xih0hUa_lrd0r37VoaMfITTEEsk_sh";
const MYKET_ANDROID_APP_URL = "https://myket.ir/app/ir.atavision.physics";
const BAZAAR_ANDROID_APP_URL = "https://cafebazaar.ir/app/?id=ir.atavision.physics&ref=share";

export const platforms: Platform[] = !isEnglish() ? [
  {
    key: "android",
    no: "۰۱",
    title: "اندروید",
    tag: "Android · Myket + Bazaar",
    icon: Smartphone,
    desc: "نسخهٔ اندروید عطاویژن را می‌توانی از مایکت یا بازار دریافت کنی. جزئیات نسخه و سازگاری دستگاه را در فروشگاه مربوطه بررسی کن؛ نصب برنامه روی دستگاه در این بررسی انجام نشده است.",
    available: true,
    actions: [
      { label: "نصب از مایکت", href: MYKET_ANDROID_APP_URL },
      { label: "دریافت از بازار", href: BAZAAR_ANDROID_APP_URL },
    ],
  },
  {
    key: "windows",
    no: "۰۲",
    title: "ویندوز",
    tag: `EXE · ${WINDOWS_APP_VERSION} · Windows 11 x64`,
    icon: Monitor,
    desc: "نصاب Windows 8.8 برای Windows 11 x64 در Google Drive برای هر کسی که لینک را دارد قابل‌دسترسی است. فایل Candidate در این بررسی دریافت یا اجرا نشده و مستقلاً تأیید نشده است؛ پیش از اجرا، ناشر و فایل را بررسی کن.",
    available: true,
    actions: [{ label: `دانلود Windows ${WINDOWS_APP_VERSION} (EXE)`, href: WINDOWS_88_EXE }],
  },
] : [
  { key: "android", no: "01", title: "Android", tag: "Android · Myket + Bazaar", icon: Smartphone, desc: "Get AtaVision for Android from either Myket or Bazaar. Check version details and device compatibility in the selected store; installation was not tested on a device in this review.", available: true, actions: [{ label: "Install from Myket", href: MYKET_ANDROID_APP_URL }, { label: "Get it from Bazaar", href: BAZAAR_ANDROID_APP_URL }] },
  { key: "windows", no: "02", title: "Windows", tag: `EXE · ${WINDOWS_APP_VERSION} · Windows 11 x64`, icon: Monitor, desc: "The Windows 8.8 installer for Windows 11 x64 is available on Google Drive to anyone with the link. The candidate file was not downloaded or run in this review and has not been independently verified; inspect the publisher and file before running it.", available: true, actions: [{ label: `Download Windows ${WINDOWS_APP_VERSION} (EXE)`, href: WINDOWS_88_EXE }] },
];

export const faqs = isEnglish() ? [
  { q: "Where can I get AtaVision for Android?", a: "The Android app is available from either Myket or Bazaar. Check the selected store for version details and device compatibility; installation was not tested on a device in this review." },
  { q: "How do I download the Windows 8.8 installer?", a: "Use the Windows 8.8 EXE button in the downloads section. It links to Google Drive; the candidate installer was not downloaded or run in this review." },
  { q: "Is the Windows 8.8 installer verified by this website?", a: "No. The site links to a candidate installer supplied for Windows 11 x64, but it was not independently verified or run here. Inspect the publisher and scan the file before running it." },
  { q: "What download options are currently available?", a: "Android through Myket or Bazaar, and the Windows 8.8 EXE installer through Google Drive." },
] : [
  {
    q: "نسخهٔ اندروید عطاویژن را از کجا بگیرم؟",
    a: "برنامهٔ اندروید عطاویژن از مایکت و بازار در دسترس است. جزئیات نسخه و سازگاری دستگاه را در فروشگاه انتخابی بررسی کن؛ نصب روی دستگاه در این بررسی انجام نشده است.",
  },
  {
    q: "نصاب Windows نسخهٔ 8.8 را چطور دانلود کنم؟",
    a: "از دکمهٔ EXE ویندوز 8.8 در بخش دریافت استفاده کن. پیوند به Google Drive می‌رود؛ نصاب Candidate در این بررسی دریافت یا اجرا نشده است.",
  },
  {
    q: "آیا نصاب Windows 8.8 در این سایت تأیید شده است؟",
    a: "خیر. سایت به نصاب Candidate برای Windows 11 x64 پیوند می‌دهد، اما فایل مستقلاً بررسی یا اجرا نشده است. پیش از اجرا، ناشر را بررسی و فایل را اسکن کن.",
  },
  {
    q: "اکنون چه گزینه‌هایی برای دریافت وجود دارد؟",
    a: "اندروید از مایکت یا بازار و نصاب EXE ویندوز 8.8 از Google Drive در دسترس هستند.",
  },
];

export const formulas = [
  "ΣF = m · a",
  "ρ = m / V",
  "F = k · |q₁q₂| / r²",
  "v = λ · f",
  "T = 1 / f",
  "K = ½ m v²",
  "V = I · R",
  "p = F⊥ / A",
  "Δx = v₀t + ½at²",
  "T = 2π √(m / k)",
];
