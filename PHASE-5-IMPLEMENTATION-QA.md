# AtaVision Phase 5 — Implementation & Release QA

**Branch:** `arena/a4d168f8-atavision-site-hh`  
**Requested action:** Publish the latest website build. Root Pages files have been regenerated locally; production deployment occurs when the validated PR is merged.  
**Delivery boundary:** No DNS/hosting configuration was changed and no independent upload was made. The official offline ZIP remains unchanged.

## Implemented in the existing app

### Persian identity and reusable assets

- Expanded the original inline SVG library to **46 named components**, including **14 scientific/learning pictograms**, **10 repeating border treatments**, and **10 architectural or historic-vocabulary studies** (including contemporary lion/bull capital studies and a free-form Tomb of Cyrus outline).
- Added **8 CSS-only geometric ground systems** across existing features, study path, lab, formulas, chapters, progress, downloads, and books. They use the existing Olive Cream/stone/bronze tokens and do not fetch images.
- Added restrained geometric chapter markers and continued using the existing AtaVision emblem, navigation, hero colonnade, and architectural footer. The light/dark Olive Cream tokens were not replaced.
- Added a local architectural line-art status to the existing deferred laboratory placeholder; no full-page startup delay was introduced.

### Actual learning experience

- Preserved existing laboratory models and added **Geometric symmetry** (rotation/reflection of an idealized eight-part pattern, with rotational order and alignment offset) and **Light reflection** (adjustable incident angle, ray diagram, and `θᵢ = θᵣ`, measured from the normal). The symmetry view is labelled a mathematical demonstration, not a physical experiment; the optics copy says it does not model material response or intensity.
- Added a compact lab emblem/title strip, a column-frieze separator, and recognizable original pictograms in lab tab controls.
- Added a restrained “Knowledge explorer” quiz-completion badge and geometric chapter-card markers; no persistent gamification or extra storage was added.

### Optional, source-linked historical learning

