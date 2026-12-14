import { Monitor, Moon, Sun } from "lucide-react";
import { tr } from "../utils/i18n";

type ThemeMode = "system" | "light" | "dark";

type ThemeSwitchProps = {
  themeMode: ThemeMode;
  dark: boolean;
  onToggleAppearance: () => void;
  onUseSystem: () => void;
};

export default function ThemeSwitch({ themeMode, dark, onToggleAppearance, onUseSystem }: ThemeSwitchProps) {
  const modeName = themeMode === "system"
    ? tr("سیستم", "System")
    : themeMode === "dark"
      ? tr("تیره", "Dark")
      : tr("روشن", "Light");
  const appearanceName = dark ? tr("تیره", "dark") : tr("روشن", "light");
  const status = tr(
    `حالت فعلی: ${modeName}؛ ظاهر فعلی ${appearanceName}.`,
    `Current mode: ${modeName}; current appearance: ${appearanceName}.`,
  );
  const action = themeMode === "system"
    ? tr(`تم سیستم فعال است؛ برای انتخاب دستی، سوییچ را ${dark ? "خاموش" : "روشن"} کن تا تم ${dark ? "روشن" : "تیره"} شود.`, `System mode is active; switch ${dark ? "off" : "on"} to choose ${dark ? "light" : "dark"} explicitly.`)
    : tr(`تم ${dark ? "تیره" : "روشن"} فعال است؛ برای بازگشت به سیستم از دکمهٔ کنار آن استفاده کن.`, `The ${dark ? "dark" : "light"} theme is active; use the adjacent button to follow the system.`);

  return (
    <div className="theme-control" role="group" aria-label={tr("کنترل حالت نمایش", "Appearance controls")}>
      <label className="theme-switch" title={action}>
        <span className="theme-switch__sun" aria-hidden="true"><Sun /></span>
        <span className="theme-switch__moon" aria-hidden="true"><Moon /></span>
        <input
          className="theme-switch__input"
          type="checkbox"
          role="switch"
          checked={dark}
          onChange={onToggleAppearance}
          aria-label={tr("تم تیره", "Dark theme")}
          aria-describedby="theme-switch-status"
          title={action}
        />
        <span className="theme-switch__slider" aria-hidden="true" />
      </label>
      <span id="theme-switch-status" className="sr-only">{status}</span>
      {themeMode !== "system" && (
        <button
          type="button"
          onClick={onUseSystem}
          aria-label={tr("استفاده از تم سیستم", "Use system theme")}
          title={tr("بازگشت به تم سیستم", "Return to system theme")}
          className="theme-system-button card flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition hover:text-brand-600 dark:hover:text-accent-300"
        >
          <Monitor aria-hidden="true" className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
