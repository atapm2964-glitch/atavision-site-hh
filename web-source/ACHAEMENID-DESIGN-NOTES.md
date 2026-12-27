# AtaVision Achaemenid-inspired design notes

## Scope

The heritage layer is a secondary, contemporary identity detail. It does not recast AtaVision as a history product. The rosette and colonnade SVGs are original vector artwork, not tracings or reconstructions of individual artifacts, monuments, seals, or inscriptions.

## Research and design decisions

- Encyclopaedia Iranica's entry on [Achaemenid capitals](https://www.iranicaonline.org/articles/capitals/) describes the double-protome capital (commonly bulls, also lions or eagles), the layered volutes, and the petal corolla used on major Persepolis/Susa examples. It also differentiates Persepolitan floral capital details from later Hellenistic and Parthian forms. The site also includes contemporary abstract lion/bull capital-vocabulary studies, explicitly labelled as non-reconstructions rather than depictions of specific animal capitals or buildings.
- Encyclopaedia Iranica's [Persepolis entry](https://www.iranicaonline.org/articles/persepolis/) places the monumental complex in the Achaemenid royal context and notes its building phases under Darius I and successors. The hero silhouette is therefore labelled internally as an abstract Achaemenid-inspired colonnade, not a factual elevation of a particular palace.
- Encyclopaedia Iranica's [Pasargadae entry](https://www.iranicaonline.org/articles/pasargadae/) describes the monument associated with Cyrus as a six-tier receding plinth supporting a gabled chamber, built in massive ashlar with restrained mouldings; it also notes that proposed architectural origins are debated. The tiny About-panel glyph abstracts only the stepped/gabled outline and is explicitly not presented as a reconstruction.
- The [British Museum collection record for the Cyrus Cylinder](https://www.britishmuseum.org/collection/object/W_1880-0617-1941) identifies a fired-clay cylinder found at Babylon, with an incomplete Babylonian-language and Babylonian-script cuneiform inscription, deposited after Cyrus's capture of Babylon. It is a Mesopotamian royal inscription associated with Cyrus, not a Persepolitan emblem. AtaVision does not reproduce the cylinder, invent cuneiform, use a disputed modern “human rights charter” framing, or present an imagined portrait of Cyrus.

## Implemented visual layer

- A custom, eight-petal geometric rosette combines floral geometry with a small central atom-like node to retain a subtle connection to the science/technology brand. The upgraded seal uses a double ring and sixteen fine registration ticks as original graphic details; it appears in the header, About panel, and footer and is not copied from an archaeological object.
- The abstract colonnade and Persepolis study now carry fine shaft fluting, layered palm/volute capital linework, small rosette frieze marks, and stepped plinth lines. These are restrained contemporary line studies informed by published architectural vocabulary—not a measured elevation, copied relief, or reconstruction of a specific building.
- The multi-page homepage heritage callout now gives the seal a framed, watermark-scale placement and an original repeating palmette frieze. It remains a short visual-reference note; the removed About-page visual-identity section has not been restored.
- A low-contrast linear colonnade is layered behind the existing interactive hero artwork; it does not replace or cover the physics content.
- Muted bronze is restricted to decorative outlines and is theme-aware. It is not used for text, state, or essential controls.
- The header mark and hero linework reveal once; the footer rosette is revealed when its section enters view. Reduced-motion users receive the static artwork without the drawing/reveal animations.

No archaeological photography or third-party artifact imagery is used in these assets.

## Heritage expansion — curated references and implementation

This expansion keeps AtaVision a physics-learning product. A single optional section, placed after Books and before About, explains the provenance and limits of its visual references. It is reachable from the header, hero quick links, and site search.

### Historically distinct source layers

- **Achaemenid / Persepolis:** the original facade study uses column rhythm, layered volutes, and floral capital vocabulary documented by Encyclopaedia Iranica. It contains no animal-protome reconstruction and is explicitly labelled an abstract facade, not a specific palace elevation. [Capitals](https://www.iranicaonline.org/articles/capitals/) · [Persepolis](https://www.iranicaonline.org/articles/persepolis/).
- **Pasargadae / Cyrus:** the stepped-plinth and gabled-chamber outline is an original abstraction of the monument associated with Cyrus; the copy retains Iranica's caution that architectural origins are debated. It is not a portrait or archaeological reconstruction. [Pasargadae](https://www.iranicaonline.org/articles/pasargadae/).
- **Broader Iranian pattern language:** the grid/rosette study is original AtaVision geometry. Its garden-like axes and tile-grid rhythm are a contemporary visual dialogue, kept separate from the Achaemenid label; the vector is not a historic tile, garden plan, inscription, or period-specific artifact.
- **Landscape:** contour lines are an illustrative cue only. They are not a mapped route, surveyed elevation, or depiction of a specific archaeological site.
- The Cyrus Cylinder is not illustrated or quoted. The existing research note distinguishes its Babylonian-language/script context at Babylon from Persepolis and does not frame it as a modern human-rights charter.

### Ornament placements

The original rosette appears in the compact logo, favicon/touch icon, active Heritage navigation item, section introduction, and footer rule. An architectural elevation sits behind the hero illustration; a second, labelled facade/column study and the Pasargadae landscape illustration appear only in the optional heritage section. The footer receives a low-opacity colonnade. Repeating linework and inset borders are confined to these selected heritage surfaces; essential content retains the shared glass/surface tokens.

### Motion specification

| Motion | Trigger | Timing / easing | Initial → final state | Mobile / reduced motion |
| --- | --- | --- | --- | --- |
| Persepolis linework reveal | Heritage section enters view once (`useInView`, 72px margin) | 1.25s, 100ms delay, shared `--ease-ui` | clipped/soft and 8px low → fully revealed, opaque, at rest | Same short one-shot reveal on mobile; static immediately for reduced motion |
| Pasargadae contour reveal | Same one-shot section trigger | 1.25s, 100ms delay, shared `--ease-ui` | clipped/soft and 8px low → fully revealed, opaque, at rest | Same as above; never scroll-locks |
| Geometry study formation | Same one-shot section trigger | 1.05s, 180ms delay, shared `--ease-ui` | 92% scale, slightly rotated, transparent → full size, aligned, opaque | Static for reduced motion; no perpetual loop |
| Section emblem engraving | Same one-shot section trigger | 1.15s, per-petal 60ms stagger, 680ms core reveal, shared `--ease-ui` | reduced-size/undrawn linework → complete mark | Static for reduced motion |
| Hero colonnade / footer mark | Existing page/section reveal | Existing short one-shot reveal rules | low-opacity linework → settled decorative linework | Existing CSS reduced-motion override supplies static art |

There is deliberately no blocking cultural loading screen: the app is already a fast, single-file learning experience, so an artificial loader would add delay without providing useful feedback. Persian calligraphy is not introduced in this pass; no licensed/source-verified calligraphic asset was available, and functional text remains in the readable Vazirmatn interface font. No fabricated inscriptions or historical quotations are used.

## Phase 4 — integrated identity extension

The Phase 4 extension stays within the existing site and its optional heritage section; it does not replace the physics-led home page or alter the product architecture.

### Original motif library and application

`src/components/HeritageAssets.tsx` provides 24 reusable inline SVG components. The set includes abstract lotus/palmette forms, paired volutes and a capital study, a gate and stair study, columns and frieze, garden-axis and pool diagrams, eightfold geometry, landscape contours, an original rosette/physics mark, a blank cylinder silhouette, terraces and frames, plus eight distinct repeating border treatments. They are contemporary UI drawings; only individually labelled forms borrow an explicitly described architectural vocabulary. The compact feature-card icon boxes combine a restrained lotus line motif with the existing functional Lucide icons. Existing logo and brand mark remain the navigation/emblem identity.

In the optional heritage section, a gate/stair pair enriches the abstract Persepolis facade drawing, and garden-axis/eightfold studies sit over the existing contemporary pattern drawing. Their parent panel remains labelled as a contemporary study, not a historic tile or Achaemenid object. A separate period orientation uses a non-proportional ordered list—Elamite, Median, Achaemenid, Parthian, Sasanian, later Persian traditions—with an explicit warning against reading it as a single unbroken culture. No dates or claims of direct continuity are implied.

A new Cyrus Cylinder context panel distinguishes Babylon from Persepolis: copy identifies the fired-clay object and Babylonian-language/script context and links to the British Museum record. Its adjacent SVG is a blank, contemporary cylinder silhouette. It contains no invented marks, pseudo-cuneiform, quotation, portrait, or archaeological reproduction.

### Background systems, surfaces, and responsive behavior

Six low-contrast geometric grounds are attached to existing feature, study-path, interactive lab, formula library, chapter, and textbook sections: a dotted field, square grid, concentric channels, crossing diagonals, rosette-like rings, and an architectural rectilinear rhythm. They are decorative pseudo-elements behind content, use the existing olive/bronze theme tokens, and do not add image requests. The heritage context panels use existing glass/surface tokens with bronze restricted to borders and linework; functional text and controls keep the site’s normal foreground colors.

The period sequence flows from three columns to a compact mobile grid; the Cyrus context panel and its art stack at narrow widths. The added ornaments are aria-hidden; informational period labels, context and source links remain real text. Persian copy remains RTL via the existing locale mechanism while source labels/technical captions use their existing LTR direction treatment.

### Motion and accessibility

All newly added motif-library components and six background systems are static: no pointer tracking, parallax, continuous loops, or new scroll listeners. The existing heritage facade/landscape/pattern entrance remains a one-time `useInView` reveal (1.25s with 100ms delay; pattern 1.05s with 180ms delay; shared `--ease-ui`). CSS reduced-motion rules disable those reveals and show fully rendered artwork immediately. The existing mark drawing/reveal is also one-shot; its CSS specifies a 1.15s emblem, 1.3s line drawing with 60ms petal stagger and a 650ms core reveal after 680ms, and is disabled under `prefers-reduced-motion`. New CSS geometry uses gradients only, without animation. No artificial loading state was added.

### Phase 4 asset inventory (implementation counts)

- 24 named inline SVG motif components (more than the requested 12).
- 8 repeating border treatments (including the original rosette band).
- 6 reusable geometric CSS background systems.
- 7 architectural/landscape line-study motifs in the component set, in addition to the 24 total reusable drawings.
- Custom art remains supplemental: existing controls, Lucide icons, functional labels, and content are preserved.

These are source-level inventory counts, not a claim that every optional motif is placed on every page. The interface intentionally uses a curated subset to avoid visual repetition.

## Phase 5 — science, engineering, and laboratory integration

### Source-backed historical context

- UNESCO’s [The Persian Qanat](https://whc.unesco.org/en/list/1506/) describes the listed Iranian qanat systems as underground channels carrying groundwater by gravity, with communal management among the continuing traditions. The interface’s cutaway is explicitly schematic and not to scale; it makes no claim that the system belongs to one ancient dynasty.
- The Max Planck Institute for the History of Science project [The Maragha Observatory Complex in Ilkhanid Iran](https://www.mpiwg-berlin.mpg.de/research/projects/maragha-observatory-complex-ilkhanid-iran) describes the observatory project, founded in 1259 and envisioned by Naṣīr al-Dīn Ṭūsī, including new observations, instruments, and astronomical tables. The page marks this as Ilkhanid-era work, distinct from Achaemenid history. The adjacent circular study is a contemporary abstraction, not a reconstruction of a specific instrument.
- The Achaemenid animal-capital section uses Encyclopaedia Iranica’s [Capitals](https://www.iranicaonline.org/articles/capitals/) entry as its reference. The updated lion/bull medallions add an architectural frame, layered facial linework, and a small floral geometry detail; captions identify them as abstract capital studies, not archaeological depictions or reconstructions. The existing Pasargadae art remains a free-form six-tier/gabled outline, not a survey or object replica; the cylinder panel continues to distinguish its Babylonian context.

These examples intentionally cover different historical settings: the Achaemenid architectural references, qanat engineering as a long-lived water-management system, and the Ilkhanid Maragha research institution. They are not presented as one continuous “Persian science” period. The new optional section is headed **میراث علمی و مهندسی ایران** and keeps cited summaries short and source-linked.

### Physics × geometry demonstrations

Two self-contained laboratory tabs were added without replacing any prior model:

- **Geometric symmetry:** a regular eight-part contemporary rosette, rotation control (0–360°), optional vertical reflection, a 45° rotational-order display, and a nearest-symmetry angular offset. It is labelled a mathematical demonstration, not a physical experiment. The geometric claim is limited to the idealized diagram.
- **Optical reflection:** adjustable incident angle and a plane-mirror ray diagram, with both angles measured from the normal and `θᵢ = θᵣ`. The explanatory copy explicitly excludes intensity/material modeling.

The existing wave panel continues to calculate `v = λf` and animate the graph; no ornament is overlaid on measured paths. Added icons are 14 original, local SVG pictograms for mechanics, motion, force, energy, electricity, magnetism, optics, waves, lab tools, measurement, graphs, functions, quizzes, and progress. Selected icons are used in laboratory tabs while existing labels and accessibility semantics remain.

### Interface integration and offline behavior

The laboratory now has a compact emblem/title strip and a column-frieze separator around its existing tab controls. Its prior glass card, controls, formulas, calculations, simulations, quiz, and keyboard tab behavior remain intact. Chapter cards gain a low-opacity rosette marker; the quiz completion state gains a restrained “Knowledge explorer” completion badge. No existing calculation, chapter data, download route, storage behavior, or language switch was intentionally changed.

The lazy lab placeholder now has a small architectural line drawing and a localized live loading status. It appears only while the pre-existing deferred component is being mounted; it is not a global splash or artificial startup delay. New diagrams and iconography are inline SVG/CSS with no network asset dependency. The Vite single-file build continues to inline generated script and styles; the distributed root offline release files were not regenerated or modified during review.

The decorative CSS ground library now has eight section-specific systems (the six original systems plus radial symmetry and crossing/triangular geometry for progress and downloads). Ten distinct reusable repeating border SVGs are available. The expanded library contains 46 original motif/icon/study components; this total includes the educational icon family and is not a claim that every drawing is displayed.

### Animation inventory and limits

| Motion | Trigger | Timing/easing | Initial → final; movement/opacity | Scroll/mobile/reduced motion |
| --- | --- | --- | --- | --- |
| Existing Persepolis/landscape reveal | Heritage section enters view once | 1.25 s, 100 ms delay, shared `--ease-ui` | clipped/soft, 8 px low, partial opacity → fully revealed at rest | Same one-shot on mobile; static immediately under reduced motion |
| Existing contemporary geometry reveal | Same section trigger | 1.05 s, 180 ms delay, shared `--ease-ui` | opacity 0, scale .92, rotate −2° → opacity 1, scale 1, rotate 0° | Same one-shot on mobile; static under reduced motion |
| Existing emblem engraving | Existing emblem reveal trigger | 1.15 s emblem; 1.3 s strokes, 60 ms petal stagger; 650 ms core at 680 ms; shared ease | undrawn/scale .78/rotate −12° → fully drawn, scale 1/rotate 0° | One-shot; CSS reduced-motion override removes animation |
| Lab deferred-loading frieze | Existing lazy mount remains unready near viewport or receives lab activation | 1.55 s alternate loop, no delay, `--ease-ui` | opacity .28 / translateY 3 px → opacity .72 / translateY 0 | No scroll-dependent parallax; same compact frieze on narrow screens; static opacity .55 under reduced motion |
| Quiz completion emblem | Quiz reaches completed state | 720 ms, no delay, `--ease-ui` | opacity 0 / scale .55 / rotate −35° → opacity 1 / scale 1 / rotate 0° | No scroll dependence; static under reduced motion |
| Symmetry and optics updates | Student changes a control | Direct state update; no timed easing | Diagram recomputes to exact selected angle/ray geometry | No scroll dependence; no animated interpolation |

No scroll parallax, full-screen loading delay, or complex stone-to-glass transition was added: those effects would add motion/performance cost without improving the learning task. The inline lab loading state is the limited architectural loading treatment. The report does not claim a device/browser performance pass.

### Implementation inventory

- 47 named reusable inline SVG motifs/icons/studies in `HeritageAssets.tsx` (including 14 educational icon components).
- 10 repeating border treatments.
- 8 CSS-only low-contrast geometric backgrounds.
- More than 8 architectural illustrations/studies: including a free-form tomb outline, hall rhythm, gate, staircase, column/frieze studies, and expressly non-reconstruction lion/bull capital-vocabulary drawings.
- All new scientific illustrations carry explanatory labels where needed; scientific geometry, rays, and formulas remain separate from decorative ornament.
