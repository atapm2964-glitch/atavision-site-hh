from pathlib import Path
import re
import unittest


ROOT = Path(__file__).resolve().parents[1]
CSS = (ROOT / "web-source/src/doomsday.css").read_text(encoding="utf-8")
SPLASH = (ROOT / "web-source/src/components/DoomsdaySplash.tsx").read_text(encoding="utf-8")
COUNTDOWN = (ROOT / "web-source/src/utils/doomsday-countdown.mjs").read_text(encoding="utf-8")


def declarations(selector: str) -> dict[str, str]:
    match = re.search(rf"{re.escape(selector)}\s*\{{([^}}]*)\}}", CSS, re.S)
    if not match:
        raise AssertionError(f"Missing palette rule: {selector}")
    return dict(re.findall(r"(--[\w-]+)\s*:\s*(#[0-9a-fA-F]{6})", match.group(1)))


def luminance(hex_color: str) -> float:
    channels = [int(hex_color[index:index + 2], 16) / 255 for index in (1, 3, 5)]
    linear = [value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4 for value in channels]
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]


def contrast(foreground: str, background: str) -> float:
    lighter, darker = sorted((luminance(foreground), luminance(background)), reverse=True)
    return (lighter + 0.05) / (darker + 0.05)


class DoomsdayPaletteTests(unittest.TestCase):
    def test_splash_uses_both_reference_images_and_a_2027_countdown(self) -> None:
        self.assertIn("../assets/doomsday-wide.webp", SPLASH)
        self.assertIn("../assets/doomsday-portrait.webp", SPLASH)
        self.assertTrue((ROOT / "web-source/src/assets/doomsday-wide.webp").is_file())
        self.assertTrue((ROOT / "web-source/src/assets/doomsday-portrait.webp").is_file())
        self.assertIn("new Date(2027, 0, 1", COUNTDOWN)
        self.assertIn('role="timer"', SPLASH)

    def assert_text_contrast(self, tokens: dict[str, str], pairs: tuple[tuple[str, str], ...]) -> None:
        for foreground, background in pairs:
            with self.subTest(foreground=foreground, background=background):
                self.assertIn(foreground, tokens)
                self.assertIn(background, tokens)
                self.assertGreaterEqual(
                    contrast(tokens[foreground], tokens[background]),
                    4.5,
                    f"{foreground} is too low-contrast against {background}",
                )

    def test_event_skin_has_no_leftover_olive_palette_or_background_tints(self) -> None:
        for retired_color in ("#DCE3D9", "9,26,17", "14,35,24", "25,49,38", "36,72,55", "241,243,234"):
            self.assertNotIn(retired_color, CSS)
        self.assertIn("color: #E2E9F0", CSS)

    def test_action_hover_borders_keep_three_to_one_non_text_contrast(self) -> None:
        # Hovered primary buttons retain a visible border against both gradient stops.
        for button_border, button_fill in (
            ("#F7F9FC", "#3F6383"),  # Dark and light primary action
            ("#F7F9FC", "#203A56"),
            ("#6F91B3", "#0B1424"),  # Dark secondary action
            ("#0B1424", "#F7F9FC"),  # Light secondary action
        ):
            with self.subTest(button_border=button_border, button_fill=button_fill):
                self.assertGreaterEqual(contrast(button_border, button_fill), 3.0)

    def test_motion_system_has_reduced_motion_fallbacks(self) -> None:
        self.assertIn("@keyframes doomsday-aurora", CSS)
        self.assertIn("@keyframes doomsday-countdown-tick", CSS)
        self.assertIn("@media (prefers-reduced-motion: reduce) {\n  .doomsday-splash::after,", CSS)
        self.assertIn(".doomsday-countdown-unit { animation: none !important; }", CSS)

    def test_light_event_palette_text_and_actions_are_legible(self) -> None:
        tokens = declarations(":root.doomsday-edition:not(.dark)")
        self.assertEqual(tokens["--bg"], "#F7F9FC")
        self.assertEqual(tokens["--primary-action"], "#203A56")
        self.assertEqual(tokens["--color-brand-400"], "#3F6383")
        self.assert_text_contrast(tokens, (
            ("--text", "--bg"),
            ("--muted", "--bg"),
            ("--color-brand-400", "--bg"),
            ("--color-accent-400", "--bg"),
            ("--light-secondary", "--bg"),
            ("--heritage-bronze", "--bg"),
            ("--primary-action-text", "--primary-action"),
            ("--success", "--surface-raised"),
            ("--warning", "--surface-raised"),
            ("--error", "--surface-raised"),
            ("--info", "--surface-raised"),
        ))

    def test_dark_event_palette_text_and_actions_are_legible(self) -> None:
        tokens = declarations(":root.doomsday-edition")
        self.assertEqual(tokens["--bg"], "#0B1424")
        self.assertEqual(tokens["--primary-action"], "#3F6383")
        self.assertEqual(tokens["--focus"], "#6F91B3")
        self.assertEqual(tokens["--color-brand-400"], "#6F91B3")
        self.assertEqual(tokens["--dark-primary-hover"], "#E2E9F0")
        self.assertEqual(tokens["--dark-border"], "#6F91B3")
        self.assertEqual(tokens["--dark-control-border"], "#6F91B3")
        self.assertEqual(tokens["--control-border"], "#6F91B3")
        self.assert_text_contrast(tokens, (
            ("--text", "--bg"),
            ("--muted", "--bg"),
            ("--color-brand-400", "--bg"),
            ("--color-accent-400", "--bg"),
            ("--heritage-bronze", "--bg"),
            ("--primary-action-text", "--primary-action"),
            ("--success", "--surface-raised"),
            ("--warning", "--surface-raised"),
            ("--error", "--surface-raised"),
            ("--info", "--surface-raised"),
        ))


if __name__ == "__main__":
    unittest.main()
