# AtaVision multi-page platform architecture

## Build targets

The source remains a React + TypeScript + Vite application. The HTML shell shows a theme-aware typewriter loader before React mounts, then replaces it with the app. `npm run build:platform` creates the deployable static multi-page site in `platform-dist/`. `scripts/generate-platform-routes.mjs` emits one HTML document per route and locale, with shared local JS/CSS, route-specific title/description/canonical/Open Graph tags, language direction, a 404 document, `robots.txt`, a localized sitemap, and the existing offline ZIP and social-card assets. Static folder `index.html` files make direct requests and refreshes work on GitHub Pages without a rewrite rule. The Pages workflow validates both the compatibility release and the route build, packages `platform-dist`, and deploys on pushes to `main`; manual deployment is an explicit workflow input.

`npm run build` is retained as the prior single-file compatibility build. The official `AtaVision-88.0.0.13-Offline-Release.zip` remains an independent, unchanged release. It still opens its existing offline single-page learning experience; the new online routes are not inside that archive. Opening the platform build as `file://` is not supported: its shared assets use same-origin static paths. Download and open the official ZIP for the supported offline experience.

All pages share the same React application, theme persistence, language-by-route behavior, header/footer, local assets, and Olive Cream / Liquid Glass / Iranian-heritage styles. Language counterparts use `/en/…` paths. Site navigation uses normal anchors, so the browser address bar, back/forward, and refresh reflect actual independent documents.

## Routes

| Route | Purpose and implemented behavior |
|---|---|
| `/` | Curated overview, grade entry points, actual lab shortcuts, local study dashboard, and quick-quiz access; not a full copy of the resource pages. |
| `/physics/` | Grade chooser. |
| `/physics/grade-10/` | Grade 10 chapter map for both tracks, topic headings, related supported models, and selected formula references. |
| `/physics/grade-11/` | Grade 11 chapter map for both tracks, topic headings, related supported models, and selected formula references. |
| `/physics/grade-12/` | Grade 12 chapter map for both tracks, topic headings, related supported models, and selected formula references. |
| `/laboratory/` | Existing interactive simulation components, with model tabs, controls, calculations, visualization, results, and quiz preserved. Model shortcuts can select a tab via query string. Geometry symmetry is identified as a math demonstration, not a physics experiment. |
| `/exams/` | Existing four-question, general physics quiz with local score and answer explanations. The current web app does not offer grade/chapter test selection, a question bank, or persistent results; the page says so. |
| `/formulas/` | Existing ten expressions, searchable/filterable/bookmarkable, now typeset locally with KaTeX + MathML and accompanied by symbol definitions, SI units, and brief scope notes. |
| `/resources/` | Existing official offline ZIP, textbook codes, textbook-portal link, and the existing platform resource cards with their release limitations disclosed. |
| `/about/` | Factual project/technology/mission summary and the existing sourced heritage experience; no invented partners, awards, or statistics. |
| `/contact/` | Publishes the user-provided public email link; messages open in the visitor's mail app, and the site does not provide a form or store messages. |

Every page is also generated at its `/en/…` counterpart. Unknown paths render the app's not-found view through the static `404.html` document, show the theme-colored animated television error card, and are marked `noindex`. The same illustration appears in the React error boundary as a 500-style app error; it does not mask browser-level or network failures that occur before the app can render.

## Content and feature boundaries

The grade maps mirror the chapter names and topic lists already bundled in the official 88.0.0.13 offline edition. They are labeled as that edition's map, not a guarantee about a later textbook printing; the page directs students to the official textbook portal to verify the current edition. The online grade pages are curriculum maps, not newly fabricated lesson pages. The official offline package remains the existing place for its chapter-level offline content and quizzes.

The laboratory page reuses the existing web simulation engine rather than substituting static art. The online quiz is only the existing general quiz. Grade-specific assessment, online account sync, and per-grade progress are not claimed. The contact page links to the public email address supplied by the project owner; it intentionally has no form or message-storage backend.

## Offline and network behavior

The React app, fonts, KaTeX, and math rendering assets are bundled locally in the platform build; the models calculate in-browser. Optional links to the textbook portal and existing hosted download pages require connectivity. The current official ZIP is unchanged and remains the supported standalone offline package. No service worker, new offline route cache, or server-side service was added.

## QA boundary

Automated checks verify route output files, unique localized metadata, sitemap/canonical consistency, curriculum records, bundle references, type correctness, and existing security regressions. They do not substitute for a browser/device test. GitHub Pages must use its GitHub Actions source for the workflow deployment target; the existing `atavision.ir` custom domain and `CNAME` are retained, and no DNS change is part of publication. The old single-page web release remains built and validated as a compatibility artifact, but the public site artifact is the multi-page `platform-dist` output. The official ZIP remains unchanged and is copied into that output for downloads.
