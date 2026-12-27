"""Structural regression checks for the generated static multi-page site."""
import html
import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "web-source"
OUTPUT = ROOT / "platform-dist"


def localized_path(route, language):
    path = route["path"]
    return ("/en" + path if path != "/" else "/en/") if language == "en" else path


class MultiPageArchitectureTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.routes = json.loads((SOURCE / "src/site-routes.json").read_text(encoding="utf-8"))

    def test_required_independent_routes_have_unique_localized_metadata(self):
        expected = {"home", "physics", "grade-10", "grade-11", "grade-12", "laboratory", "exams", "formulas", "resources", "pages", "about", "contact"}
        self.assertEqual({route["key"] for route in self.routes}, expected)
        for language in ("fa", "en"):
            titles = [route["title"][language] for route in self.routes]
            descriptions = [route["description"][language] for route in self.routes]
            self.assertEqual(len(titles), len(set(titles)))
            self.assertEqual(len(descriptions), len(set(descriptions)))
            self.assertTrue(all(title.strip() and description.strip() for title, description in zip(titles, descriptions)))

    def test_generated_route_documents_are_directly_addressable_and_distinct(self):
        if not OUTPUT.exists():
            self.skipTest("Run npm run build:platform before route-output checks")
        for route in self.routes:
            for language in ("fa", "en"):
                web_path = localized_path(route, language)
                relative = web_path.lstrip("/")
                html_path = OUTPUT / relative / "index.html" if relative else OUTPUT / "index.html"
                document = html_path.read_text(encoding="utf-8")
                self.assertIn(f'<title>{html.escape(route["title"][language])}</title>', document)
                self.assertIn(f'<link rel="canonical" href="https://atavision.ir{web_path}" />', document)
                expected_fa = f'https://atavision.ir{localized_path(route, "fa")}'
                expected_en = f'https://atavision.ir{localized_path(route, "en")}'
                self.assertIn(f'<link rel="alternate" hreflang="fa-IR" href="{expected_fa}" />', document)
                self.assertIn(f'<link rel="alternate" hreflang="en" href="{expected_en}" />', document)
                self.assertIn(f'<link rel="alternate" hreflang="x-default" href="{expected_fa}" />', document)
                self.assertIn("name=\"description\"", document)
                self.assertIn(f'<html lang="{language}" dir="{"ltr" if language == "en" else "rtl"}"', document)
                self.assertRegex(document, r'<script[^>]+src="/assets/[^\"]+\.js"')
                self.assertIn("application/ld+json", document)
        self.assertTrue((OUTPUT / "physics/grade-10/index.html").is_file())
        self.assertTrue((OUTPUT / "laboratory/index.html").is_file())
        self.assertTrue((OUTPUT / "en/physics/grade-12/index.html").is_file())

    def test_platform_routes_defer_heavy_sections_and_load_components_as_chunks(self):
        pages = (SOURCE / "src/pages/Pages.tsx").read_text(encoding="utf-8")
        ui = (SOURCE / "src/components/ui.tsx").read_text(encoding="utf-8")
        self.assertIn('import.meta.glob<PlatformComponentModule>("../components/{Hero,PhysicsStudioCard,Features,StudyPath,LearningDashboard,Lab,FormulaLibrary,Download,Books}.tsx")', pages)
        for component in ("Hero", "Features", "LearningDashboard", "Lab", "FormulaLibrary"):
            self.assertIn(f'lazy(() => loadPlatformComponent("{component}"))', pages)
        self.assertNotIn('loadPlatformComponent("HeritageExperience")', pages)
        self.assertIn('const QuickQuiz = lazy(() => loadPlatformComponent("Lab")', pages)
        self.assertNotRegex(pages, r"\bimport\s*\(")
        self.assertIn('<DeferredMount minHeight="22rem"', pages)
        self.assertIn('activationEvent="atavision:open-lab"', pages)
        self.assertIn("placeholder?: ReactNode", ui)
        self.assertIn("placeholder ?? <div className=\"deferred-lab-placeholder\"", ui)
        self.assertIn("route-chunk-fallback-section", (SOURCE / "src/multipage.css").read_text(encoding="utf-8"))

    def test_long_multi_page_lists_skip_offscreen_paint_without_hiding_route_content(self):
        styles = (SOURCE / "src/multipage.css").read_text(encoding="utf-8")
        pages = (SOURCE / "src/pages/Pages.tsx").read_text(encoding="utf-8")
        self.assertIn("@supports (content-visibility: auto)", styles)
        for selector in (".multipage-chapter-card", ".multipage-formula-link", ".multipage-directory-card", ".multipage-lab-topic"):
            self.assertIn(selector, styles)
        self.assertIn("contain-intrinsic-size: auto", styles)
        self.assertIn('id={chapter.id} className="multipage-chapter-card"', pages)
        self.assertIn('id={`directory-${group.id}`}', pages)

    def test_multi_page_navigation_prefetch_is_bounded_and_respects_data_saver(self):
        prefetch = (SOURCE / "src/utils/route-prefetch.ts").read_text(encoding="utf-8")
        app = (SOURCE / "src/App.tsx").read_text(encoding="utf-8")
        self.assertIn('hint.rel = "prefetch"', prefetch)
        self.assertIn("destination.origin !== window.location.origin", prefetch)
        self.assertIn("prefetchedDocuments.size >= prefetchLimit", prefetch)
        self.assertIn("const maxPrefetchesPerPage = 3", prefetch)
        self.assertIn('connection?.effectiveType === "3g" ? 1 : maxPrefetchesPerPage', prefetch)
        self.assertIn("connection?.saveData", prefetch)
        self.assertIn('connection?.effectiveType === "slow-2g"', prefetch)
        self.assertIn('root.addEventListener("pointerover", prefetchFromIntent', prefetch)
        self.assertIn('root.addEventListener("focusin", prefetchFromIntent)', prefetch)
        self.assertIn("installRoutePrefetch()", app)

    def test_multi_page_back_to_top_uses_the_shared_main_anchor(self):
        footer = (SOURCE / "src/components/Footer.tsx").read_text(encoding="utf-8")
        app = (SOURCE / "src/App.tsx").read_text(encoding="utf-8")
        self.assertIn('href="#main"', footer)
        self.assertIn('<main id="main" tabIndex={-1}>', app)

    def test_homepage_contains_restored_download_section(self):
        pages = (SOURCE / "src/pages/Pages.tsx").read_text(encoding="utf-8")
        home = pages.split("function HomePage() {", 1)[1].split("const formulaLabels", 1)[0]
        download = (SOURCE / "src/components/Download.tsx").read_text(encoding="utf-8")
        self.assertIn("<DownloadSection />", home)
        self.assertIn('<section id="download"', download)
        self.assertNotIn("ArchiveVerifier", download)
        data = (SOURCE / "src/data.ts").read_text(encoding="utf-8")
        self.assertIn("https://drive.google.com/uc?export=download&id=1D7xih0hUa_lrd0r37VoaMfITTEEsk_sh", data)
        self.assertIn("https://myket.ir/app/ir.atavision.physics", data)
        self.assertIn("https://cafebazaar.ir/app/?id=ir.atavision.physics&ref=share", data)
        self.assertIn('WINDOWS_APP_VERSION = "8.8"', data)
        self.assertIn("Download Windows ${WINDOWS_APP_VERSION} (EXE)", data)
        self.assertNotIn("11LPKMmANItbjWJON-MR_qNpGOcDcvHso", data)
        self.assertIn("available to anyone with the link", download)
        self.assertIn("is labelled Candidate", download)
        self.assertIn('label: "دریافت از بازار"', data)
        self.assertIn('label: "Get it from Bazaar"', data)
        self.assertIn("Myket or Bazaar", download)
        self.assertNotIn("need permission from the file owner", download)
        self.assertNotIn("AtaVision-88.0.0.13-Offline-Release.zip", download)
        self.assertNotIn("iPhone", download)
        self.assertNotIn("iOS", download)

    def test_download_section_is_reachable_from_hero_and_desktop_mobile_navigation(self):
        hero = (SOURCE / "src/components/Hero.tsx").read_text(encoding="utf-8")
        header = (SOURCE / "src/components/Header.tsx").read_text(encoding="utf-8")
        styles = (SOURCE / "src/multipage.css").read_text(encoding="utf-8")
        self.assertIn('<a href="#download" className="philosophy-primary-action">', hero)
        self.assertIn('tr("مشاهدهٔ گزینه‌های دریافت", "See download options")', hero)
        self.assertNotIn("VERSION", hero)
        legacy_hero = (SOURCE / "src/components/LegacyHero.tsx").read_text(encoding="utf-8")
        self.assertIn("WINDOWS_APP_VERSION", legacy_hero)
        self.assertIn("v{WINDOWS_APP_VERSION}", legacy_hero)
        self.assertNotIn("View downloads for ", legacy_hero)
        self.assertIn('["#download", tr("دریافت برنامه", "Get the apps")]', hero)
        self.assertIn('const downloadHref = `${pathFor("home")}#download`;', header)
        self.assertIn('href={downloadHref} className="site-nav-link"', header)
        self.assertIn('href={downloadHref} onClick={() => setOpen(false)} className="mobile-nav-link"', header)
        self.assertIn("#download { scroll-margin-top: 6rem; }", styles)
        footer = (SOURCE / "src/components/Footer.tsx").read_text(encoding="utf-8")
        self.assertIn("AtaVision · Web v${VERSION}", footer)
        self.assertIn("نسخهٔ وب ${VERSION}", footer)

    def test_local_bundles_and_seo_files_exist(self):
        self.assertTrue((ROOT / "platform-dist/CNAME").is_file())
        self.assertEqual((ROOT / "platform-dist/CNAME").read_text(encoding="utf-8").strip(), "atavision.ir")
        self.assertTrue((ROOT / "platform-dist/.nojekyll").is_file())
        for file in (
            "AtaVision-88.0.0.13-Offline-Release.zip",
            "apple-touch-icon.png",
            "og-image.png",
            "og-image-en.png",
        ):
            self.assertEqual((OUTPUT / file).read_bytes(), (ROOT / file).read_bytes(), file)

        if not OUTPUT.exists():
            self.skipTest("Run npm run build:platform before route-output checks")
        html = (OUTPUT / "index.html").read_text(encoding="utf-8")
        for url in re.findall(r'(?:src|href)="(/assets/[^\"]+)"', html):
            self.assertTrue((OUTPUT / url.lstrip("/")).is_file(), url)
        sitemap = (OUTPUT / "sitemap.xml").read_text(encoding="utf-8")
        self.assertEqual(sitemap.count("<loc>"), len(self.routes) * 2)
        self.assertIn("hreflang=\"fa-IR\"", sitemap)
        self.assertIn("hreflang=\"en\"", sitemap)
        self.assertIn("Sitemap: https://atavision.ir/sitemap.xml", (OUTPUT / "robots.txt").read_text())
        not_found = (OUTPUT / "404.html").read_text(encoding="utf-8")
        self.assertIn('<title>صفحه پیدا نشد | عطاویژن</title>', not_found)
        self.assertIn('name="robots" content="noindex,follow"', not_found)
        self.assertNotRegex(not_found, r'<link[^>]+rel="(?:canonical|alternate)"')

    def test_route_pages_have_accessible_breadcrumbs_and_grade_parent_context(self):
        pages = (SOURCE / "src/pages/Pages.tsx").read_text(encoding="utf-8")
        styles = (SOURCE / "src/multipage.css").read_text(encoding="utf-8")
        self.assertIn("const pageLabels: Record<PageKey", pages)
        self.assertIn('aria-label={tr("مسیر صفحه", "Breadcrumb")}', pages)
        self.assertIn('aria-current="page"', pages)
        self.assertIn('pageKey.startsWith("grade-") ? "physics" : null', pages)
        self.assertIn("{pageKey && <PageBreadcrumbs pageKey={pageKey} />}", pages)
        self.assertIn(".multipage-breadcrumbs", styles)
        self.assertIn("@media (prefers-reduced-transparency: reduce)", styles)

    def test_grade_route_filters_are_shareable_and_grade_pages_are_linked(self):
        pages = (SOURCE / "src/pages/Pages.tsx").read_text(encoding="utf-8")
        styles = (SOURCE / "src/multipage.css").read_text(encoding="utf-8")
        self.assertIn("function GradeRouteNavigation", pages)
        self.assertIn('className="grade-route-nav"', pages)
        self.assertIn('aria-label={tr("رفتن به صفحهٔ پایهٔ دیگر", "Move between grade pages")}', pages)
        self.assertIn('new URLSearchParams(window.location.search).get("track")', pages)
        self.assertIn('url.searchParams.set("track", nextTrack)', pages)
        self.assertIn('url.searchParams.delete("track")', pages)
        self.assertIn('window.history.pushState(null, "", `${url.pathname}${url.search}${url.hash}`)', pages)
        self.assertIn('window.addEventListener("popstate", restoreTrackFromUrl)', pages)
        self.assertIn(".grade-route-nav", styles)
        self.assertIn(".grade-route-nav a:hover", styles)
        self.assertIn(".grade-route-nav a:hover { transform: none; }", styles)
        self.assertIn('`${pathFor(current ?? "home", !english)}${window.location.search}${window.location.hash}`', (SOURCE / "src/components/Header.tsx").read_text(encoding="utf-8"))

    def test_every_content_route_has_a_curated_related_pages_network(self):
        pages = (SOURCE / "src/pages/Pages.tsx").read_text(encoding="utf-8")
        styles = (SOURCE / "src/multipage.css").read_text(encoding="utf-8")
        self.assertIn('const relatedPageKeys: Record<Exclude<PageKey, "home">, PageKey[]>', pages)
        self.assertIn("function RelatedPages", pages)
        self.assertIn("routes.find((route) => route.key === key)", pages)
        self.assertIn('route.description[language]', pages)
        self.assertIn("{pageKey && <RelatedPages pageKey={pageKey} />}", pages)
        for key in ("physics", "grade-10", "grade-11", "grade-12", "laboratory", "exams", "formulas", "resources", "pages", "about", "contact"):
            property_name = f'"{key}"' if key.startswith("grade-") else key
            self.assertIn(f"  {property_name}: [", pages)
        self.assertIn(".multipage-related-grid", styles)
        self.assertIn(".multipage-related-card", styles)

    def test_page_directory_is_registered_and_reachable_from_navigation_and_search(self):
        pages = (SOURCE / "src/pages/Pages.tsx").read_text(encoding="utf-8")
        header = (SOURCE / "src/components/Header.tsx").read_text(encoding="utf-8")
        footer = (SOURCE / "src/components/Footer.tsx").read_text(encoding="utf-8")
        search = (SOURCE / "src/components/CommandSearch.tsx").read_text(encoding="utf-8")
        self.assertIn('"key":"pages","path":"/pages/"', (SOURCE / "src/site-routes.json").read_text(encoding="utf-8"))
        self.assertIn("function PagesDirectoryPage", pages)
        self.assertIn("const pageJourneys", pages)
        journey_source = pages.split("const pageJourneys", 1)[1].split("];", 1)[0]
        journey_keys = [key for group in re.findall(r"keys:\s*\[([^\]]+)\]", journey_source) for key in re.findall(r'"([^\"]+)"', group)]
        self.assertCountEqual(journey_keys, [route["key"] for route in self.routes])
        self.assertEqual(len(journey_keys), len(set(journey_keys)), "Each registered route must appear exactly once in the directory")
        self.assertIn("function PageJourney", pages)
        self.assertIn("function PagesDirectoryPage", pages)
        self.assertIn("function contextualPathFor(key: PageKey)", pages)
        self.assertIn('track === "science" || track === "math"', pages)
        self.assertIn('href: `${pathFor("pages")}?group=${journey.id}#directory-${journey.id}`', pages)
        self.assertIn("normalizeSearch(`${route.title.fa}", pages)
        self.assertIn('window.history.replaceState(window.history.state, "", nextUrl)', pages)
        self.assertIn('window.location.hash.slice(1)', pages)
        self.assertIn('scrollIntoView({ block: "start" })', pages)
        self.assertIn('id={`directory-${group.id}`}', pages)
        self.assertIn('if (pageKey === "pages") return <PagesDirectoryPage />;', pages)
        self.assertIn(".multipage-journey", (SOURCE / "src/multipage.css").read_text(encoding="utf-8"))
        self.assertIn(".multipage-directory-filters", (SOURCE / "src/multipage.css").read_text(encoding="utf-8"))
        self.assertIn("function RecentPages", pages)
        self.assertIn("function PageShareActions", pages)
        self.assertIn("function SavedPagesPanel", pages)
        self.assertIn("readBookmarkedRouteKeys", pages)
        self.assertIn("toggleBookmarkedRoute", pages)
        self.assertIn("window.localStorage", pages)
        self.assertIn("This list is saved on this device", pages)
        self.assertIn("window.location.href", pages)
        self.assertIn("navigator.clipboard?.writeText", pages)
        self.assertIn("navigator.share", pages)
        self.assertIn("window.sessionStorage", pages)
        self.assertIn("nothing is sent to a server", pages)
        self.assertIn("clearRecentRouteHistory", pages)
        self.assertIn(".multipage-recent", (SOURCE / "src/multipage.css").read_text(encoding="utf-8"))
        self.assertIn('{ key: "pages" as const, label: tr("نقشهٔ همهٔ صفحه‌ها", "All pages") }', header)
        self.assertIn('[pathFor("pages"), tr("نقشهٔ صفحه‌ها", "All pages")]', footer)
        self.assertIn('{ id: "pages", title: tr("نقشهٔ همهٔ صفحه‌ها", "All site pages")', search)

    def test_cross_document_transitions_and_refractive_glass_are_progressive(self):
        styles = (SOURCE / "src/multipage.css").read_text(encoding="utf-8")
        self.assertIn("@view-transition { navigation: auto; }", styles)
        self.assertIn("::view-transition-new(root)", styles)
        self.assertIn("view-transition-name: site-header", styles)
        self.assertIn("view-transition-name: site-footer", styles)
        self.assertIn("@media (prefers-reduced-motion: reduce)", styles)
        self.assertIn(".multipage-card::before", styles)
        self.assertIn("pointer-events: none", styles)
        self.assertIn("isolation: isolate", styles)

    def test_primary_navigation_supports_desktop_mobile_and_language_context(self):
        header = (SOURCE / "src/components/Header.tsx").read_text(encoding="utf-8")
        self.assertIn('aria-label={tr("ناوبری اصلی", "Main navigation")}', header)
        self.assertIn('aria-label={tr("ناوبری همراه", "Mobile navigation")}', header)
        self.assertIn('aria-controls="mobile-navigation"', header)
        self.assertIn('aria-expanded={open}', header)
        self.assertIn('aria-current={current === item.key ? "page" : undefined}', header)
        self.assertIn('className="site-desktop-nav"', header)
        self.assertIn('className={cn("mobile-navigation lg:hidden", open && "is-open")}', header)
        self.assertIn('`${pathFor(current ?? "home", !english)}${window.location.search}${window.location.hash}`', header)

    def test_hero_phone_mockup_is_attributed_localized_and_touch_toggleable(self):
        mockup = (SOURCE / "src/components/PhoneMockup.tsx").read_text(encoding="utf-8")
        styles = (SOURCE / "src/components/PhoneMockup.css").read_text(encoding="utf-8")
        hero = (SOURCE / "src/components/Hero.tsx").read_text(encoding="utf-8")
        credit = "From Uiverse.io by ashif_6672 - https://uiverse.io/ashif_6672/wise-ape-51"
        license_text = "MIT License, Copyright (c) mobinkakei (Mobeen), ashif_6672 (Ashif)"
        self.assertTrue(mockup.startswith("/* " + credit))
        self.assertIn(license_text, mockup)
        self.assertTrue(styles.startswith("/* " + credit))
        self.assertIn(license_text, styles)
        self.assertIn("aria-pressed={heavySample}", mockup)
        self.assertIn("onClick={() => setHeavySample((value) => !value)}", mockup)
        self.assertIn("Density model", mockup)
        self.assertIn("WINDOWS_APP_VERSION", mockup)
        self.assertIn("density.toFixed(1)", mockup)
        self.assertIn("{mass} g / {volume} cm³", mockup)
        self.assertIn("data-heavy={heavySample}", mockup)
        self.assertNotIn("ata-phone-lockscreen", mockup)
        self.assertNotIn("ata-phone-apps", mockup)
        self.assertIn("prefers-reduced-motion: reduce", styles)
        self.assertIn("ata-phone-screen-sheen", styles)
        self.assertIn("ata-phone-sample-sink", styles)
        self.assertIn("ata-phone-orbit", styles)
        self.assertIn(".performance-lite .phone-halo", styles)
        self.assertIn("animation: none !important", styles)
        self.assertIn("<PhoneMockup />", hero)

    def test_error_illustration_covers_not_found_and_runtime_fallbacks(self):
        illustration = (SOURCE / "src/components/ErrorTelevision.tsx").read_text(encoding="utf-8")
        styles = (SOURCE / "src/components/ErrorTelevision.css").read_text(encoding="utf-8")
        pages = (SOURCE / "src/pages/Pages.tsx").read_text(encoding="utf-8")
        boundary = (SOURCE / "src/components/ErrorBoundary.tsx").read_text(encoding="utf-8")
        self.assertTrue(illustration.startswith("/* From Uiverse.io by Praashoo7 */"))
        self.assertIn('kind="not-found"', pages)
        self.assertIn('kind="application"', boundary)
        self.assertIn('"SITE ERROR"', illustration)
        self.assertIn('"NOT FOUND"', illustration)
        self.assertIn("var(--color-brand-", styles)
        self.assertIn("var(--color-accent-", styles)
        self.assertIn("prefers-reduced-motion: reduce", styles)

    def test_theme_aware_typewriter_loader_is_a_first_paint_fallback(self):
        source_css = (SOURCE / "src/index.css").read_text(encoding="utf-8")
        credit = "From Uiverse.io by chase2k25"
        for template in (SOURCE / "index.html", SOURCE / "legacy.html"):
            document = template.read_text(encoding="utf-8")
            self.assertIn(credit, document)
            self.assertIn('id="root"', document)
            self.assertIn('class="typewriter-alt"', document)
            self.assertIn('role="status"', document)
        self.assertIn(credit, source_css)
        self.assertIn("var(--bg)", source_css)
        self.assertIn("var(--color-brand-500)", source_css)
        self.assertIn("prefers-reduced-motion: reduce", source_css)
        for entry in (SOURCE / "src/main.tsx", SOURCE / "src/legacy-main.tsx"):
            bootstrap = entry.read_text(encoding="utf-8")
            self.assertIn("appRoot.render(", bootstrap)
            self.assertNotIn("window.setTimeout", bootstrap, "The first-paint loader must not add an artificial delay")
            self.assertNotIn("}, 1000);", bootstrap)
        for path in (OUTPUT / "index.html", OUTPUT / "en/index.html", OUTPUT / "404.html"):
            document = path.read_text(encoding="utf-8")
            self.assertIn('class="typewriter-loader"', document)
            self.assertIn('class="typewriter-alt"', document)

    def test_all_site_headers_offer_persistent_site_wide_text_scaling(self):
        header = (SOURCE / "src/components/Header.tsx").read_text(encoding="utf-8")
        legacy_header = (SOURCE / "src/components/LegacyHeader.tsx").read_text(encoding="utf-8")
        html_template = (SOURCE / "index.html").read_text(encoding="utf-8")
        self.assertIn("READING_SIZE_STORAGE_KEY", header)
        self.assertIn('aria-controls="reading-size-options"', header)
        self.assertIn("aria-pressed={readingSize === value}", header)
        self.assertIn('window.addEventListener("storage", onStorage)', header)
        self.assertIn("reading-size-options", legacy_header)
        self.assertIn('document.documentElement.dataset.readingSize = readingSize', html_template)
        self.assertIn('html[data-reading-size="large"]', (SOURCE / "src/index.css").read_text(encoding="utf-8"))

    def test_shared_liquid_glass_depth_respects_touch_and_motion_preferences(self):
        source_css = (SOURCE / "src/index.css").read_text(encoding="utf-8")
        multipage_css = (SOURCE / "src/multipage.css").read_text(encoding="utf-8")
        self.assertIn("From Uiverse.io by adamgiebl", source_css)
        self.assertIn("--glass-blur: 12px", source_css)
        self.assertIn("--glass-blur: 8px", source_css)
        self.assertIn("transform-style: preserve-3d", source_css)
        self.assertIn("perspective(1250px) rotateX(1.1deg) rotateY(-1.25deg)", source_css)
        self.assertIn("@media (hover: hover) and (pointer: fine)", source_css)
        self.assertIn("@media (prefers-reduced-motion: reduce)", source_css)
        self.assertIn(".performance-lite", source_css)
        self.assertIn("perspective(1250px) rotateX(1.1deg) rotateY(-1.25deg)", multipage_css)

    def test_curriculum_map_uses_existing_edition_outline_and_supported_lab_ids(self):
        source = (SOURCE / "src/curriculum.ts").read_text(encoding="utf-8")
        self.assertIn("official 88.0.0.13 offline edition", source)
        self.assertIn('id:"e10c1"', source)
        self.assertIn('id:"g10c5"', source)
        self.assertIn('id:"e11c3"', source)
        self.assertIn('id:"g12c6"', source)
        self.assertEqual(len(re.findall(r'\{ id:"(?:e|g)(?:10|11|12)c\d+"', source)), 26)
        valid_models = {"density", "converter", "newton", "projectile", "pendulum", "wave", "optics", "coulomb", "ohm"}
        referenced = set(re.findall(r'experiments:\[([^\]]*)\]', source))
        self.assertTrue(referenced)
        for group in referenced:
            for model in re.findall(r'"([a-z]+)"', group):
                self.assertIn(model, valid_models)

    def test_visible_feature_copy_matches_current_web_capabilities(self):
        features = (SOURCE / "src/components/Features.tsx").read_text(encoding="utf-8")
        hero = (SOURCE / "src/components/Hero.tsx").read_text(encoding="utf-8")
        search = (SOURCE / "src/components/CommandSearch.tsx").read_text(encoding="utf-8")
        self.assertIn("chapter-specific quizzes are not offered", features)
        self.assertIn("study check-ins stay in that browser", features)
        self.assertNotIn("JSON backup", features)
        self.assertNotIn("Practice complete", hero)
        self.assertNotIn("F = 24 N", hero)
        phone = (SOURCE / "src/components/PhoneMockup.tsx").read_text(encoding="utf-8")
        self.assertIn("mass = heavySample ? 180 : 120", phone)
        self.assertIn("const volume = 150", phone)
        self.assertIn("ρ", phone)
        self.assertIn("curriculum.map", search)
        self.assertNotIn('id: "faq"', search)

    def test_formula_and_model_copy_discloses_scientific_conditions(self):
        formulas = (SOURCE / "src/formula-notes.ts").read_text(encoding="utf-8")
        lab = (SOURCE / "src/components/Lab.tsx").read_text(encoding="utf-8")
        data = (SOURCE / "src/data.ts").read_text(encoding="utf-8")
        self.assertIn("K = ½ m v²", data)
        self.assertIn("ΣF = m · a", data)
        self.assertIn("p = F⊥ / A", data)
        self.assertIn("For two point charges in vacuum", formulas)
        self.assertIn("g = 9.81 m/s²", lab)
        self.assertIn("Positions are normalized for display", lab)
        self.assertIn("reference water density of 1 g/cm³", lab)

    def test_about_page_explains_current_capabilities_and_scope_without_visual_identity_section(self):
        pages = (SOURCE / "src/pages/Pages.tsx").read_text(encoding="utf-8")
        self.assertIn("function AboutPage()", pages)
        about = pages.split("function AboutPage() {", 1)[1].split("function ContactPage() {", 1)[0]
        for phrase in (
            "Twenty-six chapter entries",
            "Ten physics expressions",
            "four-question quiz",
            "React, TypeScript, and Vite",
            "Chapter titles and topic outlines follow the AtaVision 88.0.0.13 curriculum outline.",
        ):
            self.assertIn(phrase, about)
        self.assertNotIn("about-visual-identity", about)
        self.assertNotIn("VISUAL IDENTITY", about)
        self.assertNotIn("<HeritageExperience />", about)
        about_route = next(route for route in self.routes if route["key"] == "about")
        self.assertNotIn("visual identity", about_route["description"]["en"].lower())
        self.assertNotIn("هویت بصری", about_route["description"]["fa"])
        self.assertIn('id="heritage"', pages)
        self.assertIn('`${pathFor("home")}#heritage`', (SOURCE / "src/components/CommandSearch.tsx").read_text(encoding="utf-8"))
        for destination in ('pathFor("physics")', 'pathFor("laboratory")', 'pathFor("formulas")', 'pathFor("exams")', 'pathFor("resources")'):
            self.assertIn(destination, about)

    def test_contact_lists_public_email_and_messaging_channels_separately_from_offline_archive(self):
        pages = (SOURCE / "src/pages/Pages.tsx").read_text(encoding="utf-8")
        legacy_footer = (SOURCE / "src/components/LegacyFooter.tsx").read_text(encoding="utf-8")
        contact = pages.split("function ContactPage() {", 1)[1].split("function PhysicsOverviewPage() {", 1)[0]
        self.assertIn("CONTACT_EMAIL", contact)
        self.assertIn("mailto:${CONTACT_EMAIL}", contact)
        for platform in ("Telegram", "Rubika", "Bale", "Shad", "WhatsApp"):
            self.assertIn(platform, contact)
        self.assertIn('const CONTACT_HANDLE = "MRAtapm"', pages)
        self.assertIn('const WHATSAPP_PHONE = "989303134882"', pages)
        self.assertIn('href={`https://wa.me/${WHATSAPP_PHONE}`}', pages)
        self.assertIn("messaging profiles", contact)
        self.assertIn("messaging profiles", (SOURCE / "src/site-routes.json").read_text(encoding="utf-8"))
        self.assertIn("atapm2964@gmail.com", (SOURCE / "src/data.ts").read_text(encoding="utf-8"))
        self.assertNotIn("No public contact channel is listed", contact)
        self.assertIn("CONTACT_EMAIL", legacy_footer)
        self.assertNotIn("<form", contact)
        self.assertNotIn("tel:", contact)
        self.assertIn("KaTeX", pages)
        self.assertIn("not inside that archive", (ROOT / "MULTIPAGE-ARCHITECTURE.md").read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
