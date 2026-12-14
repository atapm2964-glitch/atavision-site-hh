import { AnimatePresence, m as mComponent } from "motion/react";
import { ChevronUp, Mail, Plus } from "lucide-react";
import { HeritageColonnade, HeritageMark, HeritageRule, PasargadaeGlyph } from "./Heritage";
import { useEffect, useState } from "react";
import { Container, Reveal, SectionHeading } from "./ui";
import { Logo } from "./LegacyHeader";
import { CONTACT_EMAIL, faqs, SITE_URL, VERSION } from "../data";
import { cn } from "../utils/cn";
import { isEnglish, tr } from "../utils/i18n";

export function About() {
  return (
    <Container id="about">
      <Reveal>
        <div className="gborder card relative overflow-hidden rounded-[2rem] p-8 md:p-14">
          <div className="relative grid items-center gap-10 md:grid-cols-[1fr_auto]">
            <div>
              <div className={cn("mb-4 text-xs font-bold text-brand-600 dark:text-brand-300", isEnglish() ? "uppercase tracking-[0.16em]" : "tracking-normal")} dir={isEnglish() ? "ltr" : "rtl"}>{tr("دربارهٔ عطاویژن", "ABOUT / ATAVISION")}</div>
              <h2 className="mb-5 text-[clamp(1.8rem,4vw,2.6rem)] font-black">{tr("دربارهٔ عطاویژن", "About AtaVision")}</h2>
              <p className="muted max-w-2xl text-lg leading-9">
                {tr("عطاویژن برنامه‌ای تعاملی برای مرور فیزیک پایه‌های دهم تا دوازدهم است. پس از دریافت ZIP رسمی، فایل HTML مستقل و پیش‌نمایش‌های همراه آن بدون اینترنت باز می‌شوند؛ دریافت ZIP و بازکردن پیوند پایگاه کتاب‌ها به اینترنت نیاز دارد.", "AtaVision is an interactive physics learning experience for grades 10–12. After downloading the official ZIP, the standalone HTML app and its previews work offline; downloading the ZIP and opening the textbook portal require internet access.")}
              </p>
              <div className="mt-8 flex items-center gap-4">
                <div className="brand-icon-box flex h-14 w-14 items-center justify-center rounded-2xl text-xl font-black text-white shadow-lg">{tr("ع", "A")}</div>
                <div>
                  <div className="muted text-xs">{tr("طراح و توسعه‌دهنده", "Designed and developed by")}</div>
                  <div className="gradient-text text-xl font-black">{tr("عطا حسین‌پور معتمد", "Ata Hosseinpour Motamed")}</div>
                </div>
              </div>
            </div>
            <div className="mx-auto flex flex-col items-center gap-4">
              <div className="flex h-40 w-40 items-center justify-center rounded-full border border-dashed border-brand-400/40 md:h-48 md:w-48">
                <div className="brand-icon-box flex h-28 w-28 items-center justify-center rounded-3xl shadow-xl md:h-32 md:w-32">
                  <HeritageMark className="h-12 w-12 text-white md:h-14 md:w-14" />
                </div>
              </div>
              <PasargadaeGlyph className="h-11 w-16" />
              <p className="heritage-caption">
                {tr("نشان معاصر با الهام از آرایه‌های گیاهی هخامنشی؛ پیکرهٔ کوچک پاسارگاد فقط برداشتی هندسی از آرامگاهِ پلکانی و شیروانی‌دارِ منسوب به کوروش است، نه بازسازی بنا.", "An original mark informed by Achaemenid floral geometry. The small Pasargadae glyph is a geometric abstraction of the stepped plinth and gabled chamber associated with Cyrus—not a reconstruction.")}
              </p>
            </div>
          </div>
        </div>
      </Reveal>
    </Container>
  );
}

