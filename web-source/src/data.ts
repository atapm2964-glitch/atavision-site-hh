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
const DRIVE_FILES = {
  html: "https://drive.google.com/file/d/1fejz3PRP8r2ERaA7ARCoy5jZtmhJpLHl/view?usp=drivesdk",
  android: "https://drive.google.com/file/d/1VbUhtgcnAlP140LE-K_XW9uBvAciEKdo/view?usp=drivesdk",
  iphonePwa: "https://drive.google.com/file/d/1C_GSPHH7cnHCTP4lSftDaY-RjxhZZ8Kl/view?usp=drivesdk",
  windows: "https://drive.google.com/file/d/1x2z_dZ17h6G3-vQT36Ph-XB5tWe0mLmA/view?usp=drivesdk",
};

export const platforms: Platform[] = !isEnglish() ? [
  {
    key: "web",
    no: "۰۱",
    title: "وب و نسخهٔ آفلاین",
    tag: "ZIP · HTML",
    icon: Globe,
    desc: "بستهٔ رسمی 88.0.0.13 با HTML مستقل و ۸۸ پیش‌نمایش تصویری همچنان نسخهٔ تأییدشدهٔ سایت است. بستهٔ جداگانهٔ HTML نسخهٔ 88.0.0.3 شامل تصاویر اصلی 16K است و از Google Drive باز می‌شود.",
    available: true,
    actions: [
      { label: "دریافت ZIP رسمی 88.0.0.13", href: OFFLINE_ZIP },
      { label: "بازکردن بستهٔ HTML 88.0.0.3 در Google Drive", href: DRIVE_FILES.html },
    ],
  },
  {
    key: "android",
    no: "۰۲",
    title: "اندروید",
    tag: "APK · 88.0.0.3",
    icon: Smartphone,
    desc: "APK موجود در Drive یک بستهٔ به‌روزرسانی از نسخهٔ قبلی است و طبق گزارش همان Drive همراه بازسازی وب دوباره ساخته نشده است. پیش از نصب، از داده‌ها پشتیبان بگیر؛ نصب روی دستگاه در این بررسی انجام نشده است.",
    available: true,
    actions: [{ label: "بازکردن APK در Google Drive", href: DRIVE_FILES.android }],
  },
  {
    key: "ios",
    no: "۰۳",
    title: "آیفون",
    tag: "PWA · 88.0.0.3",
    icon: TabletSmartphone,
    desc: "این فایل بستهٔ وب PWA است، نه IPA یا برنامهٔ بومی App Store. راه‌اندازی به میزبانی HTTPS و Safari نیاز دارد و سهمیهٔ ذخیره‌سازی مرورگر می‌تواند محتوای آفلاین را محدود کند.",
    available: true,
    actions: [{ label: "بازکردن بستهٔ PWA در Google Drive", href: DRIVE_FILES.iphonePwa }],
  },
  {
    key: "windows",
    no: "۰۴",
    title: "ویندوز",
    tag: "EXE · 88.0.0.3",
    icon: Monitor,
    desc: "نسخهٔ Portable x64 موجود است؛ طبق گزارش Drive این فایل در بازسازی وب به‌روزرسانی نشده و روی Windows اجرا/آزمایش نشده است. تنها در صورتی اجرا کن که به منبع اعتماد داری و فایل را با ابزار امنیتی خودت بررسی کرده‌ای.",
    available: true,
    actions: [{ label: "بازکردن EXE در Google Drive", href: DRIVE_FILES.windows }],
  },
] : [
  { key: "web", no: "01", title: "Web and offline version", tag: "ZIP · HTML", icon: Globe, desc: "The official 88.0.0.13 ZIP with a standalone HTML app and 88 previews remains the verified site release. A separate 88.0.0.3 full-resolution HTML package opens from Google Drive.", available: true, actions: [{ label: "Download official ZIP 88.0.0.13", href: OFFLINE_ZIP }, { label: "Open HTML package 88.0.0.3 in Google Drive", href: DRIVE_FILES.html }] },
  { key: "android", no: "02", title: "Android", tag: "APK · 88.0.0.3", icon: Smartphone, desc: "The Drive APK is an update package from a previous version. According to its Drive release notes, it was not rebuilt with the website refresh; back up app data before installing. Installation on a device was not performed in this review.", available: true, actions: [{ label: "Open APK in Google Drive", href: DRIVE_FILES.android }] },
  { key: "ios", no: "03", title: "iPhone", tag: "PWA · 88.0.0.3", icon: TabletSmartphone, desc: "This is a PWA web package, not an IPA or native App Store app. Setup requires HTTPS hosting and Safari; browser storage quotas may limit offline content.", available: true, actions: [{ label: "Open PWA package in Google Drive", href: DRIVE_FILES.iphonePwa }] },
  { key: "windows", no: "04", title: "Windows", tag: "EXE · 88.0.0.3", icon: Monitor, desc: "A portable x64 EXE is available. According to its Drive release notes it was not rebuilt with the website refresh and was not run/tested on Windows. Only run it if you trust the source and have checked it with your security tools.", available: true, actions: [{ label: "Open EXE in Google Drive", href: DRIVE_FILES.windows }] },
];

