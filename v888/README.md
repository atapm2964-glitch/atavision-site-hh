# عطاویژن ۸۸۸ — بازطراحی آفلاین فیزیک متوسطهٔ دوم

> این نسخه **بازطراحی‌شدهٔ ۸۸۸** است و انتشار رسمی نسخهٔ ۸۸.۰.۰.۱۳ نیست. فایل‌ها و بستهٔ رسمی مرجع در ریشهٔ مخزن دست‌نخورده مانده‌اند.

## تحویل اصلی

- `dist/index.html` و `dist/atavision-888.html` — یک فایل HTML مستقل و کاملاً آفلاین (۵٬۷۷۴٬۸۷۲ بایت) شامل ۸۸۸ تصویر، ۸۸۸ المان، ۸۸۸ قابلیت، ۸۸۸ پرسش، ۸۸۸ واژه، ۷٬۱۰۴ جایگذاری، ۲۶ فصل، ۱۱ مدل، ۱۰ فرمول و فونت محلی وزیرمتن.
- `dist/SHA256SUMS.txt` — انگشت‌نگاری فایل و دادهٔ جاسازی‌شده.

## بازتولید کامل از پرامپت

```bash
python3 v888/src/parse_prompt.py        # استخراج ۲۶ فصل، ۱۱ مدل، ۱۰ فرمول، ۴ پرسش، ۵۹ بردار، ۸۳ بند و چهار فهرست ۸۸۸تایی
python3 v888/src/generate_assets.py     # ساخت ۸۸۸ تصویر SVG و ۸۸۸ المان SVG unique
python3 v888/src/generate_questions.py  # ساخت ۸۸۸ پرسش (۳۴×۲۶ + ۴ پرسش مرجع)
python3 v888/src/build.py               # ساخت HTML تک‌فایلی با CSP هش‌دار
python3 v888/scripts/audit-all          # هشت گیت عددی + بررسی رنگ، CSP و آفلاین‌بودن
node --test v888/scripts/test_physics.js
```

دستورهای ممیزی جداگانه: `audit-features`, `audit-images`, `audit-heritage`, `audit-lexicon`, `audit-usage`, `audit-all` در `v888/scripts/`.

## ساختار

| مسیر | محتوا |
|---|---|
| `prompt-88888.txt` | پرامپت مرجع ۸۸٬۸۸۸ واژه‌ای (SHA-256 در `data/prompt_sha256.json`) |
| `src/parse_prompt.py` | استخراج قطعی جداول از پرامپت |
| `src/generate_assets.py` | مولّد ۱٬۷۷۶ SVG برداری منحصربه‌فرد با پالت ۸ رنگ |
| `src/generate_questions.py` | مولّد بانک ۸۸۸ پرسش با پاسخ محاسباتی و توضیح خطای رایج |
| `src/physics.js` | موتور خالص فیزیک (۱۱ مدل مرجع + مدل‌های ارتقا) |
| `src/styles.css` | Arctic Navy، وزیرمتن، شیشهٔ مایع، RTL/LTR، دسترس‌پذیری |
| `src/app.js` | کلیهٔ صفحات، ۳۷ عملیات بنیادین، آزمون، کارنامه، پشتیبان و جست‌وجو |
| `src/build.py` | بسته‌بندی تک‌فایلی و محاسبهٔ هش CSP |
| `data/*.json` | مانیفست‌های ماشین‌خوان |
| `assets/images`, `assets/heritage` | دارایی‌های برداری مستقل |
| `scripts/audit.py` و `audit-*` | ممیزی عددی و امنیتی |
| `reports/` | count-report، content-report، honesty-report |
| `DESIGN.md`, `RESEARCH-LOG.md` | سیستم طراحی و کارنامهٔ پژوهش |

## انتشار

`.github/workflows/pages.yml` پس از اجرای ممیزی‌ها، `v888/dist/index.html` را در ریشهٔ آرتیفکت `platform-dist` قرار می‌دهد تا در `https://atavision.ir` نمایش داده شود؛ کلیهٔ فایل‌های سازگاری ۸۸.۰.۰.۱۳ (`index.html` مخزن، `en/index.html`، `site-release.json` و ZIP رسمی) تغییر نمی‌کنند و مسیرهای پیشین در دسترس می‌مانند.
