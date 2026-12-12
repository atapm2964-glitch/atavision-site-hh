# AtaVision — Persian heritage visual expansion

**Branch:** `arena/a4d168f8-atavision-site-hh`  
**Delivery:** review-only workspace changes. No production deployment, production upload, DNS, or hosting changes.

## What changed

- Added an optional bilingual **Visual Heritage** section after the learning/download content, keeping physics central. It is reachable from the header, hero quick links, and site command search.
- Added original inline SVG studies: a Persepolis-inspired abstract colonnade/facade with volute and floral-capital cues; a free-form Pasargadae landscape and stepped/gabled outline; and a separately labelled contemporary Iranian geometric study. Added a restrained non-cartographic landscape band and a low-opacity architectural footer silhouette.
- Kept Achaemenid references distinct from broader Iranian visual dialogue. Historical notes link to Encyclopaedia Iranica; the Pasargadae text retains the caveat that architectural origins are debated. Artwork is labelled as abstract, not a specific archaeological reconstruction.
- Applied the compact rosette to the heritage navigation state and section introduction. Existing favicon, touch icon, and language-specific social artwork remain in the Olive Cream identity.
- Added named heritage palette roles for muted stone/bronze/gold and aligned dark surfaces/browser chrome to `#090D09`; metallic accents remain secondary.
- Added one-shot, scroll-triggered linework and geometry reveals. Reduced-motion users receive static artwork. No runtime dependency was added.

## Motion behavior

- **Persepolis / Pasargadae linework:** once as the heritage section enters view (`useInView`, 72px margin); 1.25s duration, 100ms delay, shared easing; clipped/soft and 8px low to fully revealed at rest.
- **Geometry study:** same one-shot trigger; 1.05s duration, 180ms delay; 92% scale and slight rotation to full size/alignment.
- **Section emblem:** existing 1.15s rosette draw with a small per-petal stagger; starts only as the section enters view.
- No scroll lock, continuous heritage loop, garden-water animation, or blocking loading screen was added. A loader would delay the existing single-file app. No calligraphy or invented inscription/quotation was added; functional text stays in the readable interface font.

## Verification performed

- `npm run build` — passed (Vite production build; 2,696 modules transformed; 757.17 kB HTML output, 283.71 kB gzip before finalization).
- `npx tsc --noEmit` — passed.
- `python -m unittest discover -s scripts -p 'test_*.py'` — 59 tests passed, including the expanded heritage/palette assertions.
- `python scripts/finalize_site.py` — generated the local Persian and English review artifacts and release hashes.
- `python scripts/validate_site.py` — passed, including offline ZIP CRC/manifest/previews/self-contained checks, source/output hashes, CSP, links, accessibility metadata, and transfer budgets (763,163 bytes; 284,262 gzip bytes, both within configured limits).
- `python scripts/check_inline_js.py` — passed; 26 shipped inline scripts parsed and no prohibited dynamic-code, authored-HTML, or network APIs were found.
- `git diff --check` — passed.

## Remaining review points

- No browser automation or hands-on browser/device session was performed. Desktop/tablet/mobile layout, both themes, Persian RTL and English LTR rendering, keyboard-only interaction, source-link navigation, and reduced-motion behavior still need runtime review.
- No screen-reader or device-performance audit was performed; these checks do not certify full WCAG 2.2 AA conformance.
- Social cards and the touch icon remain raster PNGs without editable vector masters or a regeneration workflow.
- The verified 88.0.0.13 offline ZIP was not modified or replaced.

Design provenance and historical caveats are recorded in `web-source/ACHAEMENID-DESIGN-NOTES.md`. This work is in the local review workspace only; it has not been pushed or deployed.