export const faqs = isEnglish() ? [
  { q: "Can I download an Android APK here?", a: "A separate 88.0.0.3 APK is linked from Google Drive. Its release notes say it was retained from an earlier build and was not rebuilt with the website refresh; back up your app data and verify the file before installing." },
  { q: "Is an iPhone IPA or separate PWA package available?", a: "An 88.0.0.3 PWA ZIP is linked from Google Drive. It is not a native IPA; hosting/setup requires HTTPS and Safari, and browser storage quotas may limit offline content." },
  { q: "What is included in the official offline package?", a: "The verified 88.0.0.13 ZIP contains a standalone HTML app and 88 WebP previews; the Drive-linked 88.0.0.3 full-resolution HTML ZIP is a separate package." },
  { q: "Is the 88.0.0.3 platform set a fully verified release?", a: "No. Drive's release verification marks it partial: the Android APK and Windows EXE were not rebuilt with the web refresh, and the EXE was not run on Windows. The official 88.0.0.13 ZIP remains the verified site release." },
  { q: "Does the HTML app need an account or API?", a: "No. The standalone HTML app does not require an AtaVision account or server API. Manage app data with your browser and device settings." },
] : [
  {
    q: "آیا APK اندروید در این صفحه قابل دریافت است؟",
    a: "پیوند APK جداگانهٔ 88.0.0.3 در Google Drive قرار دارد. طبق گزارش انتشار، این فایل از نسخهٔ قبلی باقی مانده و همراه بازسازی وب دوباره ساخته نشده است؛ پیش از نصب از داده‌ها پشتیبان بگیر و فایل را بررسی کن.",
  },
  {
    q: "آیا برای آیفون فایل IPA یا بستهٔ PWA وجود دارد؟",
    a: "بستهٔ PWA نسخهٔ 88.0.0.3 در Google Drive قرار دارد، اما IPA یا برنامهٔ بومی نیست؛ راه‌اندازی به HTTPS و Safari نیاز دارد و سهمیهٔ مرورگر ممکن است محتوای آفلاین را محدود کند.",
  },
  {
    q: "بستهٔ رسمی آفلاین چه چیزهایی دارد؟",
    a: "ZIP تأییدشدهٔ 88.0.0.13 شامل HTML مستقل و ۸۸ پیش‌نمایش WebP است؛ بستهٔ HTML کامل 16K نسخهٔ 88.0.0.3 در Drive فایل جداگانه‌ای است.",
  },
  {
    q: "آیا مجموعهٔ پلتفرمی 88.0.0.3 کاملاً تأیید شده است؟",
    a: "خیر. گزارش انتشار Drive وضعیت را جزئی اعلام می‌کند: APK اندروید و EXE ویندوز همراه بازسازی وب دوباره ساخته نشده‌اند و EXE روی Windows اجرا نشده است. ZIP رسمی 88.0.0.13 همچنان انتشار تأییدشدهٔ سایت است.",
  },
  {
    q: "آیا برای اجرای نسخهٔ HTML به حساب یا API نیاز است؟",
    a: "خیر. فایل HTML مستقل است و به حساب کاربری یا API سروری عطاویژن نیاز ندارد. داده‌های شخصی برنامه را با مرورگر و تنظیمات همان دستگاه مدیریت کن.",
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