export function Contact() {
  return (
    <Container id="contact">
      <SectionHeading
        eyebrow={tr("ایمیل عمومی", "PUBLIC EMAIL")}
        title={tr("با عطاویژن در ارتباط باش", "Get in touch with AtaVision")}
        desc={tr(
          "برای پرسش دربارهٔ پروژه، پیشنهاد یا گزارش خطا می‌توانی به نشانی عمومی زیر پیام بدهی. پیوند، برنامهٔ ایمیل دستگاهت را باز می‌کند.",
          "For project questions, suggestions, or error reports, use the public email address below. The link opens your email app."
        )}
      />
      <div className="card mx-auto grid max-w-3xl gap-4 rounded-2xl p-5 md:grid-cols-[auto_1fr] md:items-start md:p-7">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border hairline bg-brand-500/10 text-brand-600 dark:text-accent-300"><Mail aria-hidden="true" className="h-5 w-5" /></div>
        <div>
          <p className="muted text-sm leading-7">{tr("نشانی تماس", "Contact address")}</p>
          <a className="mt-1 inline-block break-all font-mono text-base font-bold text-brand-700 underline decoration-brand-500/40 underline-offset-4 hover:decoration-brand-500 dark:text-accent-300" href={`mailto:${CONTACT_EMAIL}`} dir="ltr">{CONTACT_EMAIL}</a>
          <p className="muted mt-4 text-sm leading-7">
            {tr("این نسخه فرم ارسال یا ذخیره‌سازی پیام ندارد؛ پیام از طریق ارائه‌دهندهٔ ایمیل خودت فرستاده می‌شود. زمان پاسخ‌گویی مشخصی وعده داده نمی‌شود.", "This edition does not provide a message form or store messages. Email is sent through your own provider; no response time is promised.")}
          </p>
        </div>
      </div>
    </Container>
  );
}

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="mx-auto max-w-3xl px-5 py-20 md:py-28">
      <SectionHeading eyebrow={tr("پیش از دریافت", "GOOD TO KNOW")} title={tr("پیش از دریافت، این نکته‌ها را بررسی کن", "Before downloading, review these notes")} />
      <div className="space-y-3">
        {faqs.map((f, i) => {
          const isOpen = open === i;
          return (
            <Reveal key={f.q} delay={i * 0.06}>
              <div className={cn("card overflow-hidden rounded-2xl", isOpen && "gborder")}>
                <h3>
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    id={`faq-button-${i}`}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    className="flex w-full items-center justify-between gap-4 p-5 text-start text-base font-bold md:text-lg"
                  >
                    {f.q}
                    <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform duration-300", isOpen ? "rotate-45 bg-brand-500 text-white" : "bg-brand-500/15 text-brand-500")}>
                      <Plus className="h-5 w-5" />
                    </span>
                  </button>
                </h3>
                <mComponent.div
                  id={`faq-${i}`}
                  role="region"
                  aria-labelledby={`faq-button-${i}`}
                  aria-hidden={!isOpen}
                  inert={!isOpen}
                  initial={false}
                  animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="muted px-5 pb-6 leading-9">{f.a}</p>
                </mComponent.div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 900);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <mComponent.a
          href="#top"
          aria-label={tr("بازگشت به بالا", "Back to top")}
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          className="btn-primary fixed bottom-6 left-6 z-40 flex h-12 w-12 items-center justify-center rounded-full"
        >
          <ChevronUp className="h-5 w-5" />
        </mComponent.a>
      )}
    </AnimatePresence>
  );
}

export default function Footer() {
  return (
    <footer className="site-footer relative mt-10 overflow-hidden border-t hairline">
      <div className="heritage-footer-architecture" aria-hidden="true"><HeritageColonnade /></div>
      <Reveal className="heritage-footer-reveal"><HeritageRule /></Reveal>
      <div
        aria-hidden
        className="pointer-events-none select-none text-center font-black leading-none tracking-tighter"
        dir="ltr"
        style={{
          fontSize: "clamp(4rem, 17vw, 14rem)",
          background: "linear-gradient(180deg, var(--border-strong), transparent 85%)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          marginBottom: "-0.12em",
          paddingTop: "0.1em",
        }}
      >
        ATAVISION
      </div>
      <div className="relative mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 px-5 py-10 md:flex-row">
        <Logo />
        <p className="muted text-center text-sm leading-8">
          {tr("طراح و توسعه‌دهنده: ", "Designed by ")}<b className="text-current">{tr("عطا حسین‌پور معتمد", "Ata Hosseinpour Motamed")}</b> ·{" "}
          <a href={SITE_URL} className="transition hover:text-brand-500" dir="ltr">atavision.ir</a>
        </p>
        <p className="muted font-mono text-xs" dir="ltr">AtaVision · v{VERSION}</p>
      </div>
    </footer>
  );
}