- Added **میراث علمی و مهندسی ایران** within the existing optional heritage area, with a schematic qanat cutaway and conceptual Maragha observatory diagram.
- The qanat summary links UNESCO’s description of gravity-fed underground channels and communal management traditions: [UNESCO World Heritage Centre](https://whc.unesco.org/en/list/1506/).
- The Maragha content identifies its Ilkhanid context and links the Max Planck Institute for the History of Science study: [MPIWG](https://www.mpiwg-berlin.mpg.de/research/projects/maragha-observatory-complex-ilkhanid-iran). It is explicitly distinguished from Achaemenid history.
- Added separately labelled lion/bull capital-vocabulary studies tied to the existing Encyclopaedia Iranica reference; they are contemporary schematics, not object reproductions. The Pasargadae illustration is labelled free-form/not-to-scale, and the blank Cyrus Cylinder silhouette is distinguished from the Babylonian object and inscription.
- Updated `web-source/ACHAEMENID-DESIGN-NOTES.md` with historical source boundaries, counts, placements, interactions, and motion notes.

## Build and offline/release behavior

No dependency was added. New diagrams and ornaments are inline SVG/CSS. Vite still builds the source app as a single-file HTML document. A source-output check found **802,599 bytes**, **3 inline scripts**, and **0 external runtime resource references**; external history references are ordinary links, not resources needed to render or use the app.

`python3 scripts/finalize_site.py` regenerated the Persian `index.html`, English `en/index.html`, and `site-release.json` from that source build, applying the existing CSP and metadata process. Those reviewed files are included in this publication patch. The offline ZIP `AtaVision-88.0.0.13-Offline-Release.zip` was deliberately not rebuilt: the repository’s release policy and validator pin its approved member list and SHA-256. It remains downloadable and validated, but it does **not** contain the newly added Phase 5 UI; the new source-built HTML is separately available as the single-file site output.

## Checks run

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` (`web-source`) | Passed with no diagnostics. |
| `npm run build` (`web-source`) | Passed; 2,697 modules transformed; source output 802.60 kB / 293.79 kB gzip. |
| `python3 scripts/finalize_site.py` | Passed; produced Persian 808,588-byte and English 807,289-byte Pages documents, each with CSP hashes. |
| `python3 -B -m unittest discover -s scripts -p 'test_*.py'` | Passed: 59 tests. |
| `python3 scripts/validate_site.py` | Passed; offline ZIP CRC/allow-list/manifest/88 previews, source hash, CSP, links, metadata, and output budget verified. |
| `python3 scripts/check_inline_js.py` | Passed; 26 inline scripts parsed and passed authored-source sink/network checks. |
| `npm audit --audit-level=low` (`web-source`) | Passed; 0 vulnerabilities. |
| `git diff --check` | Passed. |
| Standalone-output resource scan | Passed for built HTML: 3 inline scripts and no non-data runtime `src` or stylesheet/preload refs. Not a device-level offline session. |
| Local Vite preview smoke request | `curl -fsS http://127.0.0.1:5185/` returned the AtaVision page title. The local preview is not production. |
| Selected palette-token contrast calculations | Light main 12.53:1, light muted 5.19:1, dark main 16.53:1, dark muted 9.02:1, dark bright olive 6.96:1, light olive 5.60:1. Static token calculations only, not a rendered audit of every component/state. |

An earlier `scripts/validate_site.py --help` attempt ran its source-fingerprint guard before finalization and reported a stale manifest. After running the documented finalizer, the full validator passed as shown above.

## Incomplete or not verified

- This is an integrated Phase 5 increment, not a claim that every item in the very broad brief is complete.
- Existing hero, navigation, footer, simulations, charts, formulas, chapter data, and download paths were preserved; the homepage was not replaced by a new monumental composition. No full-page splash was added; only the deferred lab placeholder has an architectural loading treatment.
- The new demos cover rotational symmetry/reflection and plane-mirror ray geometry. A separate architectural-proportion lesson, new periodicity/tessellation lesson, or custom mechanics/field-line redesign for every simulation was not added. Existing experiments were not all manually exercised.
- The optional history section is not a comprehensive survey of Iranian mathematics, instruments, astronomy, and engineering across every period.
- The ten-animation suite is incomplete. Existing one-shot heritage reveals remain; this pass adds a loading-frieze motion and quiz emblem formation. Full parallax, multi-element column assembly, lotus path bloom, pattern-to-wave morph, and stone-to-glass transition were not added. Timings and reduced-motion behavior are documented in the design notes.
- A compact quiz badge was added; full achievement progression, bespoke chapter-opening screens, and complete alternate logo exports (light/dark/monochrome/favicons) remain incomplete.
- No browser-driven visual review, keyboard-only test, screen-reader test, mobile/tablet/desktop device pass, manual calculation verification, end-to-end simulation interaction run, rendered contrast audit, or performance profiling was performed. The local HTTP smoke check only confirms the page was served.
- The official offline ZIP was validated but not rebuilt or tested on a physical/offline device. It does not include the Phase 5 UI as explained above.

## Files in the publication patch

- `index.html`, `en/index.html`, `site-release.json` — regenerated Pages outputs.
- `web-source/src/components/HeritageAssets.tsx` — expanded inline asset/icon library.
- `web-source/src/components/HeritageExperience.tsx` — optional sourced heritage content.
- `web-source/src/components/Lab.tsx` — two math/optics demonstrations and lab identity.
- `web-source/src/components/Chapters.tsx`, `Features.tsx`, `ui.tsx` — restrained motif, badge, and loading-state integration.
- `web-source/src/index.css` — geometric grounds, glass frames, responsive and reduced-motion styling.
- `web-source/ACHAEMENID-DESIGN-NOTES.md` — Phase 5 design/source/motion record.
- `PHASE-4-IMPLEMENTATION-QA.md`, `PHASE-5-IMPLEMENTATION-QA.md` — implementation and QA records.

Production publication will occur through the existing GitHub Pages source (`main`, repository root) after the updated PR passes checks and is merged. No DNS or hosting configuration has been changed.
