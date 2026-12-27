#!/usr/bin/env python3
"""Validate the built Persian design site and its bilingual Pages shell."""
from base64 import b64decode, b64encode
from html.parser import HTMLParser
import gzip
import hashlib
import json
from pathlib import Path
import re
import stat
import sys
from collections import Counter
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET
from zipfile import BadZipFile, ZipFile

ROOT = Path(__file__).resolve().parents[1]
SITE_URL = "https://atavision.ir/"
EN_URL = SITE_URL + "en/"
SITEMAP_URL = SITE_URL + "sitemap.xml"
ANALYTICS_ORIGIN = "https://s.nsinnabz.ir"
ANALYTICS_SCRIPT_URL = ANALYTICS_ORIGIN + "/s.js"
ANALYTICS_SCRIPT_ATTRIBUTES = {
    "async": None,
    "src": ANALYTICS_SCRIPT_URL,
    "data-site": "s_rEHIA6gE2Eu8lJHiN7V8",
    "data-cookie": "1",
    "data-api": ANALYTICS_ORIGIN + "/e",
}
EXPECTED_SOURCE_ZIP_SHA256 = "e27c3627bdf8f97662d1a3cb8183d7fbe1bc1ca41d5d426e5e8048520bda2edc"
EXPECTED_SOURCE_HTML_SHA256 = "80bc6b2a4273ad7bba19b97765ac615a9be33472055fceef2ad5972c49ac07c2"
EXPECTED_DOWNLOAD_ZIP_SHA256 = "aa3e3a134017d448f26586dc8b914407653994abf87a57024939ecf09f667705"
SOURCE_ARCHIVE_NAME = "واقعي"
ARCHIVE_NAME = "AtaVision-88.0.0.13-Offline-Release.zip"
ARCHIVE_HTML_NAME = "AtaVision-88.0.0.13-Compact-Offline-Under25MB.html"
ARCHIVE_MEMBERS = {ARCHIVE_HTML_NAME, "AtaVision-88.0.0.13-README-FA.md", "manifest.json", "art-parts-manifest.json"}
MYKET_ANDROID_APP_URL = "https://myket.ir/app/ir.atavision.physics"
RETIRED_ANDROID_DRIVE_FILE_ID = "1VbUhtgcnAlP140LE-K_XW9uBvAciEKdo"
MAX_ARCHIVE_UNCOMPRESSED = 25 * 1024 * 1024
MAX_SITE_BYTES = 1024 * 1024
# The full-featured site now includes the layered liquid-glass surface system;
# keep compression tightly bounded while accounting for the richer visual layer.
MAX_GZIP_BYTES = 330 * 1024
REQUIRED_FILES = ("index.html", ARCHIVE_NAME, "en/index.html", "CNAME", ".nojekyll", "robots.txt", "sitemap.xml", "site-release.json")
EXTERNAL_CSS_RESOURCE = re.compile(r'''(?:@import\s+(?:url\()?[^;]*?(?:https?:)?//|url\(\s*[\"']?(?:https?:)?//)''', re.I)
FILE_CSS_RESOURCE = re.compile(r"url\(\s*[\"']?file:", re.I)
EXTERNAL_SRCSET_RESOURCE = re.compile(r"(?:^|,\s*)(?:(?:https?:)?//|file:)", re.I)
URL_ATTRIBUTES = {"href", "src", "srcset", "action", "formaction", "poster", "data", "xlink:href"}
RESOURCE_URL_ATTRIBUTES = {
    "img": {"src", "srcset"},
    "script": {"src"},
    "iframe": {"src"},
    "audio": {"src"},
    "video": {"src", "poster"},
    "source": {"src", "srcset"},
    "track": {"src"},
    "embed": {"src"},
    "object": {"data"},
    "input": {"src"},
}
RESOURCE_LINK_RELS = {"stylesheet", "icon", "preload", "modulepreload", "prefetch", "manifest", "apple-touch-icon", "mask-icon"}


def relative_luminance(color):
    if re.fullmatch(r"#[0-9a-fA-F]{3}", color):
        color = "#" + "".join(channel * 2 for channel in color[1:])
    if not re.fullmatch(r"#[0-9a-fA-F]{6}", color):
        raise ValueError(f"Unsupported color format for contrast calculation: {color}")
    channels = [int(color[index:index + 2], 16) / 255 for index in (1, 3, 5)]
    linear = [channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4 for channel in channels]
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]


def contrast_ratio(first, second):
    high, low = sorted((relative_luminance(first), relative_luminance(second)), reverse=True)
    return (high + 0.05) / (low + 0.05)


def validate_english_focus_contrast(css_source):
    if not re.search(r"a:focus-visible\s*,\s*button:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--accent\)", css_source):
        raise ValueError("The English page must provide a visible focus outline for links and buttons")
    themes = {}
    for block in re.findall(r":root\s*\{([^}]*)\}", css_source):
        scheme = re.search(r"color-scheme\s*:\s*(dark|light)", block)
        background = re.search(r"--page\s*:\s*(#[0-9a-fA-F]{3,6})", block)
        focus = re.search(r"--accent\s*:\s*(#[0-9a-fA-F]{3,6})", block)
        if scheme and background and focus:
            themes[scheme.group(1)] = (background.group(1), focus.group(1))
    if set(themes) != {"dark", "light"}:
        raise ValueError("The English page must define focus colors for both dark and light themes")
    for scheme, (background, focus) in themes.items():
        if contrast_ratio(background, focus) < 3:
            raise ValueError(f"The English {scheme} theme focus indicator must have at least 3:1 contrast")


