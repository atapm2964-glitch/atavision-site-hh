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
const WINDOWS_88_ZIP = "https://drive.google.com/uc?export=download&id=11LPKMmANItbjWJON-MR_qNpGOcDcvHso";

export const platforms: Platform[] = !isEnglish() ? [
  {
    key: "android",
    no: "۰۱",
    title: "اندروید",
    tag: "Android · Myket",
    icon: Smartphone,
    desc: "نسخهٔ اندروید عطاویژن از فروشگاه مایکت در دسترس است. جزئیات نسخه و سازگاری دستگاه را در صفحهٔ مایکت بررسی کن؛ نصب برنامه روی دستگاه در این بررسی انجام نشده است.",
    available: true,
    actions: [{ label: "نصب از مایکت", href: "https://myket.ir/app/ir.atavision.physics" }],
  },
  {
    key: "windows",
    no: "۰۲",
    title: "ویندوز",
    tag: "ZIP · 8.8",
    icon: Monitor,
    desc: "پیوند ZIP ویندوز 8.8 در Google Drive برای هر کسی که لینک را دارد قابل‌دسترسی است. فایل در این بررسی دریافت نشده است؛ پیش از اجرا، محتوا و ناشر را بررسی کن.",
    available: true,
    actions: [{ label: "دانلود Windows 8.8 (ZIP)", href: WINDOWS_88_ZIP }],
  },
] : [
  { key: "android", no: "01", title: "Android", tag: "Android · Myket", icon: Smartphone, desc: "AtaVision for Android is available from the Myket store. Check its listing for version details and device compatibility; installation was not tested on a device in this review.", available: true, actions: [{ label: "Install from Myket", href: "https://myket.ir/app/ir.atavision.physics" }] },
  { key: "windows", no: "02", title: "Windows", tag: "ZIP · 8.8", icon: Monitor, desc: "The Windows 8.8 ZIP is linked from Google Drive and is available to anyone with the link. It was not downloaded in this review; inspect the archive and publisher before running it.", available: true, actions: [{ label: "Download Windows 8.8 (ZIP)", href: WINDOWS_88_ZIP }] },
];

export const faqs = isEnglish() ? [
  { q: "Where can I get AtaVision for Android?", a: "The Android app is listed on Myket. Check its listing for version details and device compatibility; installation was not tested on a device in this review." },
  { q: "How do I download the Windows 8.8 package?", a: "Use the Windows 8.8 ZIP button in the downloads section. It starts a Google Drive download; Drive may show a confirmation for this large archive. The archive was not downloaded or tested in this review." },
  { q: "Is the Windows 8.8 package verified by this website?", a: "No. The site links to the ZIP supplied for version 8.8, but its contents and installation were not independently verified here. Inspect it with your security tools before running the installer." },
  { q: "What download options are currently available?", a: "The current choices are Android through Myket and the Windows 8.8 ZIP through Google Drive. Drive may ask for confirmation for the large archive." },
] : [
  {
    q: "نسخهٔ اندروید عطاویژن را از کجا بگیرم؟",
    a: "برنامهٔ اندروید در مایکت فهرست شده است. جزئیات نسخه و سازگاری دستگاه را در صفحهٔ فروشگاه بررسی کن؛ نصب روی دستگاه در این بررسی انجام نشده است.",
  },
  {
    q: "بستهٔ Windows نسخهٔ 8.8 را چطور دانلود کنم؟",
    a: "از دکمهٔ ZIP ویندوز 8.8 در بخش دریافت استفاده کن. دانلود از Google Drive آغاز می‌شود؛ ممکن است Drive برای این فایل بزرگ تأیید جداگانه بخواهد. این آرشیو در این بررسی دریافت یا آزمایش نشده است.",
  },
  {
    q: "آیا بستهٔ Windows 8.8 در این سایت تأیید شده است؟",
    a: "خیر. سایت به ZIP ارائه‌شده برای نسخهٔ 8.8 پیوند می‌دهد، اما محتویات و نصب آن در اینجا مستقلاً بررسی نشده است. پیش از اجرای نصب‌کننده، فایل را با ابزار امنیتی خودت بررسی کن.",
  },
  {
    q: "اکنون چه گزینه‌هایی برای دریافت وجود دارد؟",
    a: "گزینه‌های فعلی شامل اندروید از مایکت و ZIP ویندوز 8.8 از Google Drive هستند. ممکن است Drive برای آرشیو بزرگ تأیید بخواهد.",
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
