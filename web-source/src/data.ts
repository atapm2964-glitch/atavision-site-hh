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

export type ReleaseKey = "html" | "android" | "iphone_pwa" | "iphone_native" | "windows";

export interface PlatformAction {
  label: string;
  href: string;
  release: ReleaseKey;
  download?: string;
  external?: boolean;
}

export interface Platform {
  key: "web" | "android" | "ios" | "windows";
  no: string;
  title: string;
  tag: string;
  icon: LucideIcon;
  desc: string;
  actions: PlatformAction[];
}

const driveDownload = (id: string) => `https://drive.google.com/uc?export=download&id=${id}`;

export const RELEASES = {
  android: {
    id: "1VbUhtgcnAlP140LE-K_XW9uBvAciEKdo",
    href: driveDownload("1VbUhtgcnAlP140LE-K_XW9uBvAciEKdo"),
    bytes: 64433724,
    sha256: "b3ae48e43fda8a69e87bd3769082761ac8eb1de335008395fddd7e30ab4392a2",
    label: "APK اندروید",
  },
  iphone_pwa: {
    id: "1wXgZhNMnAMqcA733nZKvxtW6_8vwB3nu",
    href: driveDownload("1wXgZhNMnAMqcA733nZKvxtW6_8vwB3nu"),
    bytes: 63907397,
    sha256: "a696bfaad78877b16d81ea8b613f709669dcfd50f0c6728f67bc10dbcf47743b",
    label: "بستهٔ PWA آیفون",
  },
  iphone_native: {
    id: "1vxAXTuLe93Y-PHnIBdGpev0irVzf7U3l",
    href: driveDownload("1vxAXTuLe93Y-PHnIBdGpev0irVzf7U3l"),
    bytes: 64228173,
    sha256: "ba1037537319e4963694d2d829ef49571fa052947d0370e12790d25d1462ac7d",
    label: "منبع Xcode آیفون",
  },
  windows: {
    id: "1x2z_dZ17h6G3-vQT36Ph-XB5tWe0mLmA",
    href: driveDownload("1x2z_dZ17h6G3-vQT36Ph-XB5tWe0mLmA"),
    bytes: 117057760,
    sha256: "33838616167229486f09a58987c379ce63d2ee1c7d818d6435375df675c74182",
    label: "EXE قابل‌حمل Windows",
  },
} as const;

export const platforms: Platform[] = [
  {
    key: "web",
    no: "۰۱",
    title: "نسخهٔ وب",
    tag: "HTML",
    icon: Globe,
    desc: "همین صفحهٔ مستقل را به‌صورت یک فایل HTML ذخیره کن. فایل کامل برنامه و آرشیو ۸۸ تصویر اصلی در ZIP جداگانه‌اند.",
    actions: [{ label: "دانلود HTML مستقل", href: "./index.html", release: "html", download: "AtaVision-88.0.0.3-Website-Standalone.html" }],
  },
  {
    key: "android",
    no: "۰۲",
    title: "اندروید",
    tag: "APK",
    icon: Smartphone,
    desc: "APK برای ارتقا از نسخهٔ مرجع 8.8.8.8 ساخته شده است. امضای آن Debug است؛ نصب روی دستگاه واقعی در این بررسی آزموده نشده.",
    actions: [{ label: "دریافت APK", href: RELEASES.android.href, release: "android", external: true }],
  },
  {
    key: "ios",
    no: "۰۳",
    title: "آیفون",
    tag: "PWA",
    icon: TabletSmartphone,
    desc: "بستهٔ PWA برای میزبانی روی HTTPS است. ZIP منبع Xcode است، نه IPA آمادهٔ نصب.",
    actions: [
      { label: "دریافت بستهٔ PWA", href: RELEASES.iphone_pwa.href, release: "iphone_pwa", external: true },
      { label: "دریافت منبع Xcode", href: RELEASES.iphone_native.href, release: "iphone_native", external: true },
    ],
  },
  {
    key: "windows",
    no: "۰۴",
    title: "ویندوز",
    tag: "EXE",
    icon: Monitor,
    desc: "EXE قابل‌حمل ۶۴بیتی است و به WebView2 Runtime نصب‌شده نیاز دارد.",
    actions: [{ label: "دریافت EXE", href: RELEASES.windows.href, release: "windows", external: true }],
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
