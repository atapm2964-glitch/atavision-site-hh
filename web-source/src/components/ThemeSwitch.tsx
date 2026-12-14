import { tr } from "../utils/i18n";

type ThemeSwitchProps = {
  dark: boolean;
  onToggleAppearance: () => void;
};

export default function ThemeSwitch({ dark, onToggleAppearance }: ThemeSwitchProps) {
  const nextTheme = dark ? tr("روشن", "light") : tr("تیره", "dark");
  const status = tr(
    `تم ${dark ? "تیره" : "روشن"} فعال است.`,
    `The ${dark ? "dark" : "light"} theme is active.`,
  );

  return (
    <div className="theme-control">
      <label className="theme-switch">
        <input
          className="theme-switch__input"
          type="checkbox"
          role="switch"
          checked={dark}
          onChange={onToggleAppearance}
          aria-label={tr(`تغییر به تم ${nextTheme}`, `Switch to ${nextTheme} theme`)}
          aria-describedby="theme-switch-status"
        />
        <span className="theme-switch__container" aria-hidden="true">
          <span className="theme-switch__clouds" />
          <span className="theme-switch__stars-container">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 55" fill="none">
              <path d="M15 5 17 12 24 14 17 16 15 23 13 16 6 14 13 12 15 5ZM48 25 50 31 56 33 50 35 48 41 46 35 40 33 46 31 48 25ZM91 5 93 12 100 14 93 16 91 23 89 16 82 14 89 12 91 5ZM125 25 127 31 133 33 127 35 125 41 123 35 117 33 123 31 125 25ZM72 41 74 46 79 48 74 50 72 55 70 50 65 48 70 46 72 41Z" fill="currentColor" />
            </svg>
          </span>
          <span className="theme-switch__circle-container">
            <span className="theme-switch__sun-moon-container">
              <span className="theme-switch__moon">
                <i className="theme-switch__spot" />
                <i className="theme-switch__spot" />
                <i className="theme-switch__spot" />
              </span>
            </span>
          </span>
        </span>
      </label>
      <span id="theme-switch-status" className="sr-only" aria-live="polite">{status}</span>
    </div>
  );
}
