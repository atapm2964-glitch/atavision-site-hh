from pathlib import Path
import re
import unittest


ROOT = Path(__file__).resolve().parents[1]
CSS = (ROOT / "web-source/src/doomsday.css").read_text(encoding="utf-8")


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
    def test_event_tokens_follow_reference_image_palette(self) -> None:
        dark = declarations(":root.doomsday-edition")
        light = declarations(":root.doomsday-edition:not(.dark)")
        self.assertEqual(dark["--bg"], "#0E2318")
        self.assertEqual(dark["--color-brand-500"], "#355D4A")
        self.assertEqual(dark["--color-accent-400"], "#C4BF7C")
        self.assertEqual(dark["--text-secondary"], "#AEBBAF")
        self.assertEqual(light["--bg"], "#E7E9DF")
        self.assertEqual(light["--primary-action"], "#355D4A")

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

    def test_light_event_palette_text_and_actions_are_legible(self) -> None:
        tokens = declarations(":root.doomsday-edition:not(.dark)")
        self.assert_text_contrast(tokens, (
            ("--text", "--bg"),
            ("--muted", "--bg"),
            ("--color-brand-400", "--bg"),
            ("--color-accent-400", "--bg"),
            ("--light-secondary", "--bg"),
            ("--heritage-bronze", "--bg"),
            ("--primary-action-text", "--primary-action"),
        ))

    def test_dark_event_palette_text_and_actions_are_legible(self) -> None:
        tokens = declarations(":root.doomsday-edition")
        self.assert_text_contrast(tokens, (
            ("--text", "--bg"),
            ("--muted", "--bg"),
            ("--color-brand-400", "--bg"),
            ("--color-accent-400", "--bg"),
            ("--heritage-bronze", "--bg"),
            ("--primary-action-text", "--primary-action"),
        ))


if __name__ == "__main__":
    unittest.main()
