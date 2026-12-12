# AtaVision — implementation and QA note

**Scope:** the local implementation increment after PR #129. These newer changes are uncommitted and have not been pushed, published, or deployed. No DNS, hosting, Google Drive, or approved offline-package changes were made.

## Existing project baseline

- The repository already contains a single-page release app in `web-source/src/LegacyApp.tsx`, with anchor navigation, the Olive Cream theme, Liquid Glass surfaces, Persian/English content, Achaemenid-inspired artwork, interactive physics models, formula cards, a short quiz, study tracking, and an offline ZIP download.
- `web-source/src/App.tsx` and the `platform-dist` target remain an optional route-based build already present in the repository; the root Pages release continues to use the single-page `LegacyApp` build. The optional route target was not removed in this review.
- The approved `AtaVision-88.0.0.13-Offline-Release.zip` and the files under `google_drive/` were left unchanged. The offline ZIP was integrity-checked by the existing validator; it was not run on an offline device.

## Implemented in this local review

- Expanded the single-page chapter area to display the 26 chapter entries already present in `curriculum.ts`. Added grade and study-track filters, topic disclosure panels, search, result counts, and in-page links to the relevant existing lab models. The content is explicitly described as the chapter/topic map from the 88.0.0.13 package, not a complete textbook or a promise about later editions.
- Connected chapter results in the command search to the single-page chapter section and its search filter. Search now matches Persian and English chapter titles/topics in either interface language, normalizes Arabic/Persian letter variants and diacritics, and recognizes both localized and Latin digits. Laboratory search results now target the in-page lab and keep the existing deferred-mount activation event. Added About and Contact destinations to the one-page navigation.
- Added a private chapter-review tracker with three states (not started, in progress, reviewed), grade/track/progress filters, an accessible progress bar, resilient local-storage parsing, cross-tab sync, and no network transmission. Invalid/stale chapter IDs and unsupported states are discarded.
- Extended the lab's motion treatment across Coulomb force vectors, projectile flight, the Ohm circuit's schematic conventional-current markers, the ray path in optics, symmetry rotation, quiz transitions, and unit-conversion results. Newton, wave, and pendulum already had time-based controls; density remains the reference model. Time-based displays reuse the visible pause/speed controls, respect reduced-motion preferences, and run only while their stage is visible. Copy clarifies that schematic markers are not literal charge or photon trajectories.
- Added a consistent per-activity “restore defaults” control (disabled at default values) for the editable lab models and converter; quiz retains its restart action. Density's floating sample, water ripples and bubbles now use the same visibility-aware clock, so its animation can be paused or slowed without changing the physical values.
- Added an honest Contact section: the project currently lists no public email, telephone number, or verified message destination, so no nonfunctional form is presented.
- Added guarded media-query helpers and compatibility fallbacks for browsers where `matchMedia`, `ResizeObserver`, or `IntersectionObserver` are missing. The early theme-selection script now falls back to light mode if the media-query API is unavailable.
- Preserved the existing calculator/simulation implementations, formula library, local study tools, English/Persian support, heritage section, and download/archive verification behavior. No new runtime dependency was added.
- Regenerated the local Persian and English single-file artifacts and `site-release.json` from source. These are review files in the working tree only; no production action was taken.

## Checks actually run

- `npx tsc --noEmit` — passed.
- `npm run test:chapter-progress` — 6 Node.js tests passed, covering malformed storage, stale IDs/statuses, stable serialization, prototype-key rejection, and multilingual search normalization.
- `npm run build` — passed; the single-file output is 871.5 kB before finalization. Vite still reports its warning that a JavaScript chunk exceeds 500 kB.
- `npm run build:platform` — passed; generated route documents and local bundles for the optional platform target.
- `python3 -B -m unittest discover -s scripts -p 'test_*.py'` — 82 tests passed.
- `python3 -B -m unittest discover -s scripts -p 'test_multipage_routes.py'` — 7 tests passed.
- `python3 scripts/finalize_site.py` — passed; regenerated Persian/English pages and hashes.
- `python3 scripts/validate_site.py` — passed, including CSP, release metadata, archive integrity, access/link checks, and transfer budgets. Final Persian output: 877,494 bytes; English output: 876,186 bytes. Gzip output is 326,633 bytes against the 337,920-byte limit; budget validation passed.
- `python3 scripts/check_inline_js.py` — passed; 26 inline scripts parsed and the existing prohibited-sink/network checks passed.
- `npm audit --audit-level=low` — passed with 0 reported vulnerabilities; dependencies were not changed.
- `git diff --check` — passed.

## Not completed or not verified

- This is a focused implementation increment, **not a complete audit of every visible Persian/English string or every external file**. Remaining copy should receive a line-by-line editorial review before claiming the whole-site audit is complete.
- Formula/model notes and existing scientific regression checks were inspected, but every calculation, simulation, graph, and quiz answer was not independently re-derived or manually exercised in a browser.
- No browser-driven visual pass, keyboard-only session, screen-reader session, real mobile/tablet/desktop pass, or rendered WCAG 2.2 AA certification was performed. Prior browser automation could not start because required system browser libraries were absent.
- No Lighthouse or device performance profile was run. Build output size and the repository transfer-budget check are not substitutes for runtime performance measurements.
- The approved offline ZIP passed integrity validation but was not modified and does not contain the new source-built chapter/contact/compatibility changes. No claim is made that the changed web build was tested on a physically offline device.
- External textbook and Drive destinations were not revalidated on the live services in this turn.
- The current chapter-progress and multilingual-search increment remains local. The last published revision is PR #129; this request did not explicitly ask to publish the new increment.

## Run locally

```bash
cd web-source
npm ci --ignore-scripts
npx tsc --noEmit
npm run build
```

The single-page release build is written to `web-source/dist/index.html`. To preview that local build, run `npm run preview -- --host 0.0.0.0` from `web-source`. `npm run dev` serves the optional `web-source/index.html` route-based development app, not the root single-page release build.
