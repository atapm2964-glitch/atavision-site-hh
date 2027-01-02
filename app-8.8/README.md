# عطاویژن ۸٫۸ — ارتقای عملکرد (Performance r1)

> این پوشه، **همان برنامهٔ AtaVision 8.8** است (استخراج‌شده از فایل
> `AtaVision-8.8.apk` در Google Drive)، با بهینه‌سازی اساسی سرعت و روانی.
> برنامهٔ جدید ساخته نشده است؛ فقط دارایی‌ها و مسیر بارگذاری تصویر ارتقا یافتند.

## مبنای ارتقا (فایل مرجع)

| مورد | مقدار |
|---|---|
| فایل | `AtaVision-8.8.apk` (Google Drive) |
| حجم APK | ۵۱٬۹۶۸٬۹۴۸ بایت |
| MD5 (Drive) | `11202819424e94434c2f7b3266159349` |
| پوستهٔ اندروید | Kotlin ‏(`ir.fizikland.atavision.ios27v905.MainActivity`) + WebView + WebViewAssetLoader |
| محتوای برنامه | `assets/index.html` + ‏`assets/art/` + ‏`assets/preview/` + فونت و رسانهٔ محلی |

## چه چیزی ارتقا یافت (با عدد، قبل ← بعد)

| بخش | قبل | بعد |
|---|---:|---:|
| مجموع دارایی‌های assets (بازنشده) | ≈ 69,110,823 B | **10,341,710 B** ‏(−85٪) |
| `index.html` | 4,603,995 B | **3,939,395 B** |
| عکس‌های پیش‌نمایش قبلی | ۲۸۸ فایل WebP ‏(9,708,630 B) | **حذف کامل** |
| نسخهٔ تکراری پیش‌نمایش‌ها به‌صورت JS ‏Base64 | ۲۸۸ فایل ‏(12,992,507 B) | **حذف کامل** |
| تصاویر اصلی (ماژول‌های JS ‏Base64) | ۲۸۸ فایل ‏(35,310,686 B) | **۲۸۸ فایل WebP واقعی ‏(6,075,774 B)** |
| عکس اصلی (Hero، ماژول PNG ‏Base64) | 2,076,388 B | **`science-hero.webp` ‏35,644 B** |
| فایل‌های مردهٔ `app-code/` | 2,590,253 B | **حذف** (قبلاً داخل index.html اینلاین بودند و هیچ‌جا لود نمی‌شدند) |
| فونت وزیرمتن | Base64 داخل CSS ‏+ نسخهٔ فایلی بلااستفاده | فایل‌های `.woff2` واقعی در `local-fonts/` |
| تصاویر اینلاین تکراری داخل HTML | ۲× پس‌زمینهٔ WebP ‏+ ۲× لوگوی PNG | فایل واقعی یکتا در `local-media/` |
| آیکن سایت (favicon) | PNG ‏Base64 ‏حدود ۴۱ کیلوبایت | SVG چشم ‏کمتر از ۱ کیلوبایت |

برآورد حجم APK جدید پس از بازسازی در پروژهٔ اندروید: حدود **۱۰ مگابایت** (به‌جای ۵۲)؛
عدد قطعی پس از بیلد و امضا در Android Studio مشخص می‌شود.

## حذف دقیقاً چه چیزی؟ (دستور «حذف ۲۸۸ عکس قبلی»)

هر ۲۸۸ عکس قبلی در دو نسخه ذخیره شده بودند: فایل‌های `assets/preview/*.webp` و
ماژول‌های Base64 متناظرشان در `assets/art/preview-*.js`. هر دو نسخه کامل حذف شدند
و ممیزی (`scripts/audit-upgrade.py`) نبودنشان را اثبات می‌کند. به‌جای آن‌ها، تصویر
اصلی هر موضوع مستقیم و در یک مرحله با فایل `art/<id>.webp` بارگذاری می‌شود؛
تا وقتی عکس‌های جدید تولید شوند، جای خالی با placeholder سرمه‌ایِ هم‌سبک عکس اصلی پر می‌شود.

## بازبینی متن‌ها (r2)

