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
export const VERSION = "88.0.0.3";

export const faNum = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 2 });
export const fa = (n: number, digits = 2) =>
  new Intl.NumberFormat("fa-IR", { maximumFractionDigits: digits }).format(n);
export const faDigits = (s: string) => s.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d]);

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

export const chapters: Chapter[] = [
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

export const books = [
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
  actions: { label: string; href: string }[];
}

/** لینک‌های واقعی دانلود را اینجا جایگزین کنید */
const DL = SITE_URL + "/#download";

export const platforms: Platform[] = [
  {
    key: "web",
    no: "۰۱",
    title: "نسخهٔ وب",
    tag: "HTML",
    icon: Globe,
    desc: "همین سایت مستقل را به‌صورت یک فایل HTML ذخیره کن. این فایل شامل بستهٔ کامل برنامه و آرشیو ۸۸ تصویر اصلی نیست.",
    actions: [{ label: "دانلود HTML مستقل", href: DL }],
  },
  {
    key: "android",
    no: "۰۲",
    title: "اندروید",
    tag: "APK",
    icon: Smartphone,
    desc: "APK برای ارتقا از نسخهٔ مرجع 8.8.8.8 ساخته شده است. امضای آن Debug است؛ نصب روی دستگاه واقعی در این بررسی آزموده نشده.",
    actions: [{ label: "دریافت APK", href: DL }],
  },
  {
    key: "ios",
    no: "۰۳",
    title: "آیفون",
    tag: "PWA",
    icon: TabletSmartphone,
    desc: "بستهٔ PWA برای میزبانی روی HTTPS است. ZIP منبع Xcode است، نه IPA آمادهٔ نصب.",
    actions: [
      { label: "دریافت بستهٔ PWA", href: DL },
      { label: "دریافت منبع Xcode", href: DL },
    ],
  },
  {
    key: "windows",
    no: "۰۴",
    title: "ویندوز",
    tag: "EXE",
    icon: Monitor,
    desc: "EXE قابل‌حمل ۶۴بیتی است و به WebView2 Runtime نصب‌شده نیاز دارد.",
    actions: [{ label: "دریافت EXE", href: DL }],
  },
];

export const faqs = [
  {
    q: "شرایط به‌روزرسانی نسخهٔ اندروید چیست؟",
    a: "APK نسخهٔ 88.0.0.3 برای نصب‌هایی با همان شناسه و گواهی نسخهٔ مرجع 8.8.8.8 ساخته شده است. این مورد از روی پیکربندی بررسی شده، اما نصب روی دستگاه واقعی آزموده نشده؛ پیش از نصب پشتیبان JSON بگیر.",
  },
  {
    q: "آیا فایل آیفون IPA است؟",
    a: "خیر. بستهٔ PWA وب‌اپ است، نه IPA. آن را با همهٔ فایل‌های همراه روی HTTPS میزبانی کن؛ سپس در Safari می‌توانی آن را به صفحهٔ اصلی اضافه کنی. ZIP منبع Xcode هم IPA نیست؛ ساخت و امضای IPA به Mac، Xcode و حساب توسعه‌دهندهٔ Apple نیاز دارد.",
  },
  {
    q: "آیا همهٔ ۸۸ تصویر آفلاین می‌شوند؟",
    a: "بسته‌های کامل HTML و PWA فایل‌های art را همراه دارند. سهمیهٔ ذخیره‌سازی Safari ممکن است مانع cache شدن همهٔ ۸۸ تصویر در PWA شود؛ ZIP کامل همچنان فایل‌های تصویر را دارد.",
  },
  {
    q: "آیا صفحهٔ معرفی و برنامه آفلاین‌اند؟",
    a: "صفحهٔ معرفی روی میزبان وب باز می‌شود. برنامهٔ HTML پس از استخراج کامل ZIP و نگه‌داشتن پوشهٔ art کنار فایل آفلاین اجرا می‌شود. نصب اولیهٔ PWA به HTTPS نیاز دارد؛ فهرست کتاب‌ها و دریافت فایل‌ها به اینترنت نیاز دارند.",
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
