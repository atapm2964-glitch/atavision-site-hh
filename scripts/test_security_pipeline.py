#!/usr/bin/env python3
"""Dependency-free regression tests for CSP generation and verification."""
import json
import re
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from check_inline_js import validate_authored_source, validate_inline_script
from finalize_site import finalize_document
from validate_site import DocumentAudit, composite_rgba_over_hex, contrast_ratio, validate_bilingual_app, validate_blank_target_rel, validate_csp, validate_english_focus_contrast, validate_displayed_download_facts, validate_lab_controls, validate_no_external_css, validate_no_remote_resources, validate_referrer_policy, validate_react_skip_link, validate_no_inline_handlers, validate_reduced_motion, validate_safe_url_attributes, validate_skip_link, validate_smooth_motion, validate_theme_contrast, validate_theme_modes, validate_navigation_and_scroll_progress, validate_theme_system, validate_drive_platform_links


class SecurityPipelineTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix="atavision-csp-test-")
        self.path = Path(self.temp.name) / "sample.html"
        self.path.write_text(
            '<!doctype html><html><head><meta charset="utf-8"></head>'
            '<body><script>window.ready = true;</script></body></html>',
            encoding="utf-8",
        )

    def tearDown(self):
        self.temp.cleanup()

    def audit(self, html):
        parser = DocumentAudit()
        parser.feed(html)
        parser.close()
        return parser

    def test_all_github_actions_are_sha_pinned_and_avoid_unsafe_pr_triggers(self):
        workflows = sorted((ROOT / ".github/workflows").glob("*.yml"))
        self.assertTrue(workflows)
        for path in workflows:
            source = path.read_text(encoding="utf-8")
            self.assertNotIn("pull_request_target:", source, str(path))
            self.assertRegex(source, r"(?m)^permissions:\s*$", str(path))
            actions = re.findall(r"(?m)^\s+uses:\s*([^\s#]+)", source)
            self.assertTrue(actions, str(path))
            for action in actions:
                self.assertRegex(action, r"^[\w.-]+(?:/[\w.-]+)+@[0-9a-f]{40}$", f"{path}: {action}")

    def test_secret_scanning_is_read_only_and_suppresses_comment_artifacts(self):
        workflow = (ROOT / ".github/workflows/secrets.yml").read_text(encoding="utf-8")
        self.assertIn("fetch-depth: 0", workflow)
        self.assertIn("contents: read", workflow)
        self.assertIn("pull-requests: read", workflow)
        self.assertIn("GITLEAKS_ENABLE_COMMENTS: 'false'", workflow)
        self.assertIn("GITLEAKS_ENABLE_UPLOAD_ARTIFACT: 'false'", workflow)
        self.assertNotIn("pull-requests: write", workflow)
        self.assertIn("gitleaks/gitleaks-action@e0c47f4f8be36e29cdc102c57e68cb5cbf0e8d1e", workflow)

    def test_codeql_and_dependabot_security_automation_is_pinned_and_least_privilege(self):
        workflow = (ROOT / ".github/workflows/codeql.yml").read_text(encoding="utf-8")
        dependabot = (ROOT / ".github/dependabot.yml").read_text(encoding="utf-8")
        self.assertIn("security-events: write", workflow)
        self.assertIn("contents: read", workflow)
        self.assertIn("queries: security-extended", workflow)
        self.assertIn("languages: javascript-typescript", workflow)
        self.assertIn("head.repo.full_name == github.repository", workflow)
        self.assertIn("github/codeql-action/init@915412ff23e8b7659517e607487dbeae018f2934", workflow)
        self.assertIn("github/codeql-action/analyze@915412ff23e8b7659517e607487dbeae018f2934", workflow)
        for action in ("actions/checkout", "github/codeql-action/init", "github/codeql-action/analyze"):
            self.assertRegex(workflow, rf"{action}@[0-9a-f]{{40}}")
        self.assertIn("package-ecosystem: npm", dependabot)
        self.assertIn("directory: /web-source", dependabot)
        self.assertIn("package-ecosystem: github-actions", dependabot)
        self.assertGreaterEqual(dependabot.count("interval: weekly"), 2)

    def test_new_tab_links_require_noopener_and_noreferrer(self):
        safe = self.audit('<a href="https://example.invalid" target="_blank" rel="noopener noreferrer">out</a>')
        validate_blank_target_rel(safe, "safe.html")
        unsafe = self.audit('<a href="https://example.invalid" target="_blank" rel="noopener">out</a>')
        with self.assertRaisesRegex(ValueError, "noopener noreferrer"):
            validate_blank_target_rel(unsafe, "unsafe.html")

    def test_displayed_statistics_are_stable_on_both_locales(self):
        source = (ROOT / "web-source/src/components/ui.tsx").read_text(encoding="utf-8")
        self.assertIn("return <span>{fa(to, 0) + suffix}</span>;", source)
        self.assertNotIn("animate(0, to", source)
        self.assertIn('"Physics for grades 10–12"', (ROOT / "web-source/src/components/Hero.tsx").read_text(encoding="utf-8"))
        features = (ROOT / "web-source/src/components/Features.tsx").read_text(encoding="utf-8")
        self.assertIn('<Counter to={edition === "web" ? 26 : 11} />', features)

    def test_platform_links_point_only_to_selected_windows_exe_and_both_android_stores(self):
        windows_id = "1D7xih0hUa_lrd0r37VoaMfITTEEsk_sh"
        myket = "https://myket.ir/app/ir.atavision.physics"
        bazaar = "https://cafebazaar.ir/app/?id=ir.atavision.physics&amp;ref=share"
        links = f"https://drive.google.com/uc?export=download&amp;id={windows_id} {myket} {bazaar}"
        validate_drive_platform_links(links, links)
        with self.assertRaisesRegex(ValueError, "Windows 8.8 Google Drive EXE button"):
            validate_drive_platform_links(links.replace(windows_id, "unreviewed-id"), links)
        with self.assertRaisesRegex(ValueError, "Myket listing"):
            validate_drive_platform_links(links.replace(myket, "https://example.invalid/android"), links)
        with self.assertRaisesRegex(ValueError, "Bazaar listing"):
            validate_drive_platform_links(links.replace(bazaar, "https://example.invalid/android"), links)
        with self.assertRaisesRegex(ValueError, "retired Drive APK"):
            validate_drive_platform_links(links + " https://drive.google.com/file/d/1VbUhtgcnAlP140LE-K_XW9uBvAciEKdo/view?usp=drivesdk", links)
        with self.assertRaisesRegex(ValueError, "unreviewed Google Drive folder"):
            validate_drive_platform_links(links + " https://drive.google.com/drive/folders/unreviewed", links)

    def test_finalization_is_idempotent_and_hash_validates(self):
        first, _ = finalize_document(self.path)
        self.path.write_bytes(first)
        second, _ = finalize_document(self.path)
        self.assertEqual(first, second)
        audit = self.audit(first.decode("utf-8"))
        self.assertEqual(len(audit.csp_policies), 1)
        validate_csp(audit, "sample.html")

    def test_finalization_is_idempotent_with_existing_head_whitespace_and_analytics(self):
        tracker = '<script async src="https://s.nsinnabz.ir/s.js" data-site="s_rEHIA6gE2Eu8lJHiN7V8" data-cookie="1" data-api="https://s.nsinnabz.ir/e"></script>'
        self.path.write_text(
            '<!doctype html><html><head><meta charset="utf-8"><style>body{color:#123}</style>'
            + "\n\n\n" + tracker + "\n  </head><body><script>window.ready = true;</script></body></html>",
            encoding="utf-8",
        )
        first, _ = finalize_document(self.path)
        self.path.write_bytes(first)
        second, _ = finalize_document(self.path)
        self.assertEqual(first, second)

    def test_changed_inline_script_is_rejected_by_csp_validation(self):
        finalized, _ = finalize_document(self.path)
        tampered = finalized.decode("utf-8").replace("window.ready = true", "window.ready = false")
        with self.assertRaisesRegex(ValueError, "CSP"):
            validate_csp(self.audit(tampered), "tampered.html")

    def test_unapproved_external_script_is_rejected_during_finalization(self):
        self.path.write_text(
            '<!doctype html><html><head><meta charset="utf-8"></head><body>'
            '<script src="https://example.invalid/app.js"></script>'
            '<script>window.ready = true;</script></body></html>',
            encoding="utf-8",
        )
        with self.assertRaisesRegex(SystemExit, "unapproved external script"):
            finalize_document(self.path)

    def test_only_the_exact_approved_analytics_script_is_allowed_by_csp(self):
        tracker = '<script async src="https://s.nsinnabz.ir/s.js" data-site="s_rEHIA6gE2Eu8lJHiN7V8" data-cookie="1" data-api="https://s.nsinnabz.ir/e"></script>'
        self.path.write_text(
            '<!doctype html><html><head><meta charset="utf-8">' + tracker + '</head>'
            '<body><script>window.ready = true;</script></body></html>',
            encoding="utf-8",
        )
        finalized, _ = finalize_document(self.path)
        audit = self.audit(finalized.decode("utf-8"))
        validate_csp(audit, "sample.html")
        policy = audit.csp_policies[0]
        self.assertIn("script-src ", policy)
        self.assertIn("connect-src https://s.nsinnabz.ir", policy)
        self.assertIn(" https://s.nsinnabz.ir", policy)
        validate_no_remote_resources(audit, "index.html", allow_analytics=True)
        tampered = self.audit(finalized.decode("utf-8").replace("data-cookie=\"1\"", "data-cookie=\"0\""))
        with self.assertRaisesRegex(ValueError, "unapproved external script"):
            validate_no_remote_resources(tampered, "index.html", allow_analytics=True)

    def test_unsafe_eval_policy_is_rejected(self):
        finalized, _ = finalize_document(self.path)
        tampered = finalized.decode("utf-8").replace("script-src ", "script-src 'unsafe-eval' ")
        with self.assertRaisesRegex(ValueError, "CSP"):
            validate_csp(self.audit(tampered), "unsafe-policy.html")

    def test_inline_style_attribute_cannot_load_remote_css_assets(self):
        audit = self.audit('<div style="background-image:url(https://example.invalid/pixel)"></div>')
        with self.assertRaisesRegex(ValueError, "external CSS import or asset"):
            validate_no_external_css(audit, "sample.html")

    def test_motion_uses_compositor_friendly_effects_and_touch_fallbacks(self):
        ui = '<motion.div initial={{opacity: 0, y: 20}} whileInView={{opacity: 1, y: 0}} transition={{duration: 0.58}} />'
        app = '<MotionConfig reducedMotion="user">'
        css = '.gradient-text { background: var(--gradient-heading); } @media (pointer: coarse) { .spot::before { display: none; } }'
        lab = '''function useTime() { if (now - lastCommit >= 1000 / 30) {} }
function NewtonVisualization() { useTime(); }
function Newton() {
  return null;
}
function WaveGraph() { useTime(); }
function Wave() {
  return null;
}
tr("توقف پویانمایی", "Pause animation"); tr("ادامهٔ پویانمایی", "Resume animation");
elapsedRef.current += (now - lastFrame) * speed;
tr("سرعت پویانمایی", "Animation speed");
"Playback speed affects only the animation, not the physics values."'''
        validate_smooth_motion(ui, app, css, lab)
        with self.assertRaisesRegex(ValueError, "blur filters"):
            validate_smooth_motion(ui.replace("opacity: 1", 'filter: "blur(0px)", opacity: 1'), app, css, lab)
        with self.assertRaisesRegex(ValueError, "static theme gradient"):
            validate_smooth_motion(ui, app, css.replace("background: var(--gradient-heading);", "animation: shimmer 8s infinite;"), lab)
        with self.assertRaisesRegex(ValueError, "touch devices"):
            validate_smooth_motion(ui, '<MotionConfig>', css.replace("display: none;", "opacity: 0;"), lab)
        with self.assertRaisesRegex(ValueError, "display-friendly"):
            validate_smooth_motion(ui, app, css, lab.replace("1000 / 30", "1000 / 60"))
        with self.assertRaisesRegex(ValueError, "pause and resume"):
            validate_smooth_motion(ui, app, css, lab.replace("Pause animation", "Play animation"))
        with self.assertRaisesRegex(ValueError, "playback-speed"):
            validate_smooth_motion(ui, app, css, lab.replace(" * speed", ""))

    def test_theme_selection_is_explicit_persistent_and_never_follows_system(self):
        app = '''const saved = window.localStorage.getItem("theme")
if (saved === "system") window.localStorage.setItem("theme", "light")
if (event.key === "theme") setDark(event.newValue === "dark")
window.localStorage.setItem("theme", nextDark ? "dark" : "light")'''
        legacy_app = app
        template = 'const darkTheme = savedTheme === "dark";'
        switch = 'role="switch" checked={dark} theme-switch__stars-container'
        validate_theme_modes(app, legacy_app, template, switch)
        with self.assertRaisesRegex(ValueError, "explicit light/dark"):
            validate_theme_modes(app.replace('const saved = window.localStorage.getItem("theme")', ""), legacy_app, template, switch)
        with self.assertRaisesRegex(ValueError, "operating-system"):
            validate_theme_modes(app, legacy_app + ' window.matchMedia("prefers-color-scheme")', template, switch)
        with self.assertRaisesRegex(ValueError, "system-following"):
            validate_theme_modes(app, legacy_app, template, switch + " system theme")

    def test_shared_visual_tokens_drive_components_and_browser_chrome(self):
        css = (
            ":root { --theme-color: #f5f7ff; --gradient-action: linear-gradient(red, blue); "
            "--gradient-heading: linear-gradient(red, blue); --gradient-border: linear-gradient(red, blue); --shadow-action: none; } "
            ".dark { --theme-color: #060914; } "
            ".btn-primary { background: var(--gradient-action); } "
            ".gradient-text { background: var(--gradient-heading); } "
            ".gborder::after { background: var(--gradient-border); }"
        )
        app = 'getPropertyValue("--theme-color")'
        template = 'document.querySelector(\'meta[name="theme-color"]\')?.setAttribute("content", darkTheme ? "#060914" : "#f5f7ff")'
        validate_theme_system(css, app, template)
        with self.assertRaisesRegex(ValueError, "browser chrome color"):
            validate_theme_system(css.replace("#060914", "#000000"), app, template)
        with self.assertRaisesRegex(ValueError, "shared visual theme tokens"):
            validate_theme_system(css.replace("background: var(--gradient-heading)", "background: red"), app, template)

    def test_physics_sliders_have_spoken_values_and_keyboard_focus(self):
        source = 'aria-valuetext={`${fa(value, digits)} ${unit}`}'
        css = 'input[type="range"]:focus-visible { outline: 3px solid var(--focus); outline-offset: 8px; }'
        validate_lab_controls(source, css)
        with self.assertRaisesRegex(ValueError, "assistive technology"):
            validate_lab_controls('aria-label={label}', css)
        with self.assertRaisesRegex(ValueError, "keyboard-focus"):
            validate_lab_controls(source, 'input[type="range"]:focus-visible { outline: none; }')

    def test_english_and_persian_pages_share_the_same_app_bundle(self):
        persian = self.audit('<script>window.app = true;</script>')
        english = self.audit('<script>window.app = true;</script>')
        markers = "Physics for grades 10–12 Interactive models Coulomb's law TEXTBOOK CODES Get the current apps See download options ATAVISION · WINDOWS 8.8 Download Windows 8.8 (EXE) available to anyone with the link Install from Myket Get it from Bazaar Candidate not downloaded or run in this review Skip to main content Search chapters No matching chapters Chapter review progress Review status In progress Reviewed saved in this browser Ohm's law Current Power Quick physics quiz Four quick questions Your score: inverse-square law"
        validate_bilingual_app(persian, english, markers)

    def test_english_page_rejects_different_or_incomplete_app(self):
        persian = self.audit('<script>window.app = true;</script>')
        english = self.audit('<script>window.app = false;</script>')
        with self.assertRaisesRegex(ValueError, "same application bundle"):
            validate_bilingual_app(persian, english, "")
        english = self.audit('<script>window.app = true;</script>')
        with self.assertRaisesRegex(ValueError, "translated interface sections"):
            validate_bilingual_app(persian, english, "incomplete")

    def test_referrer_policy_prevents_outbound_referrer_leaks(self):
        audit = self.audit('<meta name="referrer" content="no-referrer">')
        validate_referrer_policy(audit, "sample.html")
        weakened = self.audit('<meta name="referrer" content="strict-origin-when-cross-origin">')
        with self.assertRaisesRegex(ValueError, "no-referrer"):
            validate_referrer_policy(weakened, "sample.html")

    def test_download_size_and_checksum_are_verified_in_page_copy(self):
        validate_displayed_download_facts("Size 12 bytes; SHA abcd", 12, "abcd", "12 bytes", "en/index.html")
        with self.assertRaisesRegex(ValueError, "approved download size and SHA-256"):
            validate_displayed_download_facts("Size 12 bytes; SHA stale", 12, "abcd", "12 bytes", "en/index.html")

    def test_file_url_in_inline_css_is_rejected(self):
        audit = self.audit('<div style="background-image:url(file:///etc/passwd)"></div>')
        with self.assertRaisesRegex(ValueError, "external CSS import or asset"):
            validate_no_external_css(audit, "sample.html")

    def test_remote_srcset_is_rejected(self):
        audit = self.audit('<img alt="x" srcset="https://example.invalid/x.webp 1x">')
        with self.assertRaisesRegex(ValueError, "loads external resources"):
            validate_no_remote_resources(audit, "sample.html")

    def test_external_video_resource_is_rejected(self):
        audit = self.audit('<video poster="//example.invalid/poster.jpg"></video>')
        with self.assertRaisesRegex(ValueError, "loads external resources"):
            validate_no_remote_resources(audit, "sample.html")

    def test_active_element_javascript_url_is_rejected(self):
        audit = self.audit('<iframe src="javascript:alert(1)"></iframe>')
        with self.assertRaisesRegex(ValueError, "unsafe active URL"):
            validate_safe_url_attributes(audit, "sample.html")

    def test_inline_event_handler_is_rejected(self):
        audit = self.audit('<button onclick="fetch(\'https://example.invalid\')">Open</button>')
        with self.assertRaisesRegex(ValueError, "unapproved inline event-handler code"):
            validate_no_inline_handlers(audit, "sample.html")

    def test_approved_legacy_print_handler_is_allowed(self):
        audit = self.audit('<button onclick="window.print()">Print</button>')
        validate_no_inline_handlers(audit, "offline.html")

    def test_inline_network_api_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "network API"):
            validate_inline_script('fetch("https://example.invalid/data")', "inline.html")

    def test_dynamic_worker_loading_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "network API"):
            validate_inline_script('new Worker("/worker.js")', "inline.html")

    def test_fixed_local_module_imports_are_allowed_only_in_authored_source(self):
        validate_authored_source('import("./DoomsdaySplash")', "Hero.tsx")
        validate_authored_source('import("../doomsday.css")', "Hero.tsx")
        with self.assertRaisesRegex(ValueError, "fixed local module path"):
            validate_authored_source('import(userSuppliedPath)', "unsafe.ts")
        with self.assertRaisesRegex(ValueError, "fixed local module path"):
            validate_authored_source('import("https://example.invalid/module.js")', "unsafe.ts")
        with self.assertRaisesRegex(ValueError, "prohibited"):
            validate_inline_script('import("./module.js")', "inline.html")

    def test_authored_direct_html_injection_sink_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "prohibited.*HTML"):
            validate_authored_source('target.innerHTML = userInput', "App.tsx")

    def test_inline_local_dom_logic_remains_allowed(self):
        validate_inline_script('document.querySelector("#menu")?.focus()', "inline.html")

    def test_csp_after_script_is_rejected(self):
        finalized, _ = finalize_document(self.path)
        html = finalized.decode("utf-8")
        start = html.index('<meta http-equiv="Content-Security-Policy"')
        end = html.index(">", start) + 1
        csp_tag = html[start:end]
        without_csp = html[:start] + html[end:]
        script_end = without_csp.index("</script>") + len("</script>")
        moved = without_csp[:script_end] + csp_tag + without_csp[script_end:]
        with self.assertRaisesRegex(ValueError, "before active content"):
            validate_csp(self.audit(moved), "late-csp.html")

    def test_csp_duplicate_directive_is_rejected(self):
        finalized, _ = finalize_document(self.path)
        audit = self.audit(finalized.decode("utf-8"))
        audit.csp_policies[0] += "; script-src 'unsafe-inline'"
        with self.assertRaisesRegex(ValueError, "duplicate script-src"):
            validate_csp(audit, "duplicate-policy.html")

    def test_csp_specific_script_override_is_rejected(self):
        finalized, _ = finalize_document(self.path)
        audit = self.audit(finalized.decode("utf-8"))
        audit.csp_policies[0] += "; script-src-elem 'unsafe-inline'"
        with self.assertRaisesRegex(ValueError, "unexpected directives"):
            validate_csp(audit, "overridden-policy.html")

    def test_skip_link_targets_focusable_main_landmark(self):
        audit = self.audit(
            '<a class="sr-only" href="#main">Skip</a><main id="main" tabindex="-1"></main>'
        )
        validate_skip_link(audit, "sample.html")

    def test_skip_link_requires_main_to_be_programmatically_focusable(self):
        audit = self.audit('<a class="skip" href="#main">Skip</a><main id="main"></main>')
        with self.assertRaisesRegex(ValueError, "main content landmark"):
            validate_skip_link(audit, "sample.html")

    def test_english_focus_contrast_passes_both_themes(self):
        css = """
        :root{color-scheme:dark;--page:#080808;--accent:#fff}
        @media(prefers-color-scheme:light){:root{color-scheme:light;--page:#f1f1f1;--accent:#080808}}
        a:focus-visible,button:focus-visible{outline:2px solid var(--accent);outline-offset:4px}
        """
        validate_english_focus_contrast(css)

    def test_english_focus_contrast_rejects_low_contrast(self):
        css = """
        :root{color-scheme:dark;--page:#080808;--accent:#111}
        @media(prefers-color-scheme:light){:root{color-scheme:light;--page:#f1f1f1;--accent:#080808}}
        a:focus-visible,button:focus-visible{outline:2px solid var(--accent);outline-offset:4px}
        """
        with self.assertRaisesRegex(ValueError, "dark theme focus"):
            validate_english_focus_contrast(css)

    def test_reduced_motion_requires_short_animation_and_transition(self):
        css = """
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; transition-duration: 0.001ms !important; scroll-behavior: auto !important; }
        }
        """
        validate_reduced_motion(css, "sample.css")

    def test_reduced_motion_rule_missing_scroll_override_is_rejected(self):
        css = "@media(prefers-reduced-motion:reduce){*{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}"
        with self.assertRaisesRegex(ValueError, "non-smooth scrolling"):
            validate_reduced_motion(css, "sample.css")

    def test_translucent_card_contrast_uses_composited_background(self):
        css = """
        :root { --bg:#ffffff; --bg-2:#ffffff; --card-solid:#ffffff; --card:rgba(0, 0, 0, 1); --text:#000000; --muted:#000000; --focus:#000000; }
        .dark { --bg:#000000; --bg-2:#000000; --card-solid:#000000; --card:rgba(255, 255, 255, 0.045); --text:#ffffff; --muted:#ffffff; --focus:#ffffff; }
        :focus-visible { outline: 3px solid var(--focus); }
        """
        self.assertEqual(composite_rgba_over_hex("rgba(0, 0, 0, 1)", "#ffffff"), "#000000")
        with self.assertRaisesRegex(ValueError, "--text must meet 4.5:1 contrast against --card"):
            validate_theme_contrast(css)

    def test_theme_text_and_focus_contrast_meet_thresholds(self):
        css = """
        :root { --bg:#ffffff; --bg-2:#ffffff; --card-solid:#ffffff; --card:rgba(255, 255, 255, 0.72); --text:#000000; --muted:#707070; --focus:#000000; }
        .dark { --bg:#000000; --bg-2:#000000; --card-solid:#000000; --card:rgba(255, 255, 255, 0.045); --text:#ffffff; --muted:#888888; --focus:#ffffff; }
        :focus-visible { outline: 3px solid var(--focus); }
        """
        validate_theme_contrast(css)

    def test_theme_validator_rejects_low_contrast_muted_text(self):
        css = """
        :root { --bg:#ffffff; --bg-2:#ffffff; --card-solid:#ffffff; --card:rgba(255, 255, 255, 0.72); --text:#000000; --muted:#999999; --focus:#000000; }
        .dark { --bg:#000000; --bg-2:#000000; --card-solid:#000000; --card:rgba(255, 255, 255, 0.045); --text:#ffffff; --muted:#777777; --focus:#ffffff; }
        :focus-visible { outline: 3px solid var(--focus); }
        """
        with self.assertRaisesRegex(ValueError, "4.5:1 contrast"):
            validate_theme_contrast(css)

    def test_react_skip_link_and_main_are_focusable(self):
        source = '<a href="#main" className="sr-only focus:not-sr-only">Skip</a><main id="main" tabIndex={-1} />'
        validate_react_skip_link(source, "App.tsx")

    def test_react_skip_link_rejects_missing_focus_target(self):
        source = '<a href="#main" className="sr-only">Skip</a><main id="main" />'
        with self.assertRaisesRegex(ValueError, "keyboard-accessible main"):
            validate_react_skip_link(source, "App.tsx")

    def test_professor_vision_section_and_assets_are_removed_from_landing_source(self):
        app = (ROOT / "web-source/src/LegacyApp.tsx").read_text(encoding="utf-8")
        hero = (ROOT / "web-source/src/components/LegacyHero.tsx").read_text(encoding="utf-8")
        platform_hero = (ROOT / "web-source/src/components/Hero.tsx").read_text(encoding="utf-8")
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        finalizer = (ROOT / "scripts/finalize_site.py").read_text(encoding="utf-8")
        self.assertIn('pathFor("laboratory")', platform_hero)
        self.assertIn("BiruniPortrait", hero)
        self.assertIn("al-biruni-illustration", hero)
        self.assertIn("تصویرسازی تفسیری از ابوریحان بیرونی", platform_hero)
        self.assertIn("not a verified historical likeness", platform_hero)
        self.assertIn("PhonePreview", hero)
        self.assertNotIn("professor-mascot", app + hero + css)
        self.assertNotIn("mascot/mascot", finalizer)
        self.assertNotIn("professor-vision-3d", finalizer)
        self.assertFalse((ROOT / "web-source/mascot").exists())
        self.assertFalse((ROOT / "web-source/public/professor-vision-3d.webp").exists())
        self.assertTrue((ROOT / "web-source/src/assets/al-biruni-illustration.webp").is_file())
        self.assertIn('"Physics for grades 10–12"', hero)
        self.assertIn('id="top"', hero)
        self.assertIn('href="#download"', hero)
        self.assertIn('href="#lab"', hero)

    def test_arctic_navy_light_dark_text_actions_and_focus_pairs_meet_wcag_aa(self):
        pairs = (
            ("#0B1424", "#F7F9FC"),  # Light body text
            ("#526174", "#F7F9FC"),  # Light muted text
            ("#3F6383", "#F7F9FC"),  # Light links and focus ring
            ("#F7F9FC", "#14263D"),  # Light primary action
            ("#F7F9FC", "#0B1424"),  # Light hover action
            ("#F7F9FC", "#0B1424"),  # Dark body text
            ("#E2E9F0", "#0B1424"),  # Dark muted text
            ("#6F91B3", "#0B1424"),  # Dark links and focus ring
            ("#F7F9FC", "#3F6383"),  # Dark primary action
            ("#F7F9FC", "#203A56"),  # Dark hover action
            ("#E2E9F0", "#14263D"),  # Dark active labels on Midnight
            ("#E2E9F0", "#203A56"),  # Dark active labels on Deep Slate
            ("#E2E9F0", "#3F6383"),  # Dark active labels on Steel Blue
            ("#347044", "#E2E9F0"),  # Light success on Silver Mist
            ("#8A6022", "#E2E9F0"),  # Light warning on Silver Mist
            ("#A64039", "#E2E9F0"),  # Light error on Silver Mist
            ("#81B887", "#203A56"),  # Dark success on Deep Slate
            ("#D7AA58", "#203A56"),  # Dark warning on Deep Slate
            ("#F08A7F", "#203A56"),  # Dark error on Deep Slate
        )
        for foreground, background in pairs:
            with self.subTest(foreground=foreground, background=background):
                self.assertGreaterEqual(contrast_ratio(foreground, background), 4.5)
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        self.assertIn("--dark-primary-hover: #E2E9F0", css)
        self.assertIn("--dark-info: #E2E9F0", css)
        self.assertIn("--dark-border: #6F91B3", css)
        self.assertIn("--dark-control-border: #6F91B3", css)
        for dark_surface in ("#0B1424", "#14263D", "#203A56"):
            self.assertGreaterEqual(contrast_ratio("#6F91B3", dark_surface), 3.0)

    def test_stylesheets_use_only_the_arctic_palette_and_functional_status_colors(self):
        stylesheets = list((ROOT / "web-source/src").rglob("*.css"))
        css = "\n".join(path.read_text(encoding="utf-8") for path in stylesheets)
        palette = {
            "#0B1424", "#14263D", "#203A56", "#3F6383", "#6F91B3", "#526174", "#E2E9F0", "#F7F9FC",
        }
        functional_status = {
            "#347044", "#81B887", "#88A88E", "#8A6022", "#D7AA58", "#A64039", "#963F3B", "#D08176", "#F08A7F",
        }
        used = {color.upper() for color in re.findall(r"#[0-9A-Fa-f]{3,8}\b", css)}
        self.assertFalse(used - palette - functional_status - {"#000", "#000000"}, sorted(used - palette - functional_status - {"#000", "#000000"}))
        self.assertNotRegex(css, r"(?<![-\w])white\b(?!-)")

    def test_section_status_accents_stay_in_the_arctic_navy_palette(self):
        sources = "\n".join(path.read_text(encoding="utf-8") for path in (ROOT / "web-source/src/components").glob("*.tsx"))
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        self.assertNotRegex(sources, r"(?:emerald|orange|amber|rose|gray|slate|zinc|stone|neutral)-(?:50|100|200|300|400|500|600|700|800|900)")
        self.assertIn("--color-white: #F7F9FC", css)
        self.assertIn("--color-black: #0B1424", css)
        self.assertIn("--color-brand-500: #14263D", css)
        self.assertIn("--color-accent-400: #3F6383", css)
        self.assertIn("--light-background: #F7F9FC", css)
        self.assertIn("--dark-background: #0B1424", css)
        self.assertIn("--heritage-stone: #E2E9F0", css)
        self.assertIn("--heritage-gold: #3F6383", css)
        self.assertIn("--heritage-bronze: #3F6383", css)
        self.assertIn("--heritage-line: #3F6383", css)
        self.assertIn("--heritage-highlight: #14263D", css)
        self.assertIn("--heritage-line: #6F91B3", css)
        self.assertIn("--heritage-highlight: #E2E9F0", css)
        self.assertIn(".heritage-motif", css)
        self.assertIn("color: var(--heritage-line)", css)
        self.assertIn(".brand-icon-box .heritage-mark-core", css)
        self.assertIn("--dark-surface: #14263D", css)
        self.assertIn("--dark-text-secondary: #E2E9F0", css)
        self.assertIn("--glass-surface: rgba(20, 38, 61, 0.92)", css)
        self.assertIn("--glass-raised: rgba(32, 58, 86, 0.96)", css)
        for retired_olive in ("#556B2F", "#71864B", "#39491F", "#91A96C"):
            self.assertNotIn(retired_olive, css)
        for retired_glass_rgb in ("25, 34, 25", "40, 58, 39", "185, 184, 168"):
            self.assertNotIn(retired_glass_rgb, css)
        studio_css = (ROOT / "web-source/src/components/PhysicsStudioCard.css").read_text(encoding="utf-8")
        phone_css = (ROOT / "web-source/src/components/PhoneMockup.css").read_text(encoding="utf-8")
        self.assertIn("--studio-ink: var(--text)", studio_css)
        self.assertIn("blur(12px)", studio_css)
        self.assertIn("outline: 3px solid var(--focus)", phone_css)
        lab_css = (ROOT / "web-source/src/components/Lab.tsx").read_text(encoding="utf-8")
        self.assertIn("var(--color-brand-500) ${colorMix}%", lab_css)
        self.assertIn('backgroundColor: "var(--color-brand-700)"', lab_css)
        self.assertNotIn("hsl(${hue}", lab_css)
        for retired_olive in ("#71864b", "#a1b979", "#a4b878", "#344338", "#080b09"):
            self.assertNotIn(retired_olive, studio_css + phone_css)

    def test_all_brand_and_accent_utilities_have_defined_theme_tokens(self):
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        components = "\n".join(path.read_text(encoding="utf-8") for path in (ROOT / "web-source/src/components").glob("*.tsx"))
        defined = set(re.findall(r"--color-(brand|accent)-(\\d+):", css))
        used = set(re.findall(r"\\b(brand|accent)-(\\d+)\\b", components))
        self.assertFalse(used - defined, f"Undefined Tailwind brand/accent tokens: {sorted(used - defined)}")

    def test_liquid_glass_theme_has_light_dark_surfaces_fallbacks_and_motion_safety(self):
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        for token in ("--glass-surface", "--glass-raised", "--glass-edge", "--glass-shine", "--glass-shadow"):
            self.assertIn(token, css)
        self.assertRegex(css, r"\.dark\s*\{[^}]*--glass-surface:")
        self.assertRegex(css, r":root\s*\{[^}]*--glass-surface: rgba\(247, 249, 252, 0\.76\)")
        self.assertIn("saturate(1.28)", css)
        self.assertIn("@supports not ((backdrop-filter:", css)
        self.assertIn("@media (prefers-reduced-motion: reduce)", css)
        self.assertIn(".philosophy-header-panel", css)
        self.assertIn(".study-path-card", css)
        self.assertIn("Unified liquid-glass finish", css)
        self.assertIn(":where(button:not(:disabled))", css)

    def test_glass_render_cost_is_bounded_and_adapts_to_constrained_devices(self):
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        main = (ROOT / "web-source/src/main.tsx").read_text(encoding="utf-8")
        legacy_main = (ROOT / "web-source/src/legacy-main.tsx").read_text(encoding="utf-8")
        self.assertRegex(css, r"--glass-blur:\s*8px;")
        self.assertRegex(css, r"body\s*\{\s*background-attachment:\s*scroll")
        self.assertIn("@media (max-width: 640px)", css)
        self.assertIn(".performance-lite .card", css)
        self.assertIn("-webkit-backdrop-filter: none !important", css)
        self.assertIn("navigator.hardwareConcurrency", main)
        self.assertIn("deviceMemory", main)
        self.assertIn('classList.add("performance-lite")', main)
        self.assertIn("navigator.hardwareConcurrency", legacy_main)
        self.assertIn("deviceMemory", legacy_main)
        self.assertIn("connection?.saveData", legacy_main)
        self.assertIn('classList.add("performance-lite")', legacy_main)

    def test_home_hero_art_is_preloaded_only_for_the_matching_route_and_edition(self):
        main = (ROOT / "web-source/src/main.tsx").read_text(encoding="utf-8")
        self.assertIn('import { preload } from "react-dom";', main)
        self.assertIn('import biruniPortrait from "./assets/al-biruni-illustration.webp";', main)
        self.assertIn('import doomsdaySplashArtwork from "./assets/doomsday-wide.webp";', main)
        self.assertIn('if (pageKeyForPath() === "home")', main)
        self.assertIn('preload(isDoomsdayEdition() ? doomsdaySplashArtwork : biruniPortrait, { as: "image", fetchPriority: "high" })', main)
        for hero_path in ("web-source/src/components/Hero.tsx", "web-source/src/components/LegacyHero.tsx"):
            hero = (ROOT / hero_path).read_text(encoding="utf-8")
            self.assertIn("width={384}", hero)
            self.assertIn("height={476}", hero)
        splash = (ROOT / "web-source/src/components/DoomsdaySplash.tsx").read_text(encoding="utf-8")
        self.assertIn("width={1680} height={945}", splash)
        self.assertIn("width={320} height={530}", splash)

    def test_offscreen_cards_keep_their_content_while_skipping_render_work(self):
        global_css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        route_css = (ROOT / "web-source/src/multipage.css").read_text(encoding="utf-8")
        for css in (global_css, route_css):
            self.assertIn("@supports (content-visibility: auto)", css)
            self.assertIn("contain-intrinsic-size: auto", css)
        self.assertIn(".chapter-card", global_css)
        self.assertIn(".formula-card", global_css)
        for selector in (".multipage-chapter-card", ".multipage-formula-link", ".multipage-directory-card", ".multipage-lab-topic"):
            self.assertIn(selector, route_css)

    def test_scroll_state_and_canvas_pointer_updates_are_frame_bounded(self):
        hook = (ROOT / "web-source/src/utils/use-scroll-threshold.ts").read_text(encoding="utf-8")
        scheduler = (ROOT / "web-source/src/utils/scroll-scheduler.ts").read_text(encoding="utf-8")
        progress = (ROOT / "web-source/src/components/ScrollProgress.tsx").read_text(encoding="utf-8")
        self.assertIn("useSyncExternalStore(subscribeScrollMetrics, getSnapshot, () => false)", hook)
        self.assertIn("window.requestAnimationFrame", scheduler)
        self.assertIn('window.addEventListener("scroll", updateScrollPosition, { passive: true })', scheduler)
        self.assertEqual(scheduler.count('window.addEventListener("scroll"'), 1)
        self.assertIn('window.addEventListener("resize", refreshLayoutMetrics', scheduler)
        self.assertIn("if (rangeNeedsMeasurement)", scheduler)
        self.assertIn("scheduleMeasure(true)", scheduler)
        self.assertIn("new Set<() => void>()", scheduler)
        self.assertIn("if (frame) return", scheduler)
        self.assertIn("subscribeScrollMetrics(renderProgress)", progress)
        self.assertIn("if (percent !== announcedPercent.current)", progress)
        self.assertNotIn('window.addEventListener("scroll"', hook + progress)
        for filename, threshold in (("Header.tsx", 12), ("LegacyHeader.tsx", 12), ("Footer.tsx", 900), ("LegacyFooter.tsx", 900)):
            source = (ROOT / "web-source/src/components" / filename).read_text(encoding="utf-8")
            self.assertIn(f"useScrollThreshold({threshold})", source)
        pointer_hook = (ROOT / "web-source/src/utils/use-raf-pointer-move.ts").read_text(encoding="utf-8")
        self.assertIn("window.requestAnimationFrame", pointer_hook)
        self.assertIn("pending.current = { target: event.currentTarget", pointer_hook)
        for filename in ("Hero.tsx", "LegacyHero.tsx"):
            source = (ROOT / "web-source/src/components" / filename).read_text(encoding="utf-8")
            self.assertIn("pointer.x = event.offsetX", source)
            self.assertIn("pointer.y = event.offsetY", source)
            self.assertIn("useRafPointerMove<HTMLDivElement>", source)
            self.assertIn("cancelPending();", source)
            self.assertIn("const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1 : 1.5)", source)
            self.assertIn("const gap = lite ? 48 : 36", source)
            self.assertIn("let points: { x: number; y: number; sin1: number; cos1: number; sin2: number; cos2: number; hue: number }[] = []", source)
            self.assertIn("const rebuildPoints = () => {", source)
            self.assertIn("const phase1 = Math.hypot(x - sx1, y - sy1) / 36", source)
            self.assertIn("const phase2 = Math.hypot(x - sx2, y - sy2) / 44", source)
            self.assertIn("sin1: Math.sin(phase1)", source)
            self.assertIn("sin2: Math.sin(phase2)", source)
            self.assertIn("const sinPhase1 = Math.sin(phase1), cosPhase1 = Math.cos(phase1)", source)
            self.assertIn("point.sin1 * cosPhase1 - point.cos1 * sinPhase1", source)
            self.assertNotIn("Math.sin(point.phase", source)
            self.assertIn("for (const point of points)", source)
            self.assertIn("time - lastDraw < 1000 / 30", source)
            self.assertIn("let lastDraw = Number.NEGATIVE_INFINITY", source)
            self.assertIn("pageVisible = !document.hidden", source)
            self.assertIn('document.addEventListener("visibilitychange", onVisibilityChange)', source)
            self.assertIn('document.removeEventListener("visibilitychange", onVisibilityChange)', source)

    def test_liquid_cards_have_pointer_tilt_refraction_and_touch_fallback(self):
        component = (ROOT / "web-source/src/components/ui.tsx").read_text(encoding="utf-8")
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        self.assertIn("onPointerMove={onMove}", component)
        self.assertIn("window.requestAnimationFrame", component)
        self.assertIn("pendingPointer.current = { target: e.currentTarget", component)
        self.assertIn("window.cancelAnimationFrame(pointerFrame.current)", component)
        self.assertIn('setProperty("--tilt-x"', component)
        self.assertIn('setProperty("--shine-angle"', component)
        self.assertIn('setProperty("--glint-strength"', component)
        self.assertIn('setProperty("--depth-burst"', component)
        self.assertIn("* 6.4).toFixed(2)}deg`", component)
        self.assertIn("velocity * 9", component)
        self.assertIn("Math.atan2", component)
        self.assertIn("Math.hypot(x - previous.x, y - previous.y)", component)
        self.assertIn('pointerType !== "mouse"', component)
        self.assertIn(".card.liquid-card:hover", css)
        self.assertIn(".liquid-card-glint", css)
        self.assertIn("var(--glint-strength, .3)", css)
        self.assertIn("@supports (translate: 0 0 1px)", css)
        self.assertIn("calc(20px + var(--depth-burst, 0px))", css)
        self.assertIn("opacity: .08;", css)
        self.assertIn("perspective(900px)", css)
        self.assertIn("@media (pointer: coarse)", css)

    def test_site_wide_css_motion_pauses_when_the_document_is_hidden(self):
        visibility = (ROOT / "web-source/src/utils/document-visibility.ts").read_text(encoding="utf-8")
        styles = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        for filename in ("App.tsx", "LegacyApp.tsx"):
            app = (ROOT / "web-source/src" / filename).read_text(encoding="utf-8")
            self.assertIn("installDocumentVisibilityPause", app)
            self.assertIn("useEffect(() => installDocumentVisibilityPause(), []);", app)
        self.assertIn('root.documentElement.classList.toggle("document-hidden", root.hidden)', visibility)
        self.assertIn('root.addEventListener("visibilitychange", update)', visibility)
        self.assertIn('root.removeEventListener("visibilitychange", update)', visibility)
        self.assertIn("html.document-hidden *::after", styles)
        self.assertIn("animation-play-state: paused !important", styles)

    def test_focus_timers_stop_background_ticks_and_refresh_when_visible(self):
        interval_hook = (ROOT / "web-source/src/utils/use-visible-interval.ts").read_text(encoding="utf-8")
        self.assertIn("if (document.hidden) return", interval_hook)
        self.assertIn("window.setInterval(() => callbackRef.current(), delay)", interval_hook)
        self.assertIn('document.addEventListener("visibilitychange", onVisibilityChange)', interval_hook)
        self.assertIn('document.removeEventListener("visibilitychange", onVisibilityChange)', interval_hook)
        for filename in ("LearningDashboard.tsx", "LegacyLearningDashboard.tsx"):
            dashboard = (ROOT / "web-source/src/components" / filename).read_text(encoding="utf-8")
            self.assertIn("useVisibleInterval", dashboard)
            self.assertIn("running && endAt !== null ? 1000 : null", dashboard)
            self.assertIn("Math.ceil((endAt - Date.now()) / 1000)", dashboard)

    def test_doomsday_countdown_updates_only_its_clock_and_sleeps_in_background(self):
        splash = (ROOT / "web-source/src/components/DoomsdaySplash.tsx").read_text(encoding="utf-8")
        self.assertIn("function CountdownClock()", splash)
        self.assertIn("<CountdownClock />", splash)
        self.assertIn("useVisibleInterval", splash)
        self.assertIn("remaining > 0 ? second : null", splash)
        self.assertNotIn("const countdown = useNewYearCountdown();\n  const number", splash[splash.index("export default function DoomsdaySplash") :])

    def test_feature_wave_matches_the_previous_motion_and_respects_reduced_motion(self):
        features = (ROOT / "web-source/src/components/Features.tsx").read_text(encoding="utf-8")
        app = (ROOT / "web-source/src/App.tsx").read_text(encoding="utf-8")
        self.assertIn('import { m as mComponent } from "motion/react";', features)
        self.assertIn("animate={{ x: [0, -100] }}", features)
        self.assertIn('transition={{ duration: 3 + i, repeat: Infinity, ease: "linear" }}', features)
        self.assertIn("useElementVisibility<SVGSVGElement>(\"80px\")", features)
        self.assertIn("reduced || !isVisible", features)
        self.assertIn("<svg ref={ref}", features)
        self.assertIn("style={{ translateY: i * 4 - 4 }}", features)
        self.assertIn('<MotionConfig reducedMotion="user"', app)

    def test_reference_marquee_shimmer_and_atmosphere_are_restored(self):
        hero = (ROOT / "web-source/src/components/Hero.tsx").read_text(encoding="utf-8")
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        self.assertIn('{[false, true].map((duplicate)', hero)
        self.assertIn('aria-hidden={duplicate || undefined}', hero)
        self.assertIn("animation: marquee 40s linear infinite", css)
        self.assertIn("animation: shimmer 8s linear infinite", css)
        self.assertIn("animation: aurora-drift 26s ease-in-out infinite alternate", css)
        self.assertIn("prefers-reduced-motion: reduce", css)

    def test_reference_motion_and_live_reduced_motion_updates_are_supported(self):
        hero = (ROOT / "web-source/src/components/Hero.tsx").read_text(encoding="utf-8")
        features = (ROOT / "web-source/src/components/Features.tsx").read_text(encoding="utf-8")
        ui = (ROOT / "web-source/src/components/ui.tsx").read_text(encoding="utf-8")
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        self.assertIn("let staticFrame = motionPreference?.matches ?? false;", hero)
        self.assertIn("const unsubscribeMotionPreference = subscribeMediaQuery(motionPreference, onMotionPreferenceChange);", hero)
        self.assertIn("unsubscribeMotionPreference();", hero)
        self.assertIn("if (staticFrame) draw(900);", hero)
        self.assertIn("const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1 : 1.5);", hero)
        self.assertIn("const gap = lite ? 48 : 36;", hero)
        self.assertIn("82 + (x / Math.max(width, 1)) * 30", hero)
        self.assertIn("darkTheme ? 34 : 25", hero)
        self.assertNotIn('Boolean(reduceMotion || document.documentElement.classList.contains("performance-lite"))', hero)
        self.assertNotIn("reduced || performanceLite", features)
        self.assertIn("const freezeMotion = Boolean(reduced || !isVisible);", features)
        self.assertIn("const freezeMotion = Boolean(useReducedMotion());", ui)
        self.assertNotIn("performanceLite ||", ui)
        self.assertNotIn(".performance-lite .phone-float-chip", css)
        self.assertNotIn(".performance-lite .animate-wave-move", css)
        self.assertIn("@media (prefers-reduced-motion: reduce)", css)

    def test_reference_ambient_motion_is_bounded_and_respects_reduced_motion(self):
        app = (ROOT / "web-source/src/App.tsx").read_text(encoding="utf-8")
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        hero = (ROOT / "web-source/src/components/Hero.tsx").read_text(encoding="utf-8")
        legacy_hero = (ROOT / "web-source/src/components/LegacyHero.tsx").read_text(encoding="utf-8")
        visibility_hook = (ROOT / "web-source/src/utils/use-element-visibility.ts").read_text(encoding="utf-8")
        features = (ROOT / "web-source/src/components/Features.tsx").read_text(encoding="utf-8")
        lab = (ROOT / "web-source/src/components/Lab.tsx").read_text(encoding="utf-8")
        ui = (ROOT / "web-source/src/components/ui.tsx").read_text(encoding="utf-8")
        footer = (ROOT / "web-source/src/components/Footer.tsx").read_text(encoding="utf-8")
        self.assertNotIn("window.addEventListener(\"pointermove\"", app)
        self.assertNotIn("window.addEventListener(\"scroll\"", app)
        self.assertNotIn('className="aurora"', app)
        self.assertNotIn('className="noise"', app)
        self.assertNotIn(".aurora", css)
        self.assertNotIn(".noise", css)
        self.assertIn("animation: biruni-orbit-base", css)
        self.assertIn("animation: phone-sample-float", css)
        self.assertIn("@keyframes shimmer", css)
        self.assertIn("@keyframes marquee", css)
        self.assertIn("@keyframes aurora-drift", css)
        self.assertIn("body::before", css)
        self.assertIn("inset: -10vmax", css)
        self.assertIn("filter: blur(22px)", css)
        self.assertIn("body::before { inset: -6rem; filter: blur(16px);", css)
        self.assertIn("motion/react", hero)
        self.assertIn("repeat: Infinity", hero)
        for source in (hero, legacy_hero):
            self.assertIn('useElementVisibility<HTMLElement>("80px")', source)
            self.assertIn('heroVisible ? "" : " is-offscreen"', source)
            self.assertIn("active={heroVisible}", source)
        self.assertIn("IntersectionObserver", visibility_hook)
        self.assertIn("setIsVisible(entry.isIntersecting)", visibility_hook)
        self.assertIn("animation-play-state: paused !important", css)
        self.assertIn('id="top"', hero)
        self.assertIn('href="#download"', hero)
        self.assertIn('[pathFor("resources"), tr("کد کتاب‌ها", "Textbook codes")]', hero)
        self.assertIn('href={pathFor("laboratory")}', hero)
        self.assertEqual(features.count("repeat: Infinity"), 1)
        self.assertNotIn("repeat: Infinity", footer)
        self.assertIn("content-visibility: auto", css)
        self.assertIn("contain-intrinsic-size: auto 7200px", css)
        self.assertIn('initial={freezeMotion ? false', ui)
        self.assertIn('document.documentElement.classList.contains("performance-lite")', lab)
        self.assertIn('const { t, stageRef, paused, setPaused, systemReducedMotion } = useTime(speed);', lab)
        self.assertIn('const progress = systemReducedMotion ? 0 : (t / duration + i * 0.17) % 1;', lab)
        self.assertIn('className="physics-pulse"', lab)
        self.assertIn("1000 / 30", lab)

    def test_site_wide_reveal_and_route_motion_are_polished_and_reduced_motion_safe(self):
        ui = (ROOT / "web-source/src/components/ui.tsx").read_text(encoding="utf-8")
        styles = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        routes = (ROOT / "web-source/src/multipage.css").read_text(encoding="utf-8")
        self.assertIn("scale: 0.985", ui)
        self.assertIn("scale: 1", ui)
        self.assertIn("Math.min(delay, 0.36)", ui)
        self.assertIn('amount: 0.12, margin: "-48px 0px"', ui)
        self.assertIn("#main { animation: site-content-arrive", styles)
        self.assertIn("@keyframes site-content-arrive", styles)
        self.assertIn("#main { animation: none !important; }", styles)
        self.assertIn("route-fade-in 360ms", routes)
        self.assertIn("translateY(9px) scale(.995)", routes)
        self.assertIn("animation: none !important", routes)
        self.assertIn("nav-popover-enter 190ms", routes)
        self.assertIn("mobile-nav-arrive 360ms", routes)
        self.assertIn("command-search-enter 260ms", styles)
        self.assertIn("command-search-backdrop 220ms", styles)
        self.assertIn(".site-search-dialog[open]::backdrop { animation: none !important; }", styles)

    def test_below_fold_lab_mount_is_deferred_but_search_activation_is_replayed(self):
        app = (ROOT / "web-source/src/LegacyApp.tsx").read_text(encoding="utf-8")
        ui = (ROOT / "web-source/src/components/ui.tsx").read_text(encoding="utf-8")
        platform_pages = (ROOT / "web-source/src/pages/Pages.tsx").read_text(encoding="utf-8")
        self.assertIn("<Lab />", platform_pages)
        self.assertIn('<DeferredMount activationEvent="atavision:open-lab"', app)
        legacy_app = (ROOT / "web-source/src/LegacyApp.tsx").read_text(encoding="utf-8")
        for section_id in ("formulas", "chapters", "download", "books", "heritage", "about", "contact", "faq"):
            self.assertIn(f'id="{section_id}"', legacy_app)
        self.assertIn('activationEvent="atavision:search-chapter"', legacy_app)
        self.assertIn("<FormulaLibrary />", legacy_app)
        self.assertIn("<Chapters />", legacy_app)
        self.assertIn('rootMargin: "700px 0px"', ui)
        self.assertIn("window.dispatchEvent(new CustomEvent(activationEvent, { detail }))", ui)
        self.assertIn('aria-busy={!ready}', ui)
        self.assertIn('typeof IntersectionObserver !== "undefined"', ui)

    def test_optional_media_apis_have_fallbacks_for_restricted_browsers(self):
        media = (ROOT / "web-source/src/utils/media.ts").read_text(encoding="utf-8")
        legacy_app = (ROOT / "web-source/src/LegacyApp.tsx").read_text(encoding="utf-8")
        hero = (ROOT / "web-source/src/components/LegacyHero.tsx").read_text(encoding="utf-8")
        ui = (ROOT / "web-source/src/components/ui.tsx").read_text(encoding="utf-8")
        template = (ROOT / "web-source/legacy.html").read_text(encoding="utf-8")
        self.assertIn('typeof window.matchMedia !== "function"', media)
        self.assertIn("typeof window === \"undefined\"", media)
        self.assertIn("mediaQuery.addListener(listener)", media)
        self.assertNotIn("prefers-color-scheme", legacy_app)
        self.assertIn('typeof ResizeObserver === "undefined" ? null', hero)
        self.assertIn('typeof IntersectionObserver === "undefined" ? null', hero)
        self.assertIn('matchesMediaQuery("(prefers-reduced-motion: reduce)")', ui)
        self.assertNotIn("prefers-color-scheme", template)
        self.assertIn('const darkTheme = savedTheme === "dark";', template)

    def test_each_physics_lab_has_a_reduced_motion_aware_visual_update(self):
        lab = (ROOT / "web-source/src/components/Lab.tsx").read_text(encoding="utf-8")
        required_visual_cues = (
            "animate={{ top: blockTop }}", "force-marker-", "function NewtonVisualization",
            "projectileX", "function WaveGraph", "current-marker-", "pointOnCircuit",
            "function Pendulum", "animate={performanceLite ? undefined : { rotate: angle }}",
            "rayPhase", "AnimationControls", "systemReducedMotion",
        )
        for cue in required_visual_cues:
            self.assertIn(cue, lab, cue)
        self.assertGreaterEqual(lab.count("<ResetButton disabled="), 10)
        self.assertIn('tr("بازگرداندن مقدارهای آغازین", "Restore default values")', lab)
        self.assertIn("Moving markers indicate force-vector direction; they do not represent charge flow.", lab)
        self.assertIn("their speed and spacing are not to scale.", lab)
        self.assertIn("moving marker only illustrates the geometric ray path", lab)
        self.assertIn("key={index} initial={{ opacity: 0, y: 10 }}", lab)
        self.assertIn('key={validResult ? `${result}-${to.id}` : "invalid-conversion"}', lab)

    def test_chapter_review_progress_is_local_validated_and_bilingual(self):
        source = (ROOT / "web-source/src/components/LegacyChapters.tsx").read_text(encoding="utf-8")
        utility = (ROOT / "web-source/src/utils/chapter-progress.mjs").read_text(encoding="utf-8")
        workflow = (ROOT / ".github/workflows/pages.yml").read_text(encoding="utf-8")
        self.assertIn('CHAPTER_PROGRESS_STORAGE_KEY = "atavision:chapter-progress:v1"', utility)
        self.assertIn("window.localStorage.setItem(CHAPTER_PROGRESS_STORAGE_KEY", source)
        self.assertIn('window.addEventListener("storage", onStorage)', source)
        self.assertIn('event.key !== CHAPTER_PROGRESS_STORAGE_KEY', source)
        self.assertIn('id: "in-progress"', source)
        self.assertIn('id: "reviewed"', source)
        self.assertIn('aria-valuenow={studiedCount}', source)
        self.assertIn('aria-label={tr(`وضعیت مطالعهٔ ${title}`, `Study status for ${title}`)}', source)
        self.assertIn("npm run test:chapter-progress", workflow)
        self.assertIn('"Chapter review progress"', (ROOT / "scripts/validate_site.py").read_text(encoding="utf-8"))

    def test_single_page_search_uses_section_anchors_and_opens_chapter_filters(self):
        search = (ROOT / "web-source/src/components/CommandSearch.tsx").read_text(encoding="utf-8")
        chapters = (ROOT / "web-source/src/components/LegacyChapters.tsx").read_text(encoding="utf-8")
        header = (ROOT / "web-source/src/components/LegacyHeader.tsx").read_text(encoding="utf-8")
        self.assertIn('singlePage />', header)
        self.assertIn("const searchIndex = useMemo<IndexedSearchResult[]>(() => open", search)
        self.assertIn("useDeferredValue(query)", search)
        self.assertIn("normalizeSearch(deferredQuery)", search)
        self.assertIn("searchText: normalizeSearch(`${item.title} ${item.detail} ${item.terms}`)", search)
        self.assertIn("item.searchText.includes(normalizedQuery)", search)
        self.assertNotIn("normalizeSearch(`${item.title} ${item.detail} ${item.terms}`).includes(normalizedQuery)", search)
        self.assertIn('item.chapterQuery ? "#chapters" : item.labTab ? "#lab"', search)
        self.assertIn('new CustomEvent("atavision:search-chapter", { detail: item.chapterQuery })', search)
        self.assertIn('window.addEventListener("atavision:search-chapter", onSearchChapter)', chapters)
        self.assertIn('setTrack("all")', chapters)
        self.assertIn('setGrade("all")', chapters)
        self.assertIn('import { curriculum, type CurriculumChapter } from "../curriculum";', chapters)
        self.assertIn("curriculum.filter", chapters)
        self.assertIn('id: 10, label: tr("دهم", "Grade 10")', chapters)
        self.assertIn('id: 11, label: tr("یازدهم", "Grade 11")', chapters)
        self.assertIn('id: 12, label: tr("دوازدهم", "Grade 12")', chapters)
        self.assertIn('import { normalizeSearch } from "../utils/search.mjs";', search)
        self.assertIn('import { normalizeSearch } from "../utils/search.mjs";', chapters)
        self.assertIn('chapter.titleFa, chapter.titleEn', chapters)
        self.assertIn('chapter.titleFa, chapter.titleEn', search)
        self.assertIn("const chapterSearchTextById = new Map(curriculum.map", chapters)
        self.assertIn("chapterSearchTextById.get(chapter.id)", chapters)
        self.assertIn("useDeferredValue(query)", chapters)
        self.assertIn("normalizeSearch(deferredQuery)", chapters)
        self.assertNotIn("normalizeSearch([\n        chapter.titleFa", chapters[chapters.index("const list = useMemo") :])
        multi_page_chapters = (ROOT / "web-source/src/components/Chapters.tsx").read_text(encoding="utf-8")
        self.assertIn("const chapterSearchText = new Map(chapters.map", multi_page_chapters)
        self.assertIn("chapterSearchText.get(chapter)", multi_page_chapters)
        self.assertIn("useDeferredValue(query)", multi_page_chapters)
        self.assertIn("normalizeSearch(deferredQuery)", multi_page_chapters)
        self.assertNotIn("some((field) => normalizeSearch(field)", multi_page_chapters)
        self.assertIn('replace(/[۰-۹٠-٩]/g', (ROOT / "web-source/src/utils/search.mjs").read_text(encoding="utf-8"))

    def test_multipage_command_search_loads_on_demand_and_keeps_shortcut(self):
        header = (ROOT / "web-source/src/components/Header.tsx").read_text(encoding="utf-8")
        self.assertIn('const CommandSearch = lazy(() => import("./CommandSearch"));', header)
        self.assertIn("const [searchLoaded, setSearchLoaded] = useState(false)", header)
        self.assertIn("searchLoaded && <Suspense fallback={null}>", header)
        self.assertIn("setSearchLoaded(true)", header)
        self.assertIn('event.key.toLowerCase() === "k"', header)
        self.assertNotIn('import CommandSearch from "./CommandSearch"', header)

    def test_event_edition_assets_and_styles_load_only_when_selected(self):
        hero = (ROOT / "web-source/src/components/Hero.tsx").read_text(encoding="utf-8")
        main = (ROOT / "web-source/src/main.tsx").read_text(encoding="utf-8")
        self.assertIn('const DoomsdaySplash = lazy(() => Promise.all([', hero)
        self.assertIn('import("../doomsday.css")', hero)
        self.assertIn("<DoomsdaySplash />", hero)
        self.assertNotIn('import "./doomsday.css"', main)
        self.assertIn("isDoomsdayEdition()", hero)

    def test_formula_search_uses_cached_indices_and_defers_filtering(self):
        for filename in ("FormulaLibrary.tsx", "LegacyFormulaLibrary.tsx"):
            source = (ROOT / "web-source/src/components" / filename).read_text(encoding="utf-8")
            self.assertIn("const formulaSearchText = new Map(entries.map", source)
            self.assertIn("useDeferredValue(query)", source)
            self.assertIn("normalize(deferredQuery)", source)
            self.assertIn("formulaSearchText.get(entry.id)", source)
            self.assertNotIn('normalize(`${entry.title} ${entry.formula}`).includes(normalize(query))', source)

    def test_live_single_page_includes_an_honest_contact_section_and_anchor(self):
        app = (ROOT / "web-source/src/LegacyApp.tsx").read_text(encoding="utf-8")
        contact = (ROOT / "web-source/src/components/LegacyFooter.tsx").read_text(encoding="utf-8")
        header = (ROOT / "web-source/src/components/LegacyHeader.tsx").read_text(encoding="utf-8")
        self.assertIn("<Contact />", app)
        self.assertIn('id="contact"', contact)
        self.assertIn("CONTACT_EMAIL", contact)
        self.assertIn("mailto:${CONTACT_EMAIL}", contact)
        self.assertIn("atapm2964@gmail.com", (ROOT / "web-source/src/data.ts").read_text(encoding="utf-8"))
        self.assertNotIn("No public contact channel is listed", contact)
        self.assertNotIn("<form", contact)
        self.assertIn('href: "#contact"', header)

    def test_persian_mobile_menu_button_is_first_in_rtl_header_row(self):
        header = (ROOT / "web-source/src/components/LegacyHeader.tsx").read_text(encoding="utf-8")
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        self.assertEqual(header.count('id="mobile-menu-toggle"'), 1)
        self.assertLess(header.index('id="mobile-menu-toggle"'), header.index('<Logo className="legacy-header-logo" />'))
        self.assertIn('aria-controls="mobile-navigation"', header)
        self.assertIn('aria-expanded={open}', header)
        self.assertIn(".philosophy-header-panel #mobile-menu-toggle", css)
        self.assertIn("@media (pointer: coarse) and (max-width: 640px)", css)

    def test_mobile_brand_keeps_its_legacy_flex_position(self):
        header = (ROOT / "web-source/src/components/LegacyHeader.tsx").read_text(encoding="utf-8")
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        self.assertIn('<Logo className="legacy-header-logo" />', header)
        self.assertNotIn(".legacy-header-logo {\n    position: absolute;", css)

    def test_shared_vertical_rails_align_primary_sections_on_all_viewports(self):
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        rails = css.split("/* One responsive alignment grid", 1)[-1]
        self.assertIn("width: calc(100% - 1.5rem);\n  max-width: calc(72rem - 2.5rem);", rails)
        self.assertIn("#faq {\n  box-sizing: border-box;\n  max-width: 72rem;", rails)
        self.assertIn(".multipage-intro { max-width: 100%; }", rails)
        self.assertIn("padding-inline: 1.25rem;", rails)
        self.assertIn("@media (max-width: 640px)", rails)
        mobile = rails.split("@media (max-width: 640px)", 1)[-1]
        self.assertIn(":root { --mobile-page-gutter: 0.75rem; }", mobile)
        self.assertIn("width: calc(100% - 0.5rem);\n    max-width: calc(100% - 0.5rem);", mobile)
        self.assertIn("width: calc(100% - 1.5rem);", mobile)
        self.assertIn("padding-inline: var(--mobile-page-gutter);", mobile)

        # Mobile header is inset by 8px; the panel's remaining 8px per side
        # produces the same 12px rail as sections and the hero at every size.
        for viewport in (320, 375, 390, 430, 640):
            panel_width = viewport - 24
            self.assertEqual((viewport - panel_width) // 2, 12)
            self.assertEqual(viewport - panel_width, 2 * 12)

        # At tablet widths, the header's parent contributes 8px and the panel
        # width calculation adds 12px; 72rem shells add their 20px inner rail.
        for viewport in (641, 768, 1024, 1152):
            panel_width = viewport - 40
            self.assertEqual((viewport - panel_width) // 2, 20)

    def test_site_keeps_default_100_percent_browser_zoom(self):
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        html = (ROOT / "web-source/index.html").read_text(encoding="utf-8")
        self.assertNotRegex(css, r"(?im)^\s*zoom\s*:")
        self.assertIn('name="viewport" content="width=device-width, initial-scale=1.0"', html)

    def test_document_horizontal_overflow_is_clipped_without_disabling_inner_scrollers(self):
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        html_rules = css.split("html {", 1)[1].split("}", 1)[0]
        body_rules = css.split("body {", 1)[1].split("}", 1)[0]
        self.assertIn("overflow-x: hidden;", html_rules)
        self.assertIn("overflow-x: clip;", html_rules)
        self.assertIn("overflow-x: hidden;", body_rules)
        self.assertIn("overflow-x: clip;", body_rules)
        self.assertIn(".formula-library-filters { display: flex; gap: 0.45rem; overflow-x: auto;", css)
        self.assertIn(".formula-expression { display: block; margin-top: 0.8rem; padding: 0.8rem 0.7rem; overflow-x: auto;", css)

    def test_major_mobile_sections_share_horizontal_gutters_with_the_header(self):
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        mobile = css.split("/* Mobile viewport guards are kept separate", 1)[-1]
        self.assertIn(":root { --mobile-page-gutter: 0.75rem; }", mobile)
        self.assertIn(".site-container,\n  #faq,\n  #download > .relative.mx-auto,\n  .site-footer > .relative.mx-auto,\n  .site-footer > .site-footer-nav {\n    padding-inline: var(--mobile-page-gutter);", mobile)
        self.assertNotIn("--mobile-page-gutter: 1.6rem", mobile)
        self.assertNotIn("--mobile-page-gutter: 1.35rem", mobile)

    def test_legacy_full_page_geometry_is_restored_without_reverting_theme_colors(self):
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        restored = css.split("/* Historical full-page geometry from 2e242a5", 1)[-1].split("/* One responsive alignment grid", 1)[0]
        self.assertIn(".philosophy-hero-frame { display: block; }", restored)
        self.assertIn(".philosophy-hero-frame {\n  position: relative;\n  overflow: hidden;", restored)
        self.assertIn("height: clamp(350px, 43vw, 500px);", restored)
        self.assertIn(".philosophy-actions > a", restored)
        self.assertIn("@media (max-width: 700px)", restored)
        self.assertIn(".philosophy-stats {", restored)
        self.assertNotRegex(restored, r"(?:#[0-9a-fA-F]{3,8}|rgba?\(|\b(?:background|color)\s*:)")
        mobile = css.split("/* Mobile viewport guards are kept separate", 1)[-1]
        self.assertIn("--mobile-page-gutter: 0.75rem;", mobile)
        self.assertNotRegex(restored, r"\.philosophy-hero-section > div\s*\{[^}]*padding-inline")

    def test_redesigned_header_and_scroll_progress_are_mounted_in_both_apps(self):
        app = (ROOT / "web-source/src/App.tsx").read_text(encoding="utf-8")
        legacy_app = (ROOT / "web-source/src/LegacyApp.tsx").read_text(encoding="utf-8")
        progress = (ROOT / "web-source/src/components/ScrollProgress.tsx").read_text(encoding="utf-8")
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        validate_navigation_and_scroll_progress(app, legacy_app, progress, css)
        self.assertIn("site-header-shell", (ROOT / "web-source/src/components/Header.tsx").read_text(encoding="utf-8"))
        self.assertIn("site-header-shell", (ROOT / "web-source/src/components/LegacyHeader.tsx").read_text(encoding="utf-8"))
        self.assertIn("scroll-padding-top: 6rem", css)
        self.assertIn("scroll-margin-top: 6rem", css)
        self.assertIn(".site-header-shell.fixed {", css)
        theme_switch = (ROOT / "web-source/src/components/ThemeSwitch.tsx").read_text(encoding="utf-8")
        self.assertIn('type="checkbox"', theme_switch)
        self.assertIn('role="switch"', theme_switch)
        self.assertIn("checked={dark}", theme_switch)
        self.assertIn("theme-switch__stars-container", theme_switch)
        self.assertNotIn("system", theme_switch.lower())
        self.assertIn("padding-inline-start: max(0.5rem, env(safe-area-inset-left));", css)
        multipage = (ROOT / "web-source/src/multipage.css").read_text(encoding="utf-8")
        self.assertIn(".multipage-shell { min-height: 55vh; padding-block: 7.2rem 4.5rem; }", multipage)

    def test_multi_page_surfaces_use_layered_glass_depth_without_forcing_motion(self):
        css = (ROOT / "web-source/src/multipage.css").read_text(encoding="utf-8")
        self.assertIn("radial-gradient(ellipse at 12% 0%", css)
        self.assertIn("backdrop-filter: blur(var(--glass-blur)) saturate(1.22)", css)
        self.assertIn("rotateX(1.8deg) rotateY(-2deg) translate3d(0, -6px, 9px)", css)
        self.assertIn("translate: 0 0 16px", css)
        self.assertIn("(prefers-reduced-motion: reduce)", css)
        self.assertIn("transform: none !important", css)

    def test_desktop_navigation_stays_in_flow_and_reserves_space_for_header_controls(self):
        header = (ROOT / "web-source/src/components/LegacyHeader.tsx").read_text(encoding="utf-8")
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        self.assertIn('className="legacy-desktop-nav hidden items-center gap-1 lg:flex"', header)
        self.assertIn('className="legacy-header-download btn-primary hidden rounded-xl px-5 py-2.5 text-sm font-bold lg:inline-flex"', header)
        self.assertIn("@media (min-width: 1024px)", css)
        self.assertIn(".legacy-desktop-nav {\n    position: static;\n    flex: 1 1 auto;\n    min-width: 0;", css)
        self.assertIn("overflow-x: auto;", css)
        self.assertIn(".legacy-desktop-nav a { flex: 0 0 auto; padding-inline: 0.5rem; }", css)
        self.assertIn(".legacy-header-download { display: none; }", css)
        self.assertNotIn(".legacy-desktop-nav {\n    position: absolute;", css)

    def test_mobile_hero_and_header_are_contained_within_narrow_viewports(self):
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        mobile_rules = css.split("/* Mobile viewport guards are kept separate", 1)[-1]
        self.assertIn("width: calc(100% - 1.5rem)", mobile_rules)
        self.assertIn("width: calc(100% - 0.5rem)", mobile_rules)
        self.assertIn("max-width: calc(100% - 0.5rem)", mobile_rules)
        self.assertNotIn("width: 100%;\n    max-width: 100%;", mobile_rules)
        self.assertIn("flex: 0 1 56%", mobile_rules)
        self.assertIn("flex: 0 1 42%", mobile_rules)
        self.assertIn(".phone-chip-formula {\n    right: 0;", mobile_rules)
        self.assertIn(".phone-chip-offline {\n    left: 0;", mobile_rules)

    def test_responsive_rules_cover_short_landscape_and_touch_targets(self):
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        self.assertIn("@media (orientation: landscape) and (max-height: 520px)", css)
        self.assertIn(".philosophy-art { height: clamp(220px, 60vh, 330px); min-height: 220px; }", css)
        self.assertIn("@media (pointer: coarse) and (max-width: 640px)", css)
        self.assertIn("min-height: 2.75rem", css)
        self.assertIn('input[type="range"] {\n    height: 2.75rem;', css)

    def test_brand_font_prefers_bundled_vazirmatn_and_keeps_local_fallbacks(self):
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        font_stack = css.split("--font-sans:", 1)[1].split(";", 1)[0]
        self.assertTrue(font_stack.lstrip().startswith('"Vazirmatn Variable"'))
        self.assertNotIn('"B Nazanin"', font_stack)
        self.assertNotIn('"BNazanin"', font_stack)

    def test_contact_page_links_messaging_profiles_and_copies_whatsapp_handle_safely(self):
        pages = (ROOT / "web-source/src/pages/Pages.tsx").read_text(encoding="utf-8")
        css = (ROOT / "web-source/src/multipage.css").read_text(encoding="utf-8")
        self.assertIn('const CONTACT_HANDLE = "MRAtapm"', pages)
        self.assertIn('href: `https://t.me/${CONTACT_HANDLE}`', pages)
        for domain in ("https://t.me/", "https://rubika.ir/", "https://ble.ir/", "https://shad.ir/"):
            self.assertIn(domain, pages)
        self.assertIn("await navigator.clipboard.writeText(WHATSAPP_PHONE_DISPLAY)", pages)
        self.assertIn('const WHATSAPP_PHONE = "989303134882"', pages)
        self.assertIn('href={`https://wa.me/${WHATSAPP_PHONE}`}', pages)
        self.assertIn("if (!navigator.clipboard?.writeText)", pages)
        self.assertIn('target="_blank" rel="noopener noreferrer"', pages)
        for class_name in (".contact-channel-grid", ".contact-channel-card", ".contact-copy-status"):
            self.assertIn(class_name, css)
        self.assertIn("@media (prefers-reduced-motion: reduce)", css)

    def test_only_arabic_and_basic_latin_font_subsets_are_bundled(self):
        fonts = (ROOT / "web-source/src/fonts.css").read_text(encoding="utf-8")
        self.assertIn("vazirmatn-arabic-wght-normal.woff2", fonts)
        self.assertIn("vazirmatn-latin-wght-normal.woff2", fonts)
        self.assertNotIn("latin-ext", fonts)
        self.assertEqual(fonts.count("@font-face"), 2)

    def test_class_names_do_not_ship_the_large_tailwind_merge_runtime(self):
        helper = (ROOT / "web-source/src/utils/cn.ts").read_text(encoding="utf-8")
        package = json.loads((ROOT / "web-source/package.json").read_text(encoding="utf-8"))
        self.assertIn("return clsx(inputs)", helper)
        self.assertNotIn("tailwind-merge", helper)
        self.assertNotIn("tailwind-merge", package.get("dependencies", {}))
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        self.assertIn(".site-container.site-container-compact", css)

    def test_offline_focus_timer_is_local_accessible_and_has_adjustable_sessions(self):
        dashboard = (ROOT / "web-source/src/components/LearningDashboard.tsx").read_text(encoding="utf-8")
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        self.assertIn('const focusCountKey = "atavision-focus-count-v1"', dashboard)
        self.assertIn("const focusMinutes = [15, 25, 45]", dashboard)
        self.assertIn("Number.isSafeInteger(record.count)", dashboard)
        self.assertIn("Date.now()", dashboard)
        self.assertIn("useVisibleInterval", dashboard)
        self.assertIn("if (seconds === 0 && !finished.current)", dashboard)
        self.assertIn('role="timer"', dashboard)
        self.assertIn('<span className="focus-clock-time">{time}</span>', dashboard)
        self.assertIn('aria-live="polite"', dashboard)
        self.assertIn("setCompleted((count) => count + 1)", dashboard)
        self.assertIn("The timer does not send notifications or play an alarm when it ends.", dashboard)
        self.assertIn(".focus-clock-progress", css)
        self.assertIn("@media (prefers-reduced-motion: reduce)", css)

    def test_motion_uses_lazy_animation_features_and_lenses_remain_accessible(self):
        app = (ROOT / "web-source/src/App.tsx").read_text(encoding="utf-8")
        header = (ROOT / "web-source/src/components/Header.tsx").read_text(encoding="utf-8")
        formulas = (ROOT / "web-source/src/components/FormulaLibrary.tsx").read_text(encoding="utf-8")
        chapters = (ROOT / "web-source/src/components/Chapters.tsx").read_text(encoding="utf-8")
        lab = (ROOT / "web-source/src/components/Lab.tsx").read_text(encoding="utf-8")
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        self.assertIn("<LazyMotion features={domAnimation} strict>", app)
        self.assertNotIn("from \"motion/react\"", formulas)
        for component in (formulas, chapters, lab):
            self.assertIn("selection-lens-enter", component)
        self.assertIn('aria-current={current === item.key ? "page" : undefined}', header)
        self.assertIn(":focus-visible", (ROOT / "web-source/src/multipage.css").read_text(encoding="utf-8"))
        self.assertNotIn("layoutId=", header + chapters + lab)
        self.assertIn(".glass-nav-indicator, .formula-filter-lens", css)
        self.assertIn("@media (prefers-reduced-motion: reduce)", css)
        self.assertIn(".dark .formula-filter.is-active", css)

    def test_achaemenid_visual_layer_is_original_subtle_and_motion_safe(self):
        heritage = (ROOT / "web-source/src/components/Heritage.tsx").read_text(encoding="utf-8")
        header = (ROOT / "web-source/src/components/Header.tsx").read_text(encoding="utf-8")
        hero = (ROOT / "web-source/src/components/Hero.tsx").read_text(encoding="utf-8")
        footer = (ROOT / "web-source/src/components/Footer.tsx").read_text(encoding="utf-8")
        experience = (ROOT / "web-source/src/components/HeritageExperience.tsx").read_text(encoding="utf-8")
        assets = (ROOT / "web-source/src/components/HeritageAssets.tsx").read_text(encoding="utf-8")
        shared_ui = (ROOT / "web-source/src/components/ui.tsx").read_text(encoding="utf-8")
        app = (ROOT / "web-source/src/pages/Pages.tsx").read_text(encoding="utf-8")
        legacy_app = (ROOT / "web-source/src/LegacyApp.tsx").read_text(encoding="utf-8")
        css = (ROOT / "web-source/src/index.css").read_text(encoding="utf-8")
        notes = (ROOT / "web-source/ACHAEMENID-DESIGN-NOTES.md").read_text(encoding="utf-8")
        self.assertIn("not a copy of an archaeological object", heritage)
        self.assertIn("heritage-home-callout", app)
        self.assertIn('className="multipage-intro-frieze"', app)
        self.assertIn(".multipage-intro::before", (ROOT / "web-source/src/multipage.css").read_text(encoding="utf-8"))
        self.assertIn(".multipage-intro-frieze", (ROOT / "web-source/src/multipage.css").read_text(encoding="utf-8"))
        self.assertIn("heritage-home-emblem", app)
        self.assertIn("HeritagePalmetteFrieze", heritage)
        self.assertIn("<HeritagePalmetteFrieze", app)
        self.assertIn(".heritage-home-frieze", (ROOT / "web-source/src/multipage.css").read_text(encoding="utf-8"))
        self.assertIn("heritage-mark-ticks", heritage)
        self.assertIn("heritage-mark-ring--inner", heritage)
        self.assertIn("heritage-capital-engraving", experience)
        self.assertIn("heritage-frieze-rosette", experience)
        self.assertIn("abstract capital study", experience)
        self.assertIn("Symmetric animal-capital vocabulary as a contemporary study", assets)
        self.assertIn("<circle cx=\"50\" cy=\"33\" r=\"5\" />", assets)
        self.assertIn("min-height: 9.5rem", css)
        self.assertIn("repeating-conic-gradient(from 22.5deg at 50% 56%", css)
        self.assertIn(".heritage-mark--animated .heritage-mark-ticks path", css)
        self.assertIn("<HeritageMark className=\"section-heading-mark\" />", shared_ui)
        self.assertIn(".section-eyebrow .section-heading-mark", css)
        self.assertIn("<HeritageMark animated", header)
        self.assertIn("<HeritageColonnade />", hero)
        self.assertIn("<HeritageRule />", footer)
        self.assertIn("<PasargadaeGlyph", footer)
        self.assertNotIn("HeritageExperience", app)
        self.assertIn("<HeritageExperience />", legacy_app)
        self.assertIn('id="heritage"', experience)
        self.assertIn("useInView(sectionRef, { once: true", experience)
        self.assertIn("Persepolis capitals combine layered volutes", experience)
        self.assertIn("origins", experience)
        self.assertIn("not an Achaemenid attribution", experience)
        self.assertIn("not a reconstruction of a historic garden or tile", experience)
        self.assertIn("not a map, route, or elevation dataset", experience)
        self.assertIn("Pasargadae entry", notes)
        self.assertIn("six-tier receding plinth", notes)
        self.assertIn("--heritage-bronze: #3F6383", css)
        self.assertIn("--heritage-gold: #3F6383", css)
        self.assertIn("--heritage-stone: #E2E9F0", css)
        self.assertIn("@media (prefers-reduced-motion: reduce)", css)
        self.assertIn("stroke-dashoffset: 0", css)
        self.assertIn("not a Persepolitan emblem", notes)
        self.assertIn("does not reproduce the cylinder", notes)
        self.assertIn("Babylonian-language and Babylonian-script", notes)
        self.assertNotIn("Cyrus Cylinder", heritage + hero)


if __name__ == "__main__":
    unittest.main()
