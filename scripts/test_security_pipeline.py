#!/usr/bin/env python3
"""Dependency-free regression tests for CSP generation and verification."""
import re
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from check_inline_js import validate_authored_source, validate_inline_script
from finalize_site import finalize_document
from validate_site import DocumentAudit, composite_rgba_over_hex, validate_bilingual_app, validate_blank_target_rel, validate_csp, validate_english_focus_contrast, validate_displayed_download_facts, validate_lab_controls, validate_no_external_css, validate_no_remote_resources, validate_referrer_policy, validate_react_skip_link, validate_no_inline_handlers, validate_reduced_motion, validate_responsive_layout, validate_safe_url_attributes, validate_skip_link, validate_smooth_motion, validate_theme_contrast, validate_theme_modes, validate_theme_system, validate_drive_platform_links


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

    def test_dependency_review_blocks_vulnerable_pr_changes_without_write_access(self):
        workflow = (ROOT / ".github/workflows/dependency-review.yml").read_text(encoding="utf-8")
        self.assertIn("pull_request:", workflow)
        self.assertIn("pull-requests: read", workflow)
        self.assertIn("fail-on-severity: low", workflow)
        self.assertIn("comment-summary-in-pr: never", workflow)
        self.assertNotIn("pull-requests: write", workflow)
        self.assertIn("actions/dependency-review-action@bbc44d14a204704ccc493733616cd1e93a0321ec", workflow)

    def test_secret_scanning_is_read_only_and_suppresses_comment_artifacts(self):
        workflow = (ROOT / ".github/workflows/secrets.yml").read_text(encoding="utf-8")
        self.assertIn("fetch-depth: 0", workflow)
        self.assertIn("contents: read", workflow)
        self.assertIn("pull-requests: read", workflow)
        self.assertIn("GITLEAKS_ENABLE_COMMENTS: 'false'", workflow)
        self.assertIn("GITLEAKS_ENABLE_UPLOAD_ARTIFACT: 'false'", workflow)
        self.assertNotIn("pull-requests: write", workflow)
        self.assertIn("gitleaks/gitleaks-action@e0c47f4f8be36e29cdc102c57e68cb5cbf0e8d1e", workflow)

    def test_new_tab_links_require_noopener_and_noreferrer(self):
        safe = self.audit('<a href="https://example.invalid" target="_blank" rel="noopener noreferrer">out</a>')
        validate_blank_target_rel(safe, "safe.html")
        unsafe = self.audit('<a href="https://example.invalid" target="_blank" rel="noopener">out</a>')
        with self.assertRaisesRegex(ValueError, "noopener noreferrer"):
            validate_blank_target_rel(unsafe, "unsafe.html")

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

    def test_displayed_statistics_are_stable_on_both_locales(self):
        source = (ROOT / "web-source/src/components/ui.tsx").read_text(encoding="utf-8")
        self.assertIn("return <span>{fa(to, 0) + suffix}</span>;", source)
        self.assertNotIn("animate(0, to", source)
        self.assertIn("[26, tr(\"فصل آموزشی\", \"chapters\")]", (ROOT / "web-source/src/components/Hero.tsx").read_text(encoding="utf-8"))
        self.assertIn("<Counter to={26} />", (ROOT / "web-source/src/components/Features.tsx").read_text(encoding="utf-8"))

    def test_only_reviewed_drive_file_links_are_allowed(self):
        ids = (
            "1fejz3PRP8r2ERaA7ARCoy5jZtmhJpLHl",
            "1VbUhtgcnAlP140LE-K_XW9uBvAciEKdo",
            "1C_GSPHH7cnHCTP4lSftDaY-RjxhZZ8Kl",
            "1x2z_dZ17h6G3-vQT36Ph-XB5tWe0mLmA",
        )
        links = " ".join(f"https://drive.google.com/file/d/{file_id}/view?usp=drivesdk" for file_id in ids)
        validate_drive_platform_links(links, links)
        with self.assertRaisesRegex(ValueError, "four reviewed Google Drive file links"):
            validate_drive_platform_links(links.replace(ids[0], "unreviewed-id"), links)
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

    def test_changed_inline_script_is_rejected_by_csp_validation(self):
        finalized, _ = finalize_document(self.path)
        tampered = finalized.decode("utf-8").replace("window.ready = true", "window.ready = false")
        with self.assertRaisesRegex(ValueError, "CSP"):
            validate_csp(self.audit(tampered), "tampered.html")

    def test_external_script_is_rejected_during_finalization(self):
        self.path.write_text(
            '<!doctype html><html><head><meta charset="utf-8"></head><body>'
            '<script src="https://example.invalid/app.js"></script>'
            '<script>window.ready = true;</script></body></html>',
            encoding="utf-8",
        )
        with self.assertRaisesRegex(ValueError, "external JavaScript"):
            finalize_document(self.path)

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
        css = '.gradient-text { background: var(--gradient-heading); } @media (pointer: coarse) { .spot::before { display: none; } } @media (max-width: 640px) { .aurora span { filter: blur(54px); } }'
        lab = '''function useTime() { if (now - lastCommit >= 1000 / 60) {} }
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
            validate_smooth_motion(ui, app, css, lab.replace("1000 / 60", "1000 / 30"))
        with self.assertRaisesRegex(ValueError, "pause and resume"):
            validate_smooth_motion(ui, app, css, lab.replace("Pause animation", "Play animation"))
        with self.assertRaisesRegex(ValueError, "playback-speed"):
            validate_smooth_motion(ui, app, css, lab.replace(" * speed", ""))

    def test_responsive_layout_requires_mobile_hero_and_stacked_download_cards(self):
        css = """
        @media (max-width: 700px) { .philosophy-art { height: clamp(300px, 84vw, 390px); } }
        @media (max-width: 420px) { .philosophy-stats div { min-width: 0; flex: 1 1 0; } }
        """
        header = 'className="lg:hidden" className="lg:inline-flex min-w-0" window.matchMedia("(min-width: 1024px)")'
        download = 'className="mb-5 flex flex-col gap-3 sm:flex-row"'
        template = '<meta name="viewport" content="width=device-width, initial-scale=1.0" />'
        validate_responsive_layout(css, header, download, template)
        with self.assertRaisesRegex(ValueError, "device-width viewport"):
            validate_responsive_layout(css, header, download, '<meta name="viewport" content="initial-scale=1" />')
        with self.assertRaisesRegex(ValueError, "Download card headings"):
            validate_responsive_layout(css, header, "flex-col", template)

    def test_theme_cycle_exposes_system_light_and_dark_accessibly(self):
        app = '''export type ThemeMode = "system" | "light" | "dark";