همهٔ متن‌های نمایشی برنامه بازبینی شدند (۱۰٬۴۷۷ قطعهٔ یکتای فارسی به‌همراه جست‌وجوی جداگانهٔ ادعاهای انگلیسی). بخش بزرگی از متن‌های آموزشی و رابط کاربری از قبل محدودیت‌هایشان را صریح می‌گفتند — مثل این‌که نمرهٔ برنامه معدل یا تراز کنکور نیست، واژه‌نامه کامل نیست، و یادآوری اعلان سیستم نیست — و دست‌نخورده ماندند. چیزی که عوض شد ادعاهای بزرگ، شعارهای تبلیغاتی و عددهای تأییدنشدنی بود: ۳۸ جایگزینی قاعده‌ای (۴۲ وقوع) در اسکریپت ساخت ثبت شده‌اند. ادعای تصاویر ۱۵۳۶۰×۹۶۰۰ و ۱۶K به شرح واقعی تبدیل شد (فایل‌های داخل برنامه WebP با عرض حداکثر ۱۲۸۰ پیکسل‌اند و بستهٔ جداگانه فقط وقتی پذیرفته می‌شود که ساختار و هش هر ۲۸۸ فایل با فهرست داخلی بخواند)، شعارهایی مثل «همه‌چیز اینجاست» و «فیزیک را ببین؛ آینده را درک کن» با شرح مستقیم کار صفحه جایگزین شدند، برچسب «تسلط عالی» برای نمرهٔ آزمون به «بیشتر پاسخ‌ها درست بود» تغییر کرد، و ابعاد نمایشی تصویر پیش‌نمایش و پسوند نام فایل دانلودی با فایل‌های واقعی هماهنگ شدند. ممیزی نبودن عبارت‌های قدیمی را کنترل می‌کند. نام‌های داخل فهرست بستهٔ ZIP (مثل `MANIFEST-16K-288.json` و `export-16k/...`) شناسهٔ سازگاری برای بستهٔ اختیاری کاربرند، نه ادعای تبلیغاتی، و عمداً تغییر نکردند.

## بازطراحی رابط کاربری (r3) — Liquid Glass

لایهٔ نهایی CSS با شناسهٔ `ata88-liquid-redesign` (آخرین بلوک استایل، داخل اسکریپت ساخت) رابط را به زبان طراحی iOS 27 و One UI نزدیک می‌کند، بدون تغییر در ساختار DOM یا منطق برنامه: نوار بالا و سایدبار (در دسکتاپ) به‌صورت شناور با حاشیه و گوشهٔ گرد بزرگ روی محتوا می‌نشینند، نوار پایینی شیشه‌ای (`dock`) ابری قوی‌تر می‌گیرد، کارت محتوای هیرو پنل شیشه‌ای روی عکس اصلی می‌شود، دکمه‌ها کپسولی شدند با حداقل ارتفاع ۴۸ پیکسل و بازخورد فشردن فنری، فیلدها و دیالوگ‌ها و پیام‌ها (toast) هم سطح شیشه‌ای گرفتند. جهت iOS 27 روی خوانایی بیشتر است — لبهٔ بیرونی شیشه تیره‌تر و لبهٔ نورانی بالایی روشن‌تر از قبل شد و اشباع رنگ در بلر بالا رفت — و از One UI جهتِ سایهٔ لایه‌ای زیر کنترل‌ها و نوار پایینی و دکمه‌های کپسولی گرفته شد. مشخصات اختصاصی و دارایی‌های اپل یا سامسونگ کپی نشده‌اند؛ این تفسیر CSS از زبان طراحی آن‌هاست و مشخصات One UI 9.5 هنوز در نسخهٔ آزمایشی گزارش شده است.

دو تصمیم عمدی برای سرعت: کارت‌های گالری ۲۸۸تایی شیشهٔ نیمه‌شفاف سبک گرفتند ولی `backdrop-blur` واقعی ندارند تا اسکرول روی گوشی ضعیف نشود (بلر واقعی فقط روی سطوح ثابت کروم است)، و در حالت `prefers-reduced-transparency` همهٔ سطوح شیشه‌ای به پس‌زمینهٔ مات برمی‌گردند و در `prefers-reduced-motion` حرکت‌های فنری حذف می‌شوند.

از پلاگین‌ها/مرجع‌های نام‌برده: راهنمای Taste Skill (مخزن Leonxlnx/taste-skill در GitHub) خوانده و اصولش (حفظ هویت و اسکوپ ویرایش، اول بزرگ‌ترین مسئله) اعمال شد؛ فایل طراحی Apple از VoltAgent/awesome-design-md برای توکن‌ها خوانده شد (بلر اشباع‌شده در حد `blur(20px) saturate(180%)`، دکمهٔ کپسولی، هدف لمسی حداقل ۴۴ پیکسل)؛ اصول Web Design Guidelines در لایه لحاظ شد (فوکوس نمایان دست‌نخورده، کنتراست با لبهٔ تیره‌تر، احترام به کاهش حرکت و شفافیت). اسکریپت‌های نصب آن مخازن اجرا نشدند چون داخل خود برنامه لازم نبودند. Playwright CLI نسخهٔ ۱٫۶۶٫۱ در `app-8.8` نصب شد و تست‌های شیشه و سرریز موبایل به `tests/smoke.spec.mjs` اضافه شدند؛ دانلود مرورگر Playwright در سندباکس این محیط به شبکهٔ بیرونی محدود است و انجام نشد، پس گیت اجرایی این نوبت ممیزی استاتیک (۳۶/۳۶) + تست بوت jsdom بود و اجرای Playwright روی ماشین شما یا CI انجام می‌شود (`npm --prefix app-8.8 test` پس از `npx playwright install chromium`).

## موتورها و زبان‌ها — تصمیم صادقانه

سرعت از «اسم زبان» نمی‌آید، از معماری می‌آید. انتخاب‌های فعلی حفظ شدند چون برای یک اپ
آفلاین WebView بهترین‌اند و تعویضشان یعنی ساخت برنامهٔ جدید (خارج از دستور کار):

