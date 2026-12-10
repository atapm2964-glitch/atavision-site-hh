import { ArrowLeft } from "lucide-react";
import { VERSION, faDigits } from "../data";
import { isEnglish, tr } from "../utils/i18n";

/** A lightweight, text-first introduction with no portrait, 3D scene, or autonomous animation. */
export default function Hero() {
  const english = isEnglish();
  return (
    <section id="top" className="site-container mx-auto w-full max-w-6xl px-5 pt-28 md:pt-36">
      <div className="card mx-auto max-w-4xl rounded-3xl px-6 py-10 text-center sm:px-10 sm:py-14">
        <p className="mb-4 text-xs font-extrabold uppercase tracking-[0.16em] text-brand-600 dark:text-brand-300">
          {tr("آموزش و مرور فیزیک · پایه‌های دهم تا دوازدهم", "Physics learning · grades 10–12")}
        </p>
        <h1 className="text-[clamp(2.35rem,7vw,4.6rem)] font-black leading-tight tracking-tight">
          {tr("عطاویژن", "AtaVision")} <span className="text-brand-600 dark:text-accent-300">{tr("فیزیک", "Physics")}</span>
        </h1>
        <p className="muted mx-auto mt-5 max-w-2xl text-base leading-8 sm:text-lg sm:leading-9">
          {tr(
            "برنامه‌ای تعاملی برای آموزش و مرور فیزیک پایه‌های دهم تا دوازدهم، برای رشته‌های علوم تجربی و ریاضی‌فیزیک؛ بدون حساب کاربری و اشتراک.",
            "An interactive learning companion for grades 10–12 physics, with models and practice for both science and mathematics tracks. No account or subscription required."
          )}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href="#download" className="btn-primary inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-extrabold">
            {tr("دریافت نسخهٔ ", "Get version ")}{faDigits(VERSION)}
            <ArrowLeft aria-hidden="true" className={english ? "rotate-180" : ""} />
          </a>
          <a href="#lab" className="card inline-flex min-h-12 items-center justify-center rounded-xl px-6 py-3 text-sm font-extrabold transition-colors hover:text-brand-600 dark:hover:text-accent-300">
            {tr("آزمایشگاه تعاملی", "Interactive lab")}
          </a>
        </div>
      </div>
    </section>
  );
}
