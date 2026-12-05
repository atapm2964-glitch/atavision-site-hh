# AtaVision — طراحی مرجع از بستهٔ Google Drive

صفحهٔ فارسی با پروژهٔ React/Vite داخل فایل Google Drive با نام `واقعي` ساخته می‌شود. چیدمان، اجزا، رنگ‌ها، تعاملات و سبک حرکت از همان منبع می‌آیند؛ build نهایی به یک `index.html` مستقل تبدیل می‌شود.

- `web-source/` — فایل‌های استخراج‌شده از ZIP مرجع و منبع build.
- `index.html` — خروجی Vite تک‌فایلی که GitHub Pages منتشر می‌کند.
- `site-release.json` — اثرانگشت بستهٔ مرجع و خروجی.
- ZIP آفلاین قبلی `AtaVision-88.0.0.13-Offline-Release.zip` همچنان از [نشانی مستقیم](https://atavision.ir/AtaVision-88.0.0.13-Offline-Release.zip) دریافت می‌شود؛ این فایل با طراحی مرجع جدید یکی نیست.

**تفاوت نسخه:** پروژهٔ داخل ZIP مرجع، نسخهٔ `88.0.0.3` را در محتوا نشان می‌دهد. بنابراین طراحی سایت جدید از همان منبع است، اما محتوای صفحه به‌طور خودکار به نسخهٔ `88.0.0.13` به‌روزرسانی نشده. پیوندهای دانلود در منبع مرجع هم به بخش دریافت همان صفحه می‌روند و لینک مستقیم هر پلتفرم نیستند.

فونت Vazirmatn طبق منبع با Google Fonts بارگیری می‌شود؛ برای بارگیری فونت، مرورگر به اینترنت نیاز دارد. سرور Flask/API یا حساب/همگام‌سازی ابری راه‌اندازی نشده است. مجوزهای Google Drive دست‌کاری نشده‌اند.

## اعتبارسنجی

از ریشهٔ مخزن اجرا کنید:

```bash
cd web-source
npm ci --ignore-scripts
npm run build
cd ..
python3 scripts/validate_site.py
python3 scripts/check_inline_js.py
```

CI پروژهٔ TypeScript را type-check و build می‌کند، سپس hash و برابری خروجی build با صفحهٔ منتشرشده و نحو JavaScript را می‌سنجد.