- **Kotlin + WebView (V8) + WebViewAssetLoader** در پوستهٔ اندروید — بدون تغییر.
- **رمزگشایی نیتیو تصویر توسط مرورگر**: قبلاً هر تصویر دو بار به‌صورت اسکریپت Base64
  لود، با `atob` به بایت تبدیل و parse می‌شد؛ حالا `<img>` مستقیم فایل WebP را می‌خواند.
  حافظهٔ رمزگشایی هر تصویر از ≈17MB ‏(2624×1632) به ≈4MB ‏(1280×~800) رسید.
- **Python** برای خط لولهٔ ساخت/ممیزی (قطعی و بازتولیدپذیر)، **Node/Playwright** برای تست.

## لنزهای طراحی اعمال‌شده

- **Taste**: سلسله‌مراتب آرام و خلوت؛ رنگ تازه‌ای وارد هویت نشد — placeholder جدید از
  پالت و فرم عکس اصلی (چشم نورانی، لنز، منشور، سرمه‌ای مغاکی) نمونه‌برداری شد.
- **Web Design Guidelines**: متن جایگزین فارسی/انگلیسی همهٔ تصاویر حفظ شد؛ فوکوس و کنتراست قبلی دست‌نخورده؛
  `touch-action: manipulation` برای حذف تأخیر لمس؛ احترام به `prefers-reduced-motion` تقویت شد.
- **Awesome Design**: حالت بارگذاری که قبلاً فلش سفید/شفاف بود، حالا یک قاب سرمه‌ای طراحی‌شده است؛
  عکس اصلی با preload در اولین لحظه در دسترس است؛ ریتم بصری Arctic Navy بدون تغییر ماند.
