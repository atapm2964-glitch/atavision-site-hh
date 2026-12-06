import { isEnglish } from "./utils/i18n";
import {
  Globe,
  Magnet,
  Monitor,
  Gauge,
  Ruler,
  Scale,
  Smartphone,
  TabletSmartphone,
  Waves,
  Zap,
  type LucideIcon,
} from "lucide-react";

export const SITE_URL = "https://atavision.ir";
export const VERSION = "88.0.0.13";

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
    desc: "کمیت‌ها و نمودارهای فصل را برای بررسی حرکت به‌کار ببر.",
    icon: Gauge,
    formula: "Δx = ½at²",
  },
  {
    grade: "پایهٔ دهم · ریاضی",
    gradeNo: 10,
    track: "riazi",
    title: "اندازه‌گیری در فیزیک",
    desc: "کمیت‌ها، یکاها و ابزار اندازه‌گیری را مرور کن.",
    icon: Ruler,
    formula: "SI",
  },
  {
    grade: "پایهٔ یازدهم · ریاضی",
    gradeNo: 11,
    track: "riazi",
    title: "الکتریسیتهٔ ساکن",
    desc: "مدل را تغییر بده و اثر بارها بر نیرو را مقایسه کن.",
    icon: Magnet,
    formula: "E = F / q",
  },
  {
    grade: "پایهٔ دوازدهم · ریاضی",
    gradeNo: 12,
    track: "riazi",
    title: "نوسان و موج",
    desc: "مباحث پایهٔ دوازدهم را در برنامه مرور کن.",
    icon: Waves,
    formula: "v = λ·f",
  },
];

const englishChapters: Chapter[] = [
  { grade: "Grade 10 · Experimental sciences", gradeNo: 10, track: "tajrobi", title: "Measuring density", desc: "Adjust mass and volume, then explore density as their ratio.", icon: Scale, formula: "ρ = m / V" },
  { grade: "Grade 11 · Experimental sciences", gradeNo: 11, track: "tajrobi", title: "Electric charge & Coulomb force", desc: "Change the charges and distance to see how electric force responds.", icon: Zap, formula: "F = k·|q₁q₂| / r²" },
  { grade: "Grade 12 · Experimental sciences", gradeNo: 12, track: "tajrobi", title: "Motion and acceleration", desc: "Explore motion by adjusting quantities and reading the chapter graphs.", icon: Gauge, formula: "Δx = ½at²" },
  { grade: "Grade 10 · Mathematics", gradeNo: 10, track: "riazi", title: "Measurements in physics", desc: "Review physical quantities, units, and measurement tools.", icon: Ruler, formula: "SI" },
  { grade: "Grade 11 · Mathematics", gradeNo: 11, track: "riazi", title: "Electrostatics", desc: "Change the model and compare how charges affect force.", icon: Magnet, formula: "E = F / q" },
  { grade: "Grade 12 · Mathematics", gradeNo: 12, track: "riazi", title: "Oscillations and waves", desc: "Explore selected senior-year physics concepts in the app.", icon: Waves, formula: "v = λ·f" },
];
export const chapters = isEnglish() ? englishChapters : persianChapters;

export const books = isEnglish() ? [
  { grade: "Grade 10 · Experimental sciences", name: "Physics (1)", code: "110214" },
  { grade: "Grade 10 · Mathematics", name: "Physics (1)", code: "110209" },
  { grade: "Grade 11 · Experimental sciences", name: "Physics (2)", code: "111244" },
  { grade: "Grade 11 · Mathematics", name: "Physics (2)", code: "111209" },
  { grade: "Grade 12 · Experimental sciences", name: "Physics (3)", code: "112244" },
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
  key: "web" | "android" | "ios" | "windows";
  no: string;
  title: string;
  tag: string;
  icon: LucideIcon;
  desc: string;
  available: boolean;
  actions: { label: string; href: string }[];
}

export const ARCHIVE_FILE = "AtaVision-88.0.0.13-Offline-Release.zip";
export const ARCHIVE_BYTES = 3158057;
export const ARCHIVE_SHA256 = "aa3e3a134017d448f26586dc8b914407653994abf87a57024939ecf09f667705";
const OFFLINE_ZIP = `${SITE_URL}/${ARCHIVE_FILE}`;
const unavailable = isEnglish()
  ? "An installer for this platform is not offered in this release. Avoid installers from unverified sources."
  : "فایل نصب این پلتفرم در انتشار فعلی ارائه نشده است. از دریافت فایل‌های نصب از منابع نامعتبر خودداری کن.";