themeMode === "system" ? "light" : themeMode === "light" ? "dark" : "system"
window.localStorage.setItem("theme", next)
setSystemDark(event.matches)
event.key !== "theme"'''
        header = '''aria-label={themeAction}
System theme; activate for Light
Light theme; activate for Dark
Dark theme; activate for System
<Monitor className=
<Moon className=
<Sun className='''
        validate_theme_modes(app, header)
        with self.assertRaisesRegex(ValueError, "system, light, and dark"):
            validate_theme_modes(app.replace('"system"', '"dark"'), header)
        with self.assertRaisesRegex(ValueError, "bilingual header"):
            validate_theme_modes(app, header.replace("System theme; activate for Light", "Theme"))

    def test_shared_visual_tokens_drive_components_and_browser_chrome(self):
        css = (
            ":root { --theme-color: #f4eee7; --gradient-action: linear-gradient(red, blue); "
            "--gradient-heading: linear-gradient(red, blue); --gradient-border: linear-gradient(red, blue); --shadow-action: none; } "
            ".dark { --theme-color: #100c0d; } "
            ".btn-primary { background: var(--gradient-action); } "
            ".gradient-text { background: var(--gradient-heading); } "
            ".gborder::after { background: var(--gradient-border); }"
        )
        app = 'getPropertyValue("--theme-color")'
        template = 'darkTheme ? "#100c0d" : "#f4eee7"'
        validate_theme_system(css, app, template)
        with self.assertRaisesRegex(ValueError, "browser chrome color"):
            validate_theme_system(css.replace("#100c0d", "#000000"), app, template)
        with self.assertRaisesRegex(ValueError, "shared visual theme tokens"):
            validate_theme_system(css.replace("background: var(--gradient-heading)", "background: red"), app, template)

    def test_command_search_is_local_accessible_and_deep_links_to_topics(self):
        source = (ROOT / "web-source/src/components/CommandSearch.tsx").read_text(encoding="utf-8")
        for required in (
            "<dialog", "aria-labelledby=", "aria-describedby=", "dialog.showModal()",
            "Ctrl K", "Search stays on this page; nothing is sent anywhere.",
            "atavision:open-lab", "atavision:search-chapter", "ArrowDown", "ArrowUp",
        ):
            self.assertIn(required, source)
        for forbidden in ("fetch(", "XMLHttpRequest", "WebSocket("):
            self.assertNotIn(forbidden, source)

    def test_projectile_model_updates_range_height_and_flight_time(self):
        source = (ROOT / "web-source/src/components/Lab.tsx").read_text(encoding="utf-8")
        for required in (
            "const flightTime = 2 * speed * Math.sin(radians) / gravity;",
            "const range = speed ** 2 * Math.sin(2 * radians) / gravity;",
            "const peak = (speed * Math.sin(radians)) ** 2 / (2 * gravity);",
            'id: "projectile"', "air resistance is ignored", "v₀² sin(2θ) / g",
        ):
            self.assertIn(required, source)

    def test_pendulum_uses_small_angle_period_and_localized_gravity_choices(self):
        lab = (ROOT / "web-source/src/components/Lab.tsx").read_text(encoding="utf-8")
        search = (ROOT / "web-source/src/components/CommandSearch.tsx").read_text(encoding="utf-8")
        for required in (
            'id: "pendulum"', 'value: 1.62', 'value: 9.81', 'value: 24.79',
            'const period = 2 * Math.PI * Math.sqrt(length / gravity);',
            'id: "pendulum", label: tr("آونگ", "Pendulum")',
            "The bob mass does not change the period.",
        ):
            self.assertIn(required, lab)
        self.assertIn('labTab: "pendulum"', search)

    def test_unit_converter_uses_base_unit_factors_and_is_searchable(self):
        lab = (ROOT / "web-source/src/components/Lab.tsx").read_text(encoding="utf-8")
        search = (ROOT / "web-source/src/components/CommandSearch.tsx").read_text(encoding="utf-8")
        for required in (
            'id: "converter"', 'id: "speed"', 'factor: 1 / 3.6',
            'factor: 4.184', 'const result = value * from.factor / to.factor;',
            'aria-label={tr("جابه‌جایی یکاهای مبدأ و مقصد", "Swap source and target units")}',
        ):
            self.assertIn(required, lab)
        self.assertIn('labTab: "converter"', search)
        self.assertIn("Physics unit converter", search)

    def test_learning_dashboard_keeps_daily_goals_local_and_bilingual(self):
        source = (ROOT / "web-source/src/components/LearningDashboard.tsx").read_text(encoding="utf-8")
        for required in (
            'const storageKey = "atavision-study-log-v1"',
            "window.localStorage.setItem(storageKey, JSON.stringify(log))",
            'id: "formula"', 'id: "model"', 'id: "practice"',
            'id="progress"', "YOUR LEARNING CHECK-IN", "رد پای یادگیری تو",
            "This progress is stored on this device and is never sent to a server.",
        ):
            self.assertIn(required, source)
        app = (ROOT / "web-source/src/App.tsx").read_text(encoding="utf-8")
        search = (ROOT / "web-source/src/components/CommandSearch.tsx").read_text(encoding="utf-8")
        self.assertIn('<LearningDashboard />', app)
        self.assertIn('id: "progress"', search)
        self.assertIn('href: "#progress"', search)

    def test_formula_library_saves_locally_and_offers_copy_and_lab_links(self):
        source = (ROOT / "web-source/src/components/FormulaLibrary.tsx").read_text(encoding="utf-8")
        for required in (
            'window.localStorage.setItem(savedKey', 'aria-pressed={isSaved}',
            'label={tr("کپی فرمول", "Copy formula")}', 'atavision:open-lab',
            'id="formulas"', 'role="group"',
        ):
            self.assertIn(required, source)
        self.assertNotIn("fetch(", source)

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
        markers = "Physics for grades 10–12 Interactive models Coulomb's law TEXTBOOK CODES Offline access Download official ZIP Open HTML package 88.0.0.3 in Google Drive Open APK in Google Drive Open PWA package in Google Drive Open EXE in Google Drive not a fully verified release not an IPA was not run/tested on Windows Skip to main content Search chapters No matching topics Verify a downloaded ZIP on this device the file is never uploaded or sent Ohm's law Current Power Quick physics quiz Four quick questions Your score: inverse-square law Find your chapter Explore the models Take it offline A SIMPLE WAY TO START Where would you like to go? Search stays on this page; nothing is sent anywhere. Use arrow keys to move through results QUICK FIND YOUR PHYSICS REFERENCE Copy expression formulas shown Saved formulas stay on this device only. Projectile motion Launch speed air resistance is ignored YOUR LEARNING CHECK-IN Today's plan This progress is stored on this device and is never sent to a server. Unit converter Choose a quantity Converted amount standard conversion factors Pendulum and gravity Small-angle ideal model with no energy loss."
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


if __name__ == "__main__":
    unittest.main()