def composite_rgba_over_hex(foreground, background):
    match = re.fullmatch(r"rgba\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(0(?:\.\d+)?|1(?:\.0+)?)\s*\)", foreground, re.I)
    if not match or any(int(channel) > 255 for channel in match.groups()[:3]):
        raise ValueError(f"Unsupported translucent color token: {foreground}")
    alpha = float(match.group(4))
    result = []
    for index in (1, 3, 5):
        top = int(match.group((index + 1) // 2))
        under = int(background[index:index + 2], 16)
        result.append(round(top * alpha + under * (1 - alpha)))
    return "#" + "".join(f"{channel:02x}" for channel in result)


def validate_reduced_motion(css_source, relative_path):
    media = re.search(r"@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{", css_source, re.I)
    if not media:
        raise ValueError(f"{relative_path} must provide a prefers-reduced-motion override")
    depth = 1
    index = media.end()
    block_start = index
    while index < len(css_source) and depth:
        if css_source[index] == "{":
            depth += 1
        elif css_source[index] == "}":
            depth -= 1
        index += 1
    if depth:
        raise ValueError(f"{relative_path} has an unclosed reduced-motion CSS rule")
    block = css_source[block_start:index - 1]
    requirements = (
        (r"animation-duration\s*:\s*(?:0?\.\d+|0)ms\s*!important", "short animation duration"),
        (r"animation-iteration-count\s*:\s*1\s*!important", "single animation iteration"),
        (r"transition-duration\s*:\s*(?:0?\.\d+|0)ms\s*!important", "short transition duration"),
        (r"scroll-behavior\s*:\s*auto(?:\s*!important)?", "non-smooth scrolling"),
    )
    missing = [label for pattern, label in requirements if not re.search(pattern, block, re.I)]
    if missing:
        raise ValueError(f"{relative_path} reduced-motion rules are missing: {', '.join(missing)}")


def validate_theme_contrast(css_source):
    required_backgrounds = ("--bg", "--bg-2", "--card-solid")
    required_text = ("--text", "--muted")
    for selector in (":root", ".dark"):
        block_match = re.search(rf"{re.escape(selector)}\s*\{{([^}}]*)\}}", css_source)
        if not block_match:
            raise ValueError(f"Missing CSS color tokens for {selector}")
        block = block_match.group(1)
        tokens = {}
        for name in (*required_backgrounds, *required_text, "--focus"):
            match = re.search(rf"{re.escape(name)}:\s*(#[0-9a-fA-F]{{6}})", block)
            if match:
                tokens[name] = match.group(1)
        card_match = re.search(r"--card:\s*(rgba\([^)]*\))", block, re.I)
        if any(name not in tokens for name in (*required_backgrounds, *required_text, "--focus")) or not card_match:
            raise ValueError(f"Missing required contrast-checkable CSS tokens for {selector}")
        if contrast_ratio(tokens["--focus"], tokens["--bg"]) < 3:
            raise ValueError(f"The {selector} keyboard focus indicator must have at least 3:1 contrast against its background")
        backgrounds = {name: tokens[name] for name in required_backgrounds}
        backgrounds["--card"] = composite_rgba_over_hex(card_match.group(1), tokens["--bg"])
        for text_token in required_text:
            for background_token, background in backgrounds.items():
                if contrast_ratio(tokens[text_token], background) < 4.5:
                    raise ValueError(f"{selector} {text_token} must meet 4.5:1 contrast against {background_token}")
    if not re.search(r":focus-visible\s*\{[^}]*outline:\s*3px solid var\(--focus\)", css_source):
        raise ValueError("Keyboard focus must use the contrast-checked focus token")


def validate_smooth_motion(ui_source, app_source, css_source, lab_source):
    reveal = re.search(r"<(?:motion|mComponent)\.div\b.*?whileInView=.*?transition=\{\{([^}]*)\}\}", ui_source, re.S)
    if not reveal or "filter:" in reveal.group(0) or "0.58" not in reveal.group(1):
        raise ValueError("Scroll reveals must use short transform/opacity animation without per-frame blur filters")
    gradient = re.search(r"\.gradient-text\s*\{([^}]*)\}", css_source)
    if not gradient or "animation:" in gradient.group(1):
        raise ValueError("Headings must use the static theme gradient to avoid perpetual repaint animations")
    touch_spotlight = r"@media\s*\(pointer:\s*coarse\)\s*\{[^}]*\.spot::before\s*\{\s*display:\s*none"
    if "reducedMotion=\"user\"" not in app_source or not re.search(touch_spotlight, css_source, re.S):
        raise ValueError("Motion settings must honor user preferences and avoid pointer-follow effects on touch devices")
    if any(token in app_source for token in ('window.addEventListener("pointermove"', '"--pointer-x"', '"--glass-scroll-')):
        raise ValueError("The page shell must not continuously update full-page ambient effects")
    if any(token in app_source + css_source for token in ("className=\"aurora\"", ".aurora", "className=\"noise\"", ".noise")):
        raise ValueError("Large ambient blur and turbulence layers must stay out of the initial render")
    if "now - lastCommit >= 1000 / 30" not in lab_source:
        raise ValueError("Visible physics animations should use a bounded, display-friendly frame rate")
    if 'tr("توقف پویانمایی", "Pause animation")' not in lab_source or 'tr("ادامهٔ پویانمایی", "Resume animation")' not in lab_source:
        raise ValueError("Animated physics models must provide bilingual pause and resume controls")
    if "(now - lastFrame) * speed" not in lab_source or 'tr("سرعت پویانمایی", "Animation speed")' not in lab_source:
        raise ValueError("Animated physics models must provide bilingual playback-speed controls")
    if 'Playback speed affects only the animation, not the physics values.' not in lab_source:
        raise ValueError("Playback-speed controls must explain that the physical values remain unchanged")
    wave_parent = re.search(r"function Wave\(\)\s*\{(.*?)\n\}", lab_source, re.S)
    newton_parent = re.search(r"function Newton\(\)\s*\{(.*?)\n\}", lab_source, re.S)
    has_clock = lambda source: re.search(r"\buseTime\s*\(", source) is not None
    if not wave_parent or not newton_parent or has_clock(wave_parent.group(1)) or has_clock(newton_parent.group(1)):
        raise ValueError("Animation clocks must stay isolated from interactive physics controls")
    for component, next_marker in (("NewtonVisualization", "function Newton()"), ("WaveGraph", "function Wave()")):
        start = lab_source.find(f"function {component}")
        end = lab_source.find(next_marker, start)
        if start < 0 or end < 0 or not has_clock(lab_source[start:end]):
            raise ValueError(f"The {component} animation clock must be isolated in its visualization")


def validate_theme_system(css_source, app_source, html_template):
    blocks = {}
    for selector in (":root", ".dark"):
        match = re.search(rf"{re.escape(selector)}\s*\{{([^}}]*)\}}", css_source)
        if not match:
            raise ValueError(f"Missing theme system block for {selector}")
        blocks[selector] = match.group(1)

    theme_colors = {}
    for selector in (":root", ".dark"):
        color = re.search(r"--theme-color:\s*(#[0-9a-fA-F]{6})\b", blocks[selector])
        if not color:
            raise ValueError(f"{selector} must define a browser chrome theme color")
        theme_colors[selector] = color.group(1)
    initial_theme = re.search(r'document\.querySelector\(\'meta\[name="theme-color"\]\'\)\?\.setAttribute\("content", darkTheme \? "(#[0-9a-fA-F]{6})" : "(#[0-9a-fA-F]{6})"\)', html_template)
    if not initial_theme or initial_theme.group(1).lower() != theme_colors[".dark"].lower() or initial_theme.group(2).lower() != theme_colors[":root"].lower():
        raise ValueError("Initial browser chrome colors must match the selected page theme")
    for token in ("--gradient-action", "--gradient-heading", "--gradient-border", "--shadow-action"):
        if not re.search(rf"{re.escape(token)}\s*:", blocks[":root"]):
            raise ValueError(f"Missing shared visual theme token {token}")

    required_rules = (
        (r"\.btn-primary\s*\{[^}]*background:\s*var\(--gradient-action\)", "primary action gradient"),
        (r"\.gradient-text\s*\{[^}]*background:\s*var\(--gradient-heading\)", "display typography gradient"),
        (r"\.gborder::after\s*\{[^}]*background:\s*var\(--gradient-border\)", "glass border gradient"),
    )
    missing = [label for pattern, label in required_rules if not re.search(pattern, css_source, re.S)]
    if missing:
        raise ValueError("The site is not using its shared visual theme tokens: " + ", ".join(missing))
    if 'getPropertyValue("--theme-color")' not in app_source:
        raise ValueError("Live browser chrome colors must follow the selected theme")


def validate_theme_modes(app_source, legacy_app_source, html_template, theme_switch_source):
    requirements = (
        'const saved = window.localStorage.getItem("theme")',
        'if (saved === "system") window.localStorage.setItem("theme", "light")',
        'if (event.key === "theme") setDark(event.newValue === "dark")',
        'window.localStorage.setItem("theme", nextDark ? "dark" : "light")',
    )
    for source in (app_source, legacy_app_source):
        if any(fragment not in source for fragment in requirements):
            raise ValueError("The explicit light/dark theme setting must persist and sync across tabs")
        if "prefers-color-scheme" in source or "systemDark" in source:
            raise ValueError("Theme selection must not follow operating-system appearance")
    if "prefers-color-scheme" in html_template or 'const darkTheme = savedTheme === "dark";' not in html_template:
        raise ValueError("The startup theme must use the saved explicit choice or the light default")
    if any(fragment not in theme_switch_source for fragment in ('role="switch"', 'checked={dark}', 'theme-switch__stars-container')):
        raise ValueError("The celestial theme control must remain an accessible, stateful switch")
    if "system" in theme_switch_source.lower() or "system theme" in html_template.lower():
        raise ValueError("The system-following theme option must be removed")


def validate_navigation_and_scroll_progress(app_source, legacy_app_source, progress_source, css_source):
    for source, header_import in (
        (app_source, 'import Header from "./components/Header";'),
        (legacy_app_source, 'import Header from "./components/LegacyHeader";'),
    ):
        header_usage = '<Header dark={dark} onToggleAppearance={toggleThemeAppearance} />'
        if header_import not in source or header_usage not in source:
            raise ValueError("The redesigned navigation header must retain the explicit theme switch in both app versions")
        if 'import ScrollProgress from "./components/ScrollProgress";' not in source or "<ScrollProgress />" not in source:
            raise ValueError("The scroll progress indicator must be mounted in both app versions")
    if any(fragment not in progress_source for fragment in (
        'role="progressbar"',
        "subscribeScrollMetrics(renderProgress)",
        "getScrollMetrics()",
        "aria-valuenow",
    )) or 'window.addEventListener("scroll"' in progress_source:
        raise ValueError("The scroll progress indicator must use the shared, frame-batched accessible scroll store")
    if any(fragment not in css_source for fragment in (
        ".site-header-shell.fixed .philosophy-header-panel",
        "padding-inline-start: max(0.5rem, env(safe-area-inset-left));",
        ".scroll-progress {",
        'html[dir="rtl"] .scroll-progress__fill',
        "overflow-x: clip;",
    )):
        raise ValueError("The glass header, directional progress bar, and horizontal overflow guard must remain styled")


def is_remote_resource_url(value):
    normalized_url = re.sub(r"[\x00-\x20]+", "", value).lower()
    return normalized_url.startswith("//") or bool(re.match(r"^(?:https?|ftp|file|ws|wss):", normalized_url))


def validate_no_remote_resources(audit, relative_path, allow_analytics=False):
    if allow_analytics:
        if audit.external_scripts != [ANALYTICS_SCRIPT_ATTRIBUTES]:
            raise ValueError(f"{relative_path} loads an unapproved external script")
        unexpected = [resource for resource in audit.remote_resources if resource != ("script", ANALYTICS_SCRIPT_URL)]
        if unexpected or audit.remote_resources.count(("script", ANALYTICS_SCRIPT_URL)) != 1:
            raise ValueError(f"{relative_path} loads unapproved external resources: {unexpected[:5]}")
    elif audit.remote_resources:
        raise ValueError(f"{relative_path} loads external resources: {audit.remote_resources[:5]}")


def validate_no_external_css(audit, relative_path):
    if any(EXTERNAL_CSS_RESOURCE.search(style) or FILE_CSS_RESOURCE.search(style) for style in audit.styles):
        raise ValueError(f"{relative_path} contains an external CSS import or asset")


def validate_safe_url_attributes(audit, relative_path):
    if audit.unsafe_active_urls:
        details = ", ".join(audit.unsafe_active_urls[:5])
        raise ValueError(f"{relative_path} contains an unsafe active URL: {details}")


def validate_bilingual_app(persian_audit, english_audit, english_html):
    executable_types = {"", "text/javascript", "application/javascript", "application/ecmascript", "text/ecmascript", "module"}
    persian_scripts = [body for kind, body in persian_audit.script_blocks if kind in executable_types]
    english_scripts = [body for kind, body in english_audit.script_blocks if kind in executable_types]
    if not persian_scripts or persian_scripts != english_scripts:
        raise ValueError("The English page must reuse the same application bundle as the Persian page")
    required_copy = (
        "Physics for grades 10–12", "Interactive models", "Coulomb's law",
        "TEXTBOOK CODES", "Get the current apps", "See download options", "ATAVISION · WINDOWS 8.8",
        "Download Windows ", "EXE", "Skip to main content",
        "Search chapters", "No matching chapters", "Chapter review progress", "Review status",
        "In progress", "Reviewed", "available to anyone with the link",
        "Ohm's law", "Current", "Power",
        "Quick physics quiz", "Four quick questions", "Your score:", "inverse-square law",
        "Install from Myket", "Get it from Bazaar", "Candidate", "not downloaded or run in this review",
    )
    missing = [phrase for phrase in required_copy if phrase not in english_html]
    if missing:
        raise ValueError("The English app bundle is missing translated interface sections: " + ", ".join(missing))


def validate_drive_platform_links(persian_html, english_html):
    windows_file_id = "1D7xih0hUa_lrd0r37VoaMfITTEEsk_sh"
    bazaar_app_url = "https://cafebazaar.ir/app/?id=ir.atavision.physics&ref=share"
    for locale, document in (("Persian", persian_html), ("English", english_html)):
        if f"drive.google.com/uc?export=download&amp;id={windows_file_id}" not in document and f"drive.google.com/uc?export=download&id={windows_file_id}" not in document:
            raise ValueError(f"{locale} page must include the Windows 8.8 Google Drive EXE button")
        if RETIRED_ANDROID_DRIVE_FILE_ID in document or "drive.google.com/file/d/" in document:
            raise ValueError(f"{locale} page must not include the retired Drive APK link or other legacy file link")
        if "drive.google.com/drive/folders/" in document:
            raise ValueError(f"{locale} page must not link to an unreviewed Google Drive folder")
        drive_file_ids = re.findall(r"drive\.google\.com/uc\?export=download(?:&amp;|&)id=([A-Za-z0-9_-]+)", document)
        if set(drive_file_ids) != {windows_file_id}:
            raise ValueError(f"{locale} page must link only to the selected Windows 8.8 Google Drive EXE")
        myket_app_urls = set(re.findall(r"https://myket\.ir/app/[^\s\"'<>`]+", document))
        if myket_app_urls != {MYKET_ANDROID_APP_URL}:
            raise ValueError(f"{locale} page must link Android to the Myket listing")
        bazaar_urls = {url.replace("&amp;", "&") for url in re.findall(r"https://cafebazaar\.ir/app/[^\s\"'<>`]+", document)}
        if bazaar_urls != {bazaar_app_url}:
            raise ValueError(f"{locale} page must link Android to the Bazaar listing")
        if "AtaVision-88.0.0.13-Offline-Release.zip" in document:
            raise ValueError(f"{locale} page must not advertise the retired offline ZIP")
        if re.search(r"\b(?:iPhone|iOS)\b", document, re.I):
            raise ValueError(f"{locale} page must not advertise the retired iPhone option")

def validate_lab_controls(component_source, css_source):
    if not re.search(r"aria-valuetext=\{`[^`]*\$\{fa\(value,\s*digits\)\}[^`]*\$\{unit\}", component_source):
        raise ValueError("Physics sliders must announce their formatted value and unit to assistive technology")
    focus_rule = re.search(r'input\[type="range"\]:focus-visible\s*\{([^}]*)\}', css_source)
    if not focus_rule or not re.search(r"outline:\s*3px solid var\(--focus\)", focus_rule.group(1)):
        raise ValueError("Physics sliders must have a visible keyboard-focus indicator")


def validate_blank_target_rel(audit, relative_path):
    if audit.unsafe_blank_links:
        raise ValueError(f"{relative_path} has target=_blank links without rel=noopener noreferrer: {', '.join(audit.unsafe_blank_links[:5])}")


def validate_referrer_policy(audit, relative_path):
    if audit.referrer_policies != ["no-referrer"]:
        raise ValueError(f"{relative_path} must set referrer policy to no-referrer")


def validate_displayed_download_facts(document, archive_bytes, archive_sha256, size_label, relative_path):
    if archive_sha256 not in document or size_label not in document:
        raise ValueError(f"{relative_path} must display the approved download size and SHA-256")


def validate_no_inline_handlers(audit, relative_path):
    # Preserve the one fixed print action in the approved legacy ZIP; no arbitrary code is allowed.
    allowed = {("button", "onclick", "window.print()")}
    unexpected = [handler for handler in audit.inline_event_handlers if handler not in allowed]
    if unexpected:
        examples = ", ".join(f"{tag}[{name}]" for tag, name, _ in unexpected[:5])
        raise ValueError(f"{relative_path} contains unapproved inline event-handler code: {examples}")


def validate_csp(audit, relative_path):
    if len(audit.csp_policies) != 1:
        raise ValueError(f"{relative_path} must have exactly one Content Security Policy")
    if audit.csp_positions != [True]:
        raise ValueError(f"{relative_path} CSP must appear in the document head before active content")
    directives = {}
    for directive in audit.csp_policies[0].split(";"):
        parts = directive.strip().split()
        if parts:
            name = parts[0].lower()
            if name in directives:
                raise ValueError(f"{relative_path} CSP contains a duplicate {name} directive")
            directives[name] = parts[1:]
    executable_types = {"", "text/javascript", "application/javascript", "application/ecmascript", "text/ecmascript", "module"}
    expected_script_hashes = {
        "'sha256-" + b64encode(hashlib.sha256(body.encode("utf-8")).digest()).decode("ascii") + "'"
        for kind, body in audit.script_blocks if kind in executable_types
    }
    analytics_enabled = bool(audit.external_scripts)
    if analytics_enabled:
        if audit.external_scripts != [ANALYTICS_SCRIPT_ATTRIBUTES]:
            raise ValueError(f"{relative_path} loads an unapproved external script")
        expected_script_hashes.add(ANALYTICS_ORIGIN)
    expected_directives = {
        "default-src": ["'none'"],
        "script-src": sorted(expected_script_hashes),
        "style-src": ["'unsafe-inline'"],
        "font-src": ["data:"],
        "img-src": ["'self'", "data:", "blob:"],
        "connect-src": [ANALYTICS_ORIGIN] if analytics_enabled else ["'none'"],
        "object-src": ["'none'"],
        "base-uri": ["'none'"],
        "form-action": ["'none'"],
        "frame-src": ["'none'"],
        "media-src": ["'none'"],
    }
    if not expected_script_hashes or directives != expected_directives:
        raise ValueError(f"{relative_path} CSP has unexpected directives, sources, or script hashes")


def validate_skip_link(audit, relative_path):
    if "#main" not in audit.skip_links or audit.main_tabindex != "-1":
        raise ValueError(f"{relative_path} skip link must move keyboard focus to the main content landmark")


def validate_react_skip_link(source, relative_path):
    skip_link = re.search(r'<a\b(?=[^>]*href="#main")(?=[^>]*className="[^"]*sr-only[^"]*focus:not-sr-only)[^>]*>', source)
    main = re.search(r'<main\b(?=[^>]*id="main")(?=[^>]*tabIndex=\{-1\})[^>]*>', source)
    if not skip_link or not main:
        raise ValueError(f"{relative_path} skip link must focus a keyboard-accessible main landmark")


def source_tree_hash():
    digest = hashlib.sha256()
    excluded = {"node_modules", "dist"}
    source = ROOT / "web-source"
    files = sorted(path for path in source.rglob("*") if path.is_file() and not (set(path.relative_to(source).parts) & excluded))
    for path in files:
        relative = path.relative_to(ROOT).as_posix().encode("utf-8")
        content = path.read_bytes()
        digest.update(len(relative).to_bytes(4, "big"))
        digest.update(relative)
        digest.update(len(content).to_bytes(8, "big"))
        digest.update(hashlib.sha256(content).digest())
    return digest.hexdigest()


class DocumentAudit(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.lang = None
        self.title = ""
        self.in_title = False
        self.descriptions = []
        self.referrer_policies = []
        self.csp_policies = []
        self.csp_positions = []
        self.in_head = False
        self.active_content_seen = False
        self.twitter_cards = []
        self.og_images = []
        self.canonicals = []
        self.alternates = {}
        self.images = []
        self.headings = []
        self.current_heading = None
        self.ld_json = []
        self.script_type = None
        self.script_external = False
        self.script_text = []
        self.script_blocks = []
        self.styles = []
        self.unsafe_active_urls = []
        self.in_style = False
        self.style_text = []
        self.ids = set()
        self.duplicate_ids = set()
        self.fragment_links = []
        self.inline_event_handlers = []
        self.links = []
        self.skip_links = []
        self.main_tabindex = None
        self.unsafe_blank_links = []
        self.unsafe_schemes = []
        self.remote_resources = []
        self.external_scripts = []
        self.iframes = []
        self.srcdocs = []
        self.webp_previews = []
        self.private_drive_folder_link = False

    def handle_starttag(self, tag, attrs):
        self.inline_event_handlers.extend(
            (tag, name.lower(), value.strip()) for name, value in attrs
            if name and name.lower().startswith("on") and value is not None
        )
        attrs = dict(attrs)
        if attrs.get("style") is not None:
            self.styles.append(attrs["style"])
        for name, value in attrs.items():
            name = name.lower()
            if name not in URL_ATTRIBUTES or not value:
                continue
            normalized_url = re.sub(r"[\x00-\x20]+", "", value).lower()
            scheme_match = re.match(r"^([a-z][a-z0-9+.-]*):", normalized_url)
            scheme = scheme_match.group(1) if scheme_match else ""
            if scheme in {"javascript", "vbscript"} or (scheme == "data" and tag in {"iframe", "object", "embed"}):
                self.unsafe_active_urls.append(f"{tag}[{name}]")
            resource_url = name in RESOURCE_URL_ATTRIBUTES.get(tag, set())
            link_rel = set((attrs.get("rel") or "").lower().split())
            if tag == "link" and name == "href" and link_rel & RESOURCE_LINK_RELS:
                resource_url = True
            is_external = EXTERNAL_SRCSET_RESOURCE.search(value) if name == "srcset" else is_remote_resource_url(value)
            already_audited = (tag, name) in {("img", "src"), ("script", "src"), ("iframe", "src")}
            already_audited |= tag == "link" and name == "href" and "stylesheet" in link_rel
            if resource_url and is_external and not already_audited:
                self.remote_resources.append((f"{tag}[{name}]", value))
        if tag == "head":
            self.in_head = True
        is_csp = tag == "meta" and attrs.get("http-equiv", "").lower() == "content-security-policy"
        if is_csp:
            self.csp_positions.append(self.in_head and not self.active_content_seen)
        element_id = attrs.get("id")
        if element_id:
            if element_id in self.ids:
                self.duplicate_ids.add(element_id)
            self.ids.add(element_id)
        if tag == "main" and element_id == "main":
            self.main_tabindex = attrs.get("tabindex")
        if tag == "html":
            self.lang = attrs.get("lang")
        elif tag == "title":
            self.in_title = True
        elif is_csp:
            self.csp_policies.append(attrs.get("content", ""))
        elif tag == "meta" and attrs.get("name", "").lower() == "twitter:card":
            self.twitter_cards.append(attrs.get("content", ""))
        elif tag == "meta" and attrs.get("property", "").lower() == "og:image":
            self.og_images.append(attrs.get("content", ""))
        elif tag == "meta" and attrs.get("name", "").lower() == "description":
            self.descriptions.append(attrs.get("content", ""))
        elif tag == "meta" and attrs.get("name", "").lower() == "referrer":
            self.referrer_policies.append(attrs.get("content", "").lower())
        elif tag == "link" and attrs.get("rel", "").lower() == "canonical":
            self.canonicals.append(attrs.get("href", ""))
        elif tag == "link" and attrs.get("rel", "").lower() == "alternate" and attrs.get("hreflang"):
            self.alternates[attrs["hreflang"]] = attrs.get("href", "")
        elif tag == "img":
            self.images.append(attrs.get("alt"))
            src = attrs.get("src", "")
            if src and not src.startswith("data:"):
                self.remote_resources.append(("img", src))
        elif tag == "script":
            self.script_type = (attrs.get("type") or "text/javascript").lower()
            self.script_external = bool(attrs.get("src"))
            self.script_text = []
            if self.script_external:
                self.remote_resources.append(("script", attrs["src"]))
                self.external_scripts.append(attrs)
        elif tag == "style":
            self.in_style = True
            self.style_text = []
        elif tag == "iframe":
            src = attrs.get("src", "")
            if src not in {"", "about:blank"}:
                self.remote_resources.append(("iframe", src))
            self.iframes.append({"src": src, "has_srcdoc": "srcdoc" in attrs})
            if "srcdoc" in attrs:
                self.srcdocs.append(attrs["srcdoc"])
        elif tag == "link" and "stylesheet" in (attrs.get("rel") or "").lower():
            self.remote_resources.append(("stylesheet", attrs.get("href", "")))

        rel_tokens = set((attrs.get("rel") or "").lower().split())
        if (
            tag in {"script", "style", "img", "iframe", "object", "embed", "video", "audio", "source"}
            or (tag == "link" and rel_tokens & {"stylesheet", "preload", "modulepreload", "prefetch", "preconnect", "dns-prefetch"})
        ):
            self.active_content_seen = True

        if tag == "a" and attrs.get("href"):
            href = attrs["href"]
            self.links.append(href)
            if set((attrs.get("class") or "").split()) & {"skip", "sr-only"}:
                self.skip_links.append(href)
            scheme = urlsplit(href).scheme.lower()
            if scheme and scheme not in {"http", "https", "mailto", "tel"}:
                self.unsafe_schemes.append(href)
            if href.startswith("#") and len(href) > 1 and not href.startswith("#/"):
                self.fragment_links.append(unquote(href[1:]))
            if "drive.google.com/drive/folders/" in href:
                self.private_drive_folder_link = True
            if attrs.get("target", "").lower() == "_blank":
                rel = set((attrs.get("rel") or "").lower().split())
                if not {"noopener", "noreferrer"}.issubset(rel):
                    self.unsafe_blank_links.append(href)

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.current_heading is not None:
            self.current_heading[1] += data
        if self.script_type:
            self.script_text.append(data)
        if self.in_style:
            self.style_text.append(data)

    def handle_endtag(self, tag):
        if tag == "head":
            self.in_head = False
        if tag == "title":
            self.in_title = False
        if tag in ("h1", "h2", "h3"):
            self.current_heading = None
        if tag == "script":
            raw_content = "".join(self.script_text)
            content = raw_content.strip()
            if not self.script_external:
                self.script_blocks.append((self.script_type or "", raw_content))
            if self.script_type == "application/ld+json" and content:
                self.ld_json.append(content)
            if self.script_type == "text/plain" and content:
                try:
                    raw = b64decode(content, validate=True)
                except Exception:
                    raw = b""
                if raw.startswith(b"RIFF") and raw[8:12] == b"WEBP":
                    self.webp_previews.append(webp_dimensions(raw))
            self.script_type = None
            self.script_external = False
            self.script_text = []
        if tag == "style" and self.in_style:
            self.styles.append("".join(self.style_text))
            self.in_style = False
            self.style_text = []


def webp_dimensions(data):
    """Read dimensions from the simple WebP VP8X/VP8L/VP8 chunk headers."""
    chunk = data[12:16]
    if chunk == b"VP8X" and len(data) >= 30:
        return 1 + int.from_bytes(data[24:27], "little"), 1 + int.from_bytes(data[27:30], "little")
    if chunk == b"VP8L" and len(data) >= 25:
        b0, b1, b2, b3 = data[21:25]
        return 1 + (((b1 & 0x3F) << 8) | b0), 1 + (((b3 & 0x0F) << 10) | (b2 << 2) | (b1 >> 6))
    if chunk == b"VP8 " and len(data) >= 30:
        return int.from_bytes(data[26:28], "little") & 0x3FFF, int.from_bytes(data[28:30], "little") & 0x3FFF
    raise ValueError("Unrecognized embedded WebP image header")


def embedded_webp_dimensions(text):
    dimensions = []
    for match in re.finditer(r"data:image/webp;base64,([A-Za-z0-9+/=]+)", text):
        try:
            raw = b64decode(match.group(1), validate=True)
        except Exception as error:
            raise ValueError("Malformed embedded WebP image data") from error
        if raw[:4] != b"RIFF" or raw[8:12] != b"WEBP":
            raise ValueError("An embedded WebP data URI is not a valid WebP file")
        dimensions.append(webp_dimensions(raw))
    return dimensions


def load_page(relative_path, expected_lang, expected_canonical, alternate_urls, source_text=None):
    page_path = ROOT / relative_path
    text = source_text if source_text is not None else page_path.read_text(encoding="utf-8", errors="strict")
    if "<!doctype html>" not in text[:512].lower() or "</html>" not in text[-2048:].lower():
        raise ValueError(f"{relative_path} is not a complete HTML document")
    audit = DocumentAudit()
    audit.feed(text)
    audit.close()
    validate_no_inline_handlers(audit, relative_path)
    if audit.duplicate_ids:
        raise ValueError(f"{relative_path} contains duplicate IDs: {', '.join(sorted(audit.duplicate_ids))}")
    missing_fragments = sorted(set(audit.fragment_links) - audit.ids)
    if missing_fragments:
        raise ValueError(f"{relative_path} contains broken in-page links: {', '.join('#' + item for item in missing_fragments)}")
    validate_blank_target_rel(audit, relative_path)
    if audit.unsafe_schemes:
        raise ValueError(f"{relative_path} contains unsafe link schemes: {', '.join(audit.unsafe_schemes)}")
    validate_safe_url_attributes(audit, relative_path)
    validate_no_remote_resources(audit, relative_path, allow_analytics=relative_path in {"index.html", "en/index.html"})
    validate_no_external_css(audit, relative_path)
    if any(alt is None for alt in audit.images):
        raise ValueError(f"Every image in {relative_path} must declare alt text")
    if audit.lang != expected_lang:
        raise ValueError(f"{relative_path} must declare lang={expected_lang!r}")
    if not audit.title.strip() or len(audit.descriptions) != 1 or not audit.descriptions[0].strip():
        raise ValueError(f"{relative_path} needs one non-empty title and meta description")
    if expected_canonical is not None and audit.canonicals != [expected_canonical]:
        raise ValueError(f"{relative_path} canonical must be {expected_canonical}")
    if alternate_urls is not None and any(audit.alternates.get(code) != url for code, url in alternate_urls.items()):
        raise ValueError(f"{relative_path} must expose reciprocal fa-IR/en/x-default hreflang links")
    for frame in audit.iframes:
        if not frame["has_srcdoc"]:
            raise ValueError(f"{relative_path} has an iframe without an inline srcdoc document")
    for srcdoc in audit.srcdocs:
        embedded = DocumentAudit()
        embedded.feed(srcdoc)
        embedded.close()
        validate_no_inline_handlers(embedded, f"{relative_path} embedded app")
        validate_safe_url_attributes(embedded, f"{relative_path} embedded app")
        validate_no_remote_resources(embedded, f"{relative_path} embedded app")
        validate_no_external_css(embedded, f"{relative_path} embedded app")
        missing_embedded_fragments = sorted(set(embedded.fragment_links) - embedded.ids)
        if embedded.duplicate_ids or missing_embedded_fragments:
            raise ValueError(f"{relative_path} embedded app contains duplicate IDs or broken fragment links")
        if embedded.unsafe_schemes or embedded.unsafe_blank_links:
            raise ValueError(f"{relative_path} embedded app contains an unsafe external resource or link")
        if any(alt is None for alt in embedded.images):
            raise ValueError(f"Every embedded app image in {relative_path} must declare alt text")
    return text, audit


def validate_offline_archive(path, expected_sha256, expected_version):
    archive_bytes = path.read_bytes()
    if hashlib.sha256(archive_bytes).hexdigest() != expected_sha256:
        raise ValueError("The offline ZIP changed from its approved SHA-256")
    try:
        with ZipFile(path) as archive:
            entries = archive.infolist()
            names = [entry.filename for entry in entries]
            if len(names) != len(set(names)) or set(names) != ARCHIVE_MEMBERS:
                raise ValueError("The offline ZIP has duplicate or unexpected members")
            if sum(entry.file_size for entry in entries) > MAX_ARCHIVE_UNCOMPRESSED:
                raise ValueError("The offline ZIP exceeds its declared uncompressed size limit")
            for entry in entries:
                parts = entry.filename.split("/")
                mode = entry.external_attr >> 16
                if (
                    entry.filename.startswith(("/", "\\"))
                    or "\\" in entry.filename
                    or ".." in parts
                    or entry.is_dir()
                    or stat.S_ISLNK(mode)
                    or entry.flag_bits & 1
                ):
                    raise ValueError(f"Unsafe archive member: {entry.filename}")
            corrupt_member = archive.testzip()
            if corrupt_member is not None:
                raise ValueError(f"Corrupt ZIP member: {corrupt_member}")
            html_bytes = archive.read(ARCHIVE_HTML_NAME)
            manifest = json.loads(archive.read("manifest.json"))
            art_manifest = archive.read("art-parts-manifest.json")
    except (BadZipFile, RuntimeError, json.JSONDecodeError) as error:
        raise ValueError("The offline ZIP is malformed or unreadable") from error

    html_sha256 = hashlib.sha256(html_bytes).hexdigest()
    if (
        manifest.get("siteVersion") != expected_version
        or manifest.get("output") != ARCHIVE_HTML_NAME
        or manifest.get("bytes") != len(html_bytes)
        or manifest.get("sha256") != html_sha256
        or manifest.get("artPackManifestSha256") != hashlib.sha256(art_manifest).hexdigest()
        or manifest.get("themePreviewImageCount") != 88
        or manifest.get("originalImageCount") != 88
        or manifest.get("inlineFullSizeWebPCount") != 0
    ):
        raise ValueError("The offline ZIP manifest does not match the approved version and bundled assets")

    html = html_bytes.decode("utf-8", errors="strict")
    _, audit = load_page(ARCHIVE_HTML_NAME, "fa", None, None, source_text=html)
    dimensions = Counter(embedded_webp_dimensions(html))
    if dimensions[(960, 600)] != 88 or (15360, 9600) in dimensions:
        raise ValueError("The offline ZIP must contain 88 size-limited 960×600 previews and no inline 16K originals")

    forbidden = (
        re.compile(r"\bfetch\s*\(", re.I),
        re.compile(r"\bXMLHttpRequest\b", re.I),
        re.compile(r"\bWebSocket\s*\(", re.I),
        re.compile(r"\bEventSource\s*\(", re.I),
        re.compile(r"\bnavigator\s*\.\s*sendBeacon\s*\(", re.I),
        re.compile(r"\beval\s*\(", re.I),
        re.compile(r"\bnew\s+Function\b", re.I),
        re.compile(r"\bdocument\s*\.\s*write\s*\(", re.I),
    )
    if any(pattern.search(html) for pattern in forbidden) or audit.remote_resources:
        raise ValueError("The offline HTML must remain self-contained and free of dynamic-code or network APIs")
    print("Offline ZIP checks passed: CRC, allow-listed members, internal manifest, 88 previews and self-contained HTML.")


def main():
    missing = [name for name in REQUIRED_FILES if not (ROOT / name).is_file()]
    if missing:
        raise ValueError("Missing required deployment files: " + ", ".join(missing))
    if (ROOT / "CNAME").read_text(encoding="utf-8").strip().lower() != "atavision.ir":
        raise ValueError("CNAME must contain atavision.ir")

    release = json.loads((ROOT / "site-release.json").read_text(encoding="utf-8"))
    site_bytes = (ROOT / "index.html").read_bytes()
    source_tree = source_tree_hash()
    built_index = (ROOT / "web-source/dist/index.html").read_bytes()
    old_download = (ROOT / ARCHIVE_NAME).read_bytes()
    if (
        release.get("siteVersion") != "88.0.0.13"
        or release.get("sourceArchive") != SOURCE_ARCHIVE_NAME
        or release.get("publishedFile") != "index.html"
        or release.get("deliveryMode") != "react-vite-build-from-drive-source"
    ):
        raise ValueError("site-release.json does not identify the approved 88.0.0.13 site build")
    if release.get("sourceArchiveSha256") != EXPECTED_SOURCE_ZIP_SHA256 or release.get("sourceHtmlSha256") != EXPECTED_SOURCE_HTML_SHA256:
        raise ValueError("The source archive fingerprints do not match the supplied Drive package")
    if release.get("sourceTreeSha256") != source_tree:
        raise ValueError("The source-tree fingerprint is stale; rebuild the release manifest")
    published_html = site_bytes.decode("utf-8")
    if any(marker in published_html for marker in ("professor-mascot", "professor-vision-3d.webp", "Interactive 3D professor mascot")):
        raise ValueError("Professor Vision mascot and its scripts must not be present on the public landing page")
    if release.get("publishedBytes") != len(site_bytes) or hashlib.sha256(site_bytes).hexdigest() != release.get("publishedSha256"):
        raise ValueError("index.html does not match its checked-in size and SHA-256")
    if site_bytes != built_index:
        raise ValueError("Published index.html differs from the reproducible Vite build")
    compressed_bytes = len(gzip.compress(site_bytes, compresslevel=9, mtime=0))
    if len(site_bytes) > MAX_SITE_BYTES or compressed_bytes > MAX_GZIP_BYTES:
        raise ValueError(f"The single-file site exceeds its transfer budget ({len(site_bytes)} raw, {compressed_bytes} gzip bytes)")
    if release.get("publicFullResolutionArtIncluded") is not False or release.get("privateDriveFolderLinksIncluded") is not False:
        raise ValueError("The website must not publish private Drive folder links or full-resolution art")
    if (
        release.get("archiveDownloadFile") != ARCHIVE_NAME
        or release.get("archiveDownloadBytes") != len(old_download)
        or release.get("archiveDownloadSha256") != EXPECTED_DOWNLOAD_ZIP_SHA256
        or hashlib.sha256(old_download).hexdigest() != EXPECTED_DOWNLOAD_ZIP_SHA256
    ):
        raise ValueError("The 88.0.0.13 direct ZIP download does not match its approved hash")
    validate_offline_archive(ROOT / ARCHIVE_NAME, EXPECTED_DOWNLOAD_ZIP_SHA256, release["siteVersion"])

    fa_html, fa = load_page("index.html", "fa", SITE_URL, None)
    validate_referrer_policy(fa, "index.html")
    if "drive.google.com/drive/folders/" in fa_html.lower():
        raise ValueError("The rebuilt website must not contain a private Drive folder link")
    if (
        len(fa.twitter_cards) != 1
        or fa.twitter_cards[0] not in {"summary", "summary_large_image"}
        or (fa.twitter_cards[0] == "summary_large_image" and not fa.og_images)
    ):
        raise ValueError("Social-card metadata must not request a large image without providing one")
    source_data = (ROOT / "web-source/src/data.ts").read_text(encoding="utf-8")
    version_match = re.search(r'export const VERSION = "([^"]+)"', source_data)
    windows_app_version_match = re.search(r'export const WINDOWS_APP_VERSION = "([^"]+)"', source_data)
    if not windows_app_version_match or windows_app_version_match.group(1) != "8.8":
        raise ValueError("The downloadable Windows application version must be 8.8")
    archive_file_match = re.search(r'export const ARCHIVE_FILE = "([^"]+)"', source_data)
    archive_bytes_match = re.search(r"export const ARCHIVE_BYTES = (\d+);", source_data)
    archive_sha_match = re.search(r'export const ARCHIVE_SHA256 = "([0-9a-f]{64})"', source_data)
    if not version_match or version_match.group(1) != release.get("siteVersion"):
        raise ValueError("The site version in the manifest must match the app source")
    if (
        not archive_file_match or archive_file_match.group(1) != ARCHIVE_NAME
        or not archive_bytes_match or int(archive_bytes_match.group(1)) != release.get("archiveDownloadBytes")
        or not archive_sha_match or archive_sha_match.group(1) != release.get("archiveDownloadSha256")
    ):
        raise ValueError("The download filename, size and displayed SHA-256 must match the approved archive")

    css_source = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
    lab_source = (ROOT / "web-source/src/components/Lab.tsx").read_text(encoding="utf-8")
    app_source = (ROOT / "web-source/src/App.tsx").read_text(encoding="utf-8")
    legacy_app_source = (ROOT / "web-source/src/LegacyApp.tsx").read_text(encoding="utf-8")
    theme_switch_source = (ROOT / "web-source/src/components/ThemeSwitch.tsx").read_text(encoding="utf-8")
    progress_source = (ROOT / "web-source/src/components/ScrollProgress.tsx").read_text(encoding="utf-8")
    ui_source = (ROOT / "web-source/src/components/ui.tsx").read_text(encoding="utf-8")
    html_template = (ROOT / "web-source/index.html").read_text(encoding="utf-8")
    validate_lab_controls(lab_source, css_source)
    validate_smooth_motion(ui_source, app_source, css_source, lab_source)
    validate_theme_system(css_source, app_source, html_template)
    validate_theme_modes(app_source, legacy_app_source, html_template, theme_switch_source)
    validate_navigation_and_scroll_progress(app_source, legacy_app_source, progress_source, css_source)
    validate_theme_contrast(css_source)
    validate_reduced_motion(css_source, "web-source/src/index.css")

    validate_csp(fa, "index.html")
    validate_react_skip_link(app_source, "web-source/src/App.tsx")

    english_bytes = (ROOT / "en/index.html").read_bytes()
    if (
        release.get("englishPublishedBytes") != len(english_bytes)
        or hashlib.sha256(english_bytes).hexdigest() != release.get("englishPublishedSha256")
    ):
        raise ValueError("The English page does not match its checked-in size and SHA-256")
    english_html, en = load_page(
        "en/index.html", "en", EN_URL,
        {"fa-IR": SITE_URL, "en": EN_URL, "x-default": SITE_URL},
    )
    validate_referrer_policy(en, "en/index.html")
    validate_bilingual_app(fa, en, english_html)
    validate_drive_platform_links(fa_html, english_html)
    validate_csp(en, "en/index.html")
    validate_react_skip_link(app_source, "English App.tsx")
    english_css = "\n".join(en.styles)
    validate_reduced_motion(english_css, "en/index.html")
    if not en.ld_json:
        raise ValueError("The English page must include SoftwareApplication structured data")
    try:
        english_schema = json.loads(en.ld_json[0])
        applications = [node for node in english_schema.get("@graph", []) if node.get("@type") == "SoftwareApplication"]
    except (json.JSONDecodeError, AttributeError):
        applications = []
    if (
        len(applications) != 1
        or applications[0].get("softwareVersion") != release.get("siteVersion")
        or applications[0].get("operatingSystem") != "Web"
        or "downloadUrl" in applications[0]
    ):
        raise ValueError("English structured data must describe the current web app without advertising the retired ZIP")
    robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
    if f"Sitemap: {SITEMAP_URL}" not in robots or "User-agent: *" not in robots or "Allow: /" not in robots:
        raise ValueError(f"robots.txt must allow public crawling and point to {SITEMAP_URL}")
    sitemap = ET.parse(ROOT / "sitemap.xml").getroot()
    namespace = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    locations = [node.text for node in sitemap.findall("sm:url/sm:loc", namespace)]
    if sitemap.tag != "{http://www.sitemaps.org/schemas/sitemap/0.9}urlset" or locations != [SITE_URL, EN_URL]:
        raise ValueError("sitemap.xml must list the Persian and English URLs exactly once")

    print("Site checks passed: the 88.0.0.13 app build, reproducible output, CSP, source hash, platform links and accessibility metadata are valid.")
    print(f"Transfer budget: {len(site_bytes)} / {MAX_SITE_BYTES} raw bytes; {compressed_bytes} / {MAX_GZIP_BYTES} gzip bytes.")
    print("The verified ZIP was checked as a repository compatibility artifact only; it is no longer advertised in the website UI. Fonts are bundled locally and no remote resources are loaded.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, json.JSONDecodeError, ET.ParseError) as error:
        print(str(error), file=sys.stderr)
        raise SystemExit(1)