export const platforms: Platform[] = !isEnglish() ? [
  {
    key: "web",
    no: "۰۱",
    title: "نسخهٔ آفلاین",
    tag: "ZIP",
    icon: Globe,
    desc: "بستهٔ رسمی 88.0.0.13 شامل HTML مستقل و ۸۸ پیش‌نمایش تصویری است. فایل ZIP را دریافت و HTML را در مرورگر باز کن؛ فایل‌های هنری ۱۶K همراه بسته نیستند.",
    available: true,
    actions: [{ label: "دریافت ZIP رسمی", href: OFFLINE_ZIP }],
  },
  {
    key: "android",
    no: "۰۲",
    title: "اندروید",
    tag: "APK",
    icon: Smartphone,
    desc: unavailable,
    available: false,
    actions: [],
  },
  {
    key: "ios",
    no: "۰۳",
    title: "آیفون",
    tag: "PWA",
    icon: TabletSmartphone,
    desc: unavailable,
    available: false,
    actions: [],
  },
  {
    key: "windows",
    no: "۰۴",
    title: "ویندوز",
    tag: "EXE",
    icon: Monitor,
    desc: unavailable,
    available: false,
    actions: [],
  },
] : [
  { key: "web", no: "01", title: "Offline version", tag: "ZIP", icon: Globe, desc: "The official 88.0.0.13 package contains a standalone HTML app and 88 image previews. Download the ZIP and open its HTML file in a browser; full-resolution 16K artwork is not included.", available: true, actions: [{ label: "Download official ZIP", href: OFFLINE_ZIP }] },
  { key: "android", no: "02", title: "Android", tag: "APK", icon: Smartphone, desc: unavailable, available: false, actions: [] },
  { key: "ios", no: "03", title: "iPhone", tag: "PWA", icon: TabletSmartphone, desc: unavailable, available: false, actions: [] },
  { key: "windows", no: "04", title: "Windows", tag: "EXE", icon: Monitor, desc: unavailable, available: false, actions: [] },
];

export const faqs = isEnglish() ? [
  { q: "Can I download an Android APK here?", a: "No. This release does not offer an APK. To avoid tampered installers, only download apps from an official, verified source." },
  { q: "Is an iPhone IPA or separate PWA package available?", a: "No. This release does not provide an IPA or a separate PWA package." },
  { q: "What is included in the offline package?", a: "The official ZIP contains a standalone HTML app and 88 WebP previews. It does not include the original 16K artwork archive." },
  { q: "Does the HTML app need an account or API?", a: "No. The standalone HTML app does not require an AtaVision account or server API. Manage app data with your browser and device settings." },
] : [
  {
    q: "آیا APK اندروید در این صفحه قابل دریافت است؟",
    a: "خیر. در حال حاضر APK در انتشار فعلی این صفحه ارائه نشده است. برای جلوگیری از نصب فایل دستکاری‌شده، APK را فقط از یک منبع رسمی و تأییدشده دریافت کن.",
  },
  {
    q: "آیا فایل آیفون IPA یا بستهٔ PWA ارائه شده؟",
    a: "خیر. در انتشار فعلی این صفحه فایل IPA یا بستهٔ PWA جداگانه‌ای ارائه نشده است.",
  },
  {
    q: "بستهٔ آفلاین چه چیزهایی دارد؟",
    a: "ZIP رسمی شامل یک HTML مستقل و ۸۸ پیش‌نمایش WebP است. بسته، آرشیو تصاویر اصلی ۱۶K را شامل نمی‌شود.",
  },
  {
    q: "آیا برای اجرای نسخهٔ HTML به حساب یا API نیاز است؟",
    a: "خیر. فایل HTML مستقل است و به حساب کاربری یا API سروری عطاویژن نیاز ندارد. داده‌های شخصی برنامه را با مرورگر و تنظیمات همان دستگاه مدیریت کن.",
  },
];

export const formulas = [
  "F = m · a",
  "ρ = m / V",
  "F = k · |q₁q₂| / r²",
  "v = λ · f",
  "T = 1 / f",
  "E = ½ m v²",
  "V = I · R",
  "P = F / A",
  "Δx = v₀t + ½at²",
  "T = 2π √(m / k)",
];