- **Playwright CLI**: تست دود و عملکرد در `tests/smoke.spec.mjs` آماده است
  (`npm --prefix app-8.8 test`). در این محیط سندباکس، باینری مرورگر Playwright در دسترس CDN نیست؛
  به‌جایش همین گیت‌ها اجرا شدند: ممیزی استاتیک ۲۶/۲۶، ‏`node --check` هر ۲۲ اسکریپت،
  و تست بوت با jsdom (رندر شدن #app و تعویض خودکار placeholder با `art/<id>.webp`).

## سبک عکس اصلی

مشخصات کامل سبک عکس اصلی (ترکیب‌بندی، پالت، پرامپت آمادهٔ تولید و قواعد خروجی) در
[`IMAGE-STYLE.md`](IMAGE-STYLE.md) ثبت شده است. در این نوبت عکس تازه‌ای تولید نشد؛
طبق پیام‌های بعدی شما و با سبک اعلامی‌تان، هر ۲۸۸ جای خالی با فایل‌های
`assets/art/<id>.webp` پر می‌شوند (فهرست و هش‌ها در `assets-manifest.json`).

## بازسازی و ممیزی

```bash
# 1) فایل APK را در google_drive/ بگذارید (دانلود از Drive)
# 2) ساخت نسخهٔ ارتقایافته از روی APK:
python3 app-8.8/scripts/build-upgrade.py
# 3) ممیزی:
python3 app-8.8/scripts/audit-upgrade.py
# 4) تست مرورگر (اختیاری، نیازمند نصب Playwright):
npm --prefix app-8.8 install && npx --prefix app-8.8 playwright install chromium
npm --prefix app-8.8 test
```

## اعمال روی پروژهٔ اندروید (بیلد APK نهایی)

محتوای `app-8.8/assets/` را دقیقاً روی `app/src/main/assets/` پروژهٔ Kotlin خود جایگزین کنید
(چیدمان همان قبلی است: `index.html` ‏، `art/` ‏، `local-fonts/` ‏، `local-media/`)،
سپس با کلید امضای اصلی پروژه بیلد بگیرید و `versionCode` را بالا ببرید.
این مخزن پروژهٔ اندروید و کلید امضا را ندارد؛ بنابراین APK امضاشده در این محیط ساخته نشد
و ZIP دارایی‌های آماده در Drive بارگذاری شده است.

## هزینه‌های باقی‌مانده و گام‌های بعدی (پیشنهاد صادقانه)

1. دادهٔ `PHYSICS_DATA` ‏(حدود ۲٫۲۵MB) هنوز درون `index.html` اینلاین و در بوت parse می‌شود؛
   گام بعدی: بارگذاری تنبل هنگام بازشدن بخش مطالعه.
2. ۶۳ بلوک استایل تاریخی دست‌نخورده ماندند (ادغام/مینیفای تهاجمی ریسک رگرسیون دارد)؛
   فقط یک بلوک کوچک perf/polish اضافه شد.
3. سه لودر اسکریپتی تصویر حذف شدند؛ مسیر دانلود/خروجی تصویر با `fetch` فایل WebP کار می‌کند
   و هش‌های `bundledHashes` برای بایت‌های جدید بازمحاسبه و در ممیزی تأیید شدند.

## فونت و آیکون برنامه (r4)

- **فونت:** همهٔ زنجیره‌های فونت رابط کاربری با Vazirmatn شروع می‌شوند (همان فایل‌های متغیر woff2 موجود در `local-fonts/`). زنجیره‌هایی که با B Nazanin یا «Ata Nazanin» شروع می‌شدند اصلاح شدند؛ این قلم‌ها فقط از نوع local بودند و روی گوشی در دسترس نبودند، برای همین گوشی به قلم سیستمی برمی‌گشت. اولویت‌های Segoe UI، Inter، Montserrat و system-ui هم به Vazirmatn تغییر کردند و Tahoma به‌عنوان جایگزین پشتیبان مانده است.
- **آیکون داخل برنامه:** فاوآیکون به فایل `assets/app-icon.webp` (‏۵۱۲×۵۱۲، ساخته‌شده از `icon-source.png`) تغییر کرد. صفحهٔ «درباره» و ویزارد آیکونشان را از همان لینک فاوآیکون می‌گیرند، پس هر سه جا یک آیکون دیده می‌شود.
- **آیکون لانچر اندروید:** همان تصویر در هر پنج چگالی mipmap برنامه (۴۸ تا ۱۹۲ پیکسل) جایگزین شد؛ جایگزینی در `scripts/build-apk.py` انجام می‌شود.
- ممیزی: ۴۰ از ۴۰ قبول. APK با همان کلید امضای قبلی و امضای v2 اصلاح‌شده (شناسهٔ الگوریتم 0x0103) ساخته شده است.

## سرعت و نرمی همه‌جای برنامه (r5)

- **بلور زنده فقط روی نوارهای ثابت:** در CSS نهایی برنامه `backdrop-filter` در ۳۱۲ جا اعلام شده بود و روی گوشی هنگام اسکرول بارِ پردازشی سنگینی ایجاد می‌کرد. از این نسخه بلور زنده فقط روی topbar، ‏sidebar، داک پایینی، کارت هیرو و دیالوگ‌ها می‌ماند؛ بقیهٔ عناصر همان پرکردن شیشه‌ای نیمه‌شفاف و سایه را دارند اما بدون بلور زنده.
- **رد شدن رندر کارت‌های بیرون صفحه:** روی `.card` مقدار `content-visibility:auto` گذاشته شد تا مرورگر کارت‌های خارج از دید را رندر نکند.
- **حرکت‌های سبک‌تر:** ترنزیشن دکمه‌ها، کارت‌ها، پیِل‌ها و لینک‌های کناری فقط روی transform، opacity و رنگ‌ها انجام می‌شود (سایه و فیلتر دیگر متحرک نیستند و رنگ پس‌زمینه هنگام اسکرول دوباره نقاشی نمی‌شود).
- ورود نرم دیالوگ و صفحهٔ شروع با حرکت کوچک opacity/جابه‌جایی و منحنی فنری؛ در حالت reduced-motion این حرکت‌ها خاموش‌اند.
- اسکرول‌بار باریک و نیمه‌شفاف، رنگ انتخاب متن، خاموش کردن هایلایت لمسی و تأخیر دابل‌تپ (`touch-action: manipulation`).
- **پری‌لود فونت:** دو فایل اصلی Vazirmatn (‏۱۰۹ و ۴۶ کیلوبایت) با `rel=preload` زودتر بار می‌شوند تا متن از ابتدا با قلم درست دیده شود.

اندازه‌گیری صادقانه: بررسی شد که هیچ بلوک `<style>` کاملاً تکراری در فایل نیست (۶۵ بلوک بررسی شد، صفر تکراری)؛ کامنت‌های HTML حدود ۵٫۵ کیلوبایت‌اند و بیشترشان اطلاعیهٔ مجوز/انتساب (OFL و MIT) هستند و حذف نشدند. حجم `index.html` برابر ۳٬۹۴۷٬۹۱۶ بایت است که بیشترش محتوای درسی و دادهٔ تصاویر است. عدد FPS روی گوشی واقعی اینجا قابل اندازه‌گیری نیست و قضاوت نهایی با تجربهٔ کاربر روی دستگاهش است. پوستهٔ Kotlin/WebView دست‌نخورده مانده، چون سورس و ابزار بیلد اندروید در دسترس نیست.

## بازسازی تصاویر با سبک تازه (r6، در جریان)

- درخواست کاربر: تصاویر قبلی حذف و ۸۸۸ تصویر تازه با سبک کاشی خمیری (IMAGE-STYLE.md، سبک دوم) و تم پالت سرمه‌ای برنامه، در کل برنامه ساخته شود.
- فهرست موضوع‌ها در `art-topics-888.json` است: ۲۸۸ موضوع فعلی + ۶۰۰ موضوع تازه (`t001` تا `t600`).
- پیشرفت دستهٔ ۱: تعداد ۱۰ تصویر تازه ساخته و جایگزین شدند (`c-g10c1`، `g-g10c1-a`، `g-g10c1-b`، `c-g10c2`، `g-g10c2-a`، `g-g10c2-b`، `c-g10c3`، `g-g10c3-a`، `g-g10c3-b`، `c-g10c4`). فایل‌های PNG در `new-art-src/` می‌مانند و بیلدر آن‌ها را به WebP تبدیل می‌کند.
- سقف ساخت تصویر در هر پیام ۱۰ عدد است؛ دسته‌های بعدی در پیام‌های بعدی ادامه پیدا می‌کنند. اول صف بعدی: `g-g10c4-a` و `g-g10c4-b`.
- عکس قبلیِ هر موضوع فقط وقتی کنار گذاشته می‌شود که نسخهٔ تازهٔ همان شناسه ساخته شود تا برنامه در میانهٔ کار بی‌تصویر نماند. رجیستری ART پس از تکمیل تصویرهای هر دسته به‌روزرسانی می‌شود.

- دستهٔ ۲ (۱۰ تصویر): `g-g10c4-a`، `g-g10c4-b`، `c-g10c5`، `g-g10c5-a`، `g-g10c5-b`، `c-g11c1`، `g-g11c1-a`، `g-g11c1-b`، `c-g11c2`، `g-g11c2-a` — مجموع تا اینجا: ۲۰ از ۸۸۸. صف بعدی از `g-g11c2-b` ادامه دارد.

- دستهٔ ۳ (۱۰ تصویر): `g-g11c2-b`، `c-g11c3`، `g-g11c3-a`، `g-g11c3-b`، `c-g11c4`، `g-g11c4-a`، `g-g11c4-b`، `c-g12c1`، `g-g12c1-a`، `g-g12c1-b` — مجموع تا اینجا: ۳۰ از ۸۸۸.

- دستهٔ ۴ (۱۰ تصویر): `c-g12c2`، `g-g12c2-a`، `g-g12c2-b`، `c-g12c3`، `g-g12c3-a`، `g-g12c3-b`، `c-g12c4`، `g-g12c4-a`، `g-g12c4-b`، `c-g12c5` — مجموع تا اینجا: ۴۰ از ۸۸۸.

- دستهٔ ۵ (۱۰ تصویر): `g-g12c5-a`، `g-g12c5-b`، `c-g12c6`، `g-g12c6-a`، `g-g12c6-b`، `c-e10c1`، `g-e10c1-a`، `g-e10c1-b`، `c-e10c2`، `g-e10c2-a` — مجموع تا اینجا: ۵۰ از ۸۸۸.

- دستهٔ ۶ (۱۰ تصویر): `g-e10c2-b`، `c-e10c3`، `g-e10c3-a`، `g-e10c3-b`، `c-e10c4`، `g-e10c4-a`، `g-e10c4-b`، `c-e11c1`، `g-e11c1-a`، `g-e11c1-b` — مجموع تا اینجا: ۶۰ از ۸۸۸.

- دستهٔ ۷ (۱۰ تصویر): `c-e11c2`، `g-e11c2-a`، `g-e11c2-b`، `c-e11c3`، `g-e11c3-a`، `g-e11c3-b`، `c-e12c1`، `g-e12c1-a`، `g-e12c1-b`، `c-e12c2` — مجموع تا اینجا: ۷۰ از ۸۸۸. (APK دستهٔ ۷ محلی ساخته و راستی‌آزمایی شد؛ آپلود در درایو به سقف موقت رسید و در پیام بعد بارگذاری می‌شود.)

- دستهٔ ۸ (۱۰ تصویر): `g-e12c2-a`، `g-e12c2-b`، `c-e12c3`، `g-e12c3-a`، `g-e12c3-b`، `c-e12c4`، `g-e12c4-a`، `g-e12c4-b`، `ui-home`، `ui-wizard` — مجموع تا اینجا: ۸۰ از ۸۸۸. (دستهٔ ۷ پس از سقف موقت آپلود، در پیام بعد با موفقیت در درایو ثبت شد.)

- دستهٔ ۹ (۱۰ تصویر): `ui-chapters`، `ui-quiz`، `ui-formulas`، `ui-analysis`، `ui-badges`، `ui-settings`، `ui-help`، `ui-about`، `ai-001-measure-vernier`، `ai-002-measure-micrometer` — مجموع تا اینجا: ۹۰ از ۸۸۸.

- دستهٔ ۱۰ (۱۰ تصویر): `ai-003-density-displacement`، `ai-004-si-prefixes`، `ai-005-vector-components`، `ai-006-position-time-graph`، `ai-007-velocity-time-area`، `ai-008-acceleration-cart`، `ai-009-free-fall`، `ai-010-relative-motion-trains`، `ai-011-projectile-trajectory`، `ai-012-circular-motion` — مجموع تا اینجا: ۱۰۰ از ۸۸۸.

- دستهٔ ۱۱ (۱۰ تصویر): `ai-013-newton-inertia`، `ai-014-newton-second-force-cart`، `ai-015-action-reaction`، `ai-016-incline-force-components`، `ai-017-friction-block`، `ai-018-pulley-tension`، `ai-019-momentum-collision-carts`، `ai-020-impulse-airbag`، `ai-021-torque-lever`، `ai-022-mechanical-work` — مجموع تا اینجا: ۱۱۰ از ۸۸۸.

- دستهٔ ۱۲ (۱۰ تصویر): `ai-023-mechanical-energy-conservation`، `ai-024-gravitational-potential-energy`، `ai-025-center-of-mass-balance`، `ai-026-hydrostatic-pressure`، `ai-027-hydraulic-press`، `ai-028-buoyancy-archimedes`، `ai-029-bernoulli-airfoil`، `ai-030-fluid-flow-laminar-turbulent`، `ai-031-thermal-expansion-bridge`، `ai-032-calorimetry-mixing` — مجموع تا اینجا: ۱۲۰ از ۸۸۸.

- دستهٔ ۱۳ (۱۰ تصویر): `ai-033-conduction-metal-rods`، `ai-034-heat-transfer-convection-radiation`، `ai-035-kinetic-theory-gas`، `ai-036-piston-isothermal-cycle`، `ai-037-heat-engine-carnot`، `ai-038-ideal-gas-pressure-volume`، `ai-039-coulomb-force-charges`، `ai-040-electric-field-dipole`، `ai-041-equipotential-surfaces`، `ai-042-parallel-plate-capacitor` — مجموع تا اینجا: ۱۳۰ از ۸۸۸.

- دستهٔ ۱۴ (۱۰ تصویر): `ai-043-series-circuit`، `ai-044-parallel-circuit`، `ai-045-ohm-law-resistor`، `ai-046-kirchhoff-circuit-loop`، `ai-047-solenoid-electromagnet`، `ai-048-magnetic-field-current-wire`، `ai-049-lorentz-force-charge`، `ai-050-dc-motor`، `ai-051-faraday-induction-coil`، `ai-052-lenz-law-ring` — مجموع تا اینجا: ۱۴۰ از ۸۸۸. از این دسته به بعد هر دسته پس از ساخت در همین شاخهٔ گیت‌هاب کامیت و پوش می‌شود.

- دستهٔ ۱۵ (۱۰ تصویر): `ai-053-transformer-coils`، `ai-054-ac-waveform`، `ai-055-spring-mass-oscillation`، `ai-056-simple-pendulum`، `ai-057-transverse-wave-string`، `ai-058-standing-wave-resonance`، `ai-059-doppler-sound`، `ai-060-interference-ripple-tank`، `ai-061-diffraction-single-slit`، `ai-062-wave-refraction-prism` — مجموع تا اینجا: ۱۵۰ از ۸۸۸.

- دستهٔ ۱۶ (۱۰ تصویر): `ai-063-total-internal-reflection-fiber`، `ai-064-young-double-slit`، `ai-065-convex-lens-ray-diagram`، `ai-066-electromagnetic-spectrum`، `ai-067-photoelectric-effect`، `ai-068-bohr-energy-levels`، `ai-069-hydrogen-emission-spectrum`، `ai-070-laser-coherent-light`، `ai-071-rutherford-scattering`، `ai-072-radioactive-decay-half-life` — مجموع تا اینجا: ۱۶۰ از ۸۸۸.

- دستهٔ ۱۷ (۱۰ تصویر): `ai-073-nuclear-fission-chain`، `ai-074-nuclear-fusion-stars`، `ai-075-mass-energy-equivalence`، `ai-076-induction-coil-magnet`، `ai-077-eddy-current-brake`، `ai-078-force-current-wire`، `ai-079-capacitor-charging-rc`، `ai-080-resistance-wire-resistivity`، `ai-081-kepler-elliptical-orbit`، `ai-082-gravitational-field-lines` — مجموع تا اینجا: ۱۷۰ از ۸۸۸.

- دستهٔ ۱۸ (۱۰ تصویر): `ai-083-satellite-orbit`، `ai-084-inertia-seatbelt`، `ai-085-inclined-plane-forces`، `ai-086-pulley-mechanical-advantage`، `ai-087-spring-potential-energy`، `ai-088-specific-heat-capacity`، `ai-089-phase-change-latent-heat`، `ai-090-conduction-thermal-equilibrium`، `ai-091-continuity-equation-pipe`، `ai-092-manometer-pressure` — مجموع تا اینجا: ۱۸۰ از ۸۸۸.

- دستهٔ ۱۹ (۱۰ تصویر): `ai-093-longitudinal-wave-spring`، `ai-094-resonance-tube`، `ai-095-reflection-plane-mirror`، `ai-096-concave-mirror-image`، `ai-097-photon-transition`، `ai-098-cloud-chamber-tracks`، `ai-099-photovoltaic-solar-cell`، `ai-100-electron-diffraction`، `ai-101-measurement-uncertainty`، `ai-102-parallax-reading` — مجموع تا اینجا: ۱۹۰ از ۸۸۸.

- دستهٔ ۲۰ (۱۰ تصویر): `ai-103-dimensional-analysis`، `ai-104-calibrated-balance`، `ai-105-significant-figures`، `ai-106-capillary-action`، `ai-107-viscosity-flow`، `ai-108-terminal-velocity-fluid`، `ai-109-surface-tension-droplet`، `ai-110-hydraulic-lift`، `ai-111-kinetic-energy-rolling`، `ai-112-spring-energy-storage` — مجموع تا اینجا: ۲۰۰ از ۸۸۸.

- دستهٔ ۲۱ (۱۰ تصویر): `ai-113-work-energy-ramp`، `ai-114-mechanical-power-winch`، `ai-115-energy-efficiency`، `ai-116-thermometer-equilibrium`، `ai-117-conduction-compare`، `ai-118-convection-current`، `ai-119-thermal-radiation`، `ai-120-latent-heat-melting`، `ai-121-piston-volume-gas`، `ai-122-adiabatic-expansion` — مجموع تا اینجا: ۲۱۰ از ۸۸۸.

- دستهٔ ۲۲ (۱۰ تصویر): `ai-123-thermodynamic-cycle`، `ai-124-heat-pump-cycle`، `ai-125-entropy-microscopic`، `ai-126-charging-by-contact`، `ai-127-electroscope-induction`، `ai-128-field-point-charge`، `ai-129-capacitor-dielectric`، `ai-130-electric-potential-landscape`، `ai-131-battery-internal-resistance`، `ai-132-mixed-resistor-network` — مجموع تا اینجا: ۲۲۰ از ۸۸۸.

- دستهٔ ۲۳ (۱۰ تصویر): `ai-133-joule-heating-wire`، `ai-134-filament-nonohmic`، `ai-135-electric-power-transfer`، `ai-136-magnetic-parallel-wires`، `ai-137-magnetic-domains`، `ai-138-compass-field-mapping`، `ai-139-magnetic-force-rail`، `ai-140-magnetic-flux-surface`، `ai-141-moving-magnet-induction`، `ai-142-ac-generator-rotation` — مجموع تا اینجا: ۲۳۰ از ۸۸۸.

- دستهٔ ۲۴ (۱۰ تصویر): `ai-143-self-induction-coil`، `ai-144-induction-cooktop`، `ai-145-magnetic-braking`، `ai-146-photogate-motion`، `ai-147-displacement-path`، `ai-148-elevator-acceleration`، `ai-149-stroboscopic-motion`، `ai-150-velocity-reversal`، `ai-151-elevator-apparent-weight`، `ai-152-drag-terminal-fall` — مجموع تا اینجا: ۲۴۰ از ۸۸۸.

- دستهٔ ۲۵ (۱۰ تصویر): `ai-153-spring-force-cart`، `ai-154-two-mass-tension`، `ai-155-momentum-exchange`، `ai-156-banked-road-turn`، `ai-157-escape-velocity`، `ai-158-orbital-speed-comparison`، `ai-159-centripetal-loop-track`، `ai-160-gravity-assist-probe`، `ai-161-damped-oscillation`، `ai-162-resonance-tuning-fork` — مجموع تا اینجا: ۲۵۰ از ۸۸۸.

- دستهٔ ۲۶ (۱۰ تصویر): `ai-163-beat-frequency-waves`، `ai-164-wave-pulse-string`، `ai-165-wave-energy-transfer`، `ai-166-water-wave-reflection`، `ai-167-snell-refraction`، `ai-168-diffraction-aperture`، `ai-169-thin-film-interference`، `ai-170-polarization-light`، `ai-171-photon-absorption-atom`، `ai-172-electron-cloud-orbital` — مجموع تا اینجا: ۲۶۰ از ۸۸۸.

- دستهٔ ۲۷ (۱۰ تصویر): `ai-173-atomic-absorption-emission`، `ai-174-photoelectric-cell`، `ai-175-laser-stimulated-emission`، `ai-176-radiation-shielding`، `ai-177-half-life-decay-beads`، `ai-178-nuclear-binding-energy`، `ai-179-fission-fragments`، `ai-180-fusion-plasma`، `ai-181-measurement-error-bars`، `ai-182-density-layered-fluids` — مجموع تا اینجا: ۲۷۰ از ۸۸۸.

- دستهٔ ۲۸ (۱۰ تصویر): `ai-183-energy-pendulum-transfer`، `ai-184-thermal-expansion-ring`، `ai-185-induction-flux-change`، `ai-186-motion-camera-timer`، `ai-187-wave-two-source-interference`، `ai-188-photoelectric-threshold`، `ai-189-rolling-without-slipping`، `ai-190-angular-momentum-skater`، `ai-191-gyroscope-precession`، `ai-192-venturi-effect` — مجموع تا اینجا: ۲۸۰ از ۸۸۸.

- دستهٔ ۲۹ (۱۰ تصویر): `ai-193-heat-pump-refrigerator`، `ai-194-gauss-electric-flux`، `ai-195-hall-effect`، `ai-196-light-polarization`، `ai-197-meissner-effect`، `ai-198-compton-scattering`، `ai-199-michelson-interferometer`، `ai-200-coriolis-effect`، `t001`، `t002` — با این دسته هر ۲۸۸ شناسهٔ قبلی تصویر تازه گرفتند (۲۸۸ تازه + ۰ قدیمی) و مجموع تصاویر ساخته‌شده ۲۹۰ از ۸۸۸ شد؛ `t001` و `t002` ذخیره شدند و پس از تعمیم رجیستری ART به ۸۸۸ وارد برنامه می‌شوند.

- دستهٔ ۳۰ (۱۰ تصویر سری جدید): `t003` آزمایش حرکت، `t004` اندازه‌گیری حرکت، `t005` مدل‌سازی حرکت، `t006` سرعت، `t007` سرعت در زندگی روزمره، `t008` آزمایش سرعت، `t009` اندازه‌گیری سرعت، `t010` مدل‌سازی سرعت، `t011` شتاب، `t012` شتاب در زندگی روزمره — مجموع تصاویر ساخته‌شده: ۳۰۰ از ۸۸۸. تصاویر سری t پس از تعمیم رجیستری ART به ۸۸۸ وارد برنامه می‌شوند؛ تا آن زمان APK بدون تغییر می‌ماند.

- دستهٔ ۳۱ (۱۰ تصویر سری جدید): `t013` آزمایش شتاب، `t014` اندازه‌گیری شتاب، `t015` مدل‌سازی شتاب، `t016` بردار جابه‌جایی، `t017` بردار جابه‌جایی در زندگی روزمره، `t018` آزمایش بردار جابه‌جایی، `t019` اندازه‌گیری بردار جابه‌جایی، `t020` مدل‌سازی بردار جابه‌جایی، `t021` نمودار مکان-زمان، `t022` نمودار مکان-زمان در زندگی روزمره — مجموع تصاویر ساخته‌شده: ۳۱۰ از ۸۸۸.

- دستهٔ ۳۲ (۱۰ تصویر سری جدید): `t023` آزمایش نمودار مکان-زمان، `t024` اندازه‌گیری نمودار مکان-زمان، `t025` مدل‌سازی نمودار مکان-زمان، `t026` نمودار سرعت-زمان، `t027` نمودار سرعت-زمان در زندگی روزمره، `t028` آزمایش نمودار سرعت-زمان، `t029` اندازه‌گیری نمودار سرعت-زمان، `t030` مدل‌سازی نمودار سرعت-زمان، `t031` سقوط آزاد، `t032` سقوط آزاد در زندگی روزمره — مجموع تصاویر ساخته‌شده: ۳۲۰ از ۸۸۸.

- دستهٔ ۳۳ (۱۰ تصویر سری جدید): `t033` آزمایش سقوط آزاد، `t034` اندازه‌گیری سقوط آزاد، `t035` مدل‌سازی سقوط آزاد، `t036` پرتابه، `t037` پرتابه در زندگی روزمره، `t038` آزمایش پرتابه، `t039` اندازه‌گیری پرتابه، `t040` مدل‌سازی پرتابه، `t041` حرکت دایره‌ای، `t042` حرکت دایره‌ای در زندگی روزمره — مجموع تصاویر ساخته‌شده: ۳۳۰ از ۸۸۸.

- دستهٔ ۳۴ (۱۰ تصویر سری جدید): `t043` آزمایش حرکت دایره‌ای، `t044` اندازه‌گیری حرکت دایره‌ای، `t045` مدل‌سازی حرکت دایره‌ای، `t046` نیرو، `t047` نیرو در زندگی روزمره، `t048` آزمایش نیرو، `t049` اندازه‌گیری نیرو، `t050` مدل‌سازی نیرو، `t051` قانون اول نیوتن، `t052` قانون اول نیوتن در زندگی روزمره — مجموع تصاویر ساخته‌شده: ۳۴۰ از ۸۸۸.

- دستهٔ ۳۵ (۱۰ تصویر سری جدید): `t053` آزمایش قانون اول نیوتن، `t054` اندازه‌گیری قانون اول نیوتن، `t055` مدل‌سازی قانون اول نیوتن، `t056` قانون دوم نیوتن، `t057` قانون دوم نیوتن در زندگی روزمره، `t058` آزمایش قانون دوم نیوتن، `t059` اندازه‌گیری قانون دوم نیوتن، `t060` مدل‌سازی قانون دوم نیوتن، `t061` کنش و واکنش، `t062` کنش و واکنش در زندگی روزمره — مجموع تصاویر ساخته‌شده: ۳۵۰ از ۸۸۸.

- دستهٔ ۳۶ (۱۰ تصویر سری جدید): `t063` آزمایش کنش و واکنش، `t064` اندازه‌گیری کنش و واکنش، `t065` مدل‌سازی کنش و واکنش، `t066` اصطکاک، `t067` اصطکاک در زندگی روزمره، `t068` آزمایش اصطکاک، `t069` اندازه‌گیری اصطکاک، `t070` مدل‌سازی اصطکاک، `t071` کشش طناب، `t072` کشش طناب در زندگی روزمره — مجموع تصاویر ساخته‌شده: ۳۶۰ از ۸۸۸.

- دستهٔ ۳۷ (۱۰ تصویر سری جدید): `t073` آزمایش کشش طناب، `t074` اندازه‌گیری کشش طناب، `t075` مدل‌سازی کشش طناب، `t076` گشتاور، `t077` گشتاور در زندگی روزمره، `t078` آزمایش گشتاور، `t079` اندازه‌گیری گشتاور، `t080` مدل‌سازی گشتاور، `t081` تعادل، `t082` تعادل در زندگی روزمره — مجموع تصاویر ساخته‌شده: ۳۷۰ از ۸۸۸.
