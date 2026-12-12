# AtaVision Achaemenid-inspired design notes

## Scope

The heritage layer is a secondary, contemporary identity detail. It does not recast AtaVision as a history product. The rosette and colonnade SVGs are original vector artwork, not tracings or reconstructions of individual artifacts, monuments, seals, or inscriptions.

## Research and design decisions

- Encyclopaedia Iranica's entry on [Achaemenid capitals](https://www.iranicaonline.org/articles/capitals/) describes the double-protome capital (commonly bulls, also lions or eagles), the layered volutes, and the petal corolla used on major Persepolis/Susa examples. It also differentiates Persepolitan floral capital details from later Hellenistic and Parthian forms. The site uses only abstract petals and a simplified colonnade; it does not depict animal capitals or claim to reconstruct an exact building.
- Encyclopaedia Iranica's [Persepolis entry](https://www.iranicaonline.org/articles/persepolis/) places the monumental complex in the Achaemenid royal context and notes its building phases under Darius I and successors. The hero silhouette is therefore labelled internally as an abstract Achaemenid-inspired colonnade, not a factual elevation of a particular palace.
- Encyclopaedia Iranica's [Pasargadae entry](https://www.iranicaonline.org/articles/pasargadae/) describes the monument associated with Cyrus as a six-tier receding plinth supporting a gabled chamber, built in massive ashlar with restrained mouldings; it also notes that proposed architectural origins are debated. The tiny About-panel glyph abstracts only the stepped/gabled outline and is explicitly not presented as a reconstruction.
- The [British Museum collection record for the Cyrus Cylinder](https://www.britishmuseum.org/collection/object/W_1880-0617-1941) identifies a fired-clay cylinder found at Babylon, with an incomplete Babylonian-language and Babylonian-script cuneiform inscription, deposited after Cyrus's capture of Babylon. It is a Mesopotamian royal inscription associated with Cyrus, not a Persepolitan emblem. AtaVision does not reproduce the cylinder, invent cuneiform, use a disputed modern “human rights charter” framing, or present an imagined portrait of Cyrus.

## Implemented visual layer

- A custom, eight-petal geometric rosette combines floral geometry with a small central atom-like node to retain a subtle connection to the science/technology brand. It appears in the header, About panel, and footer.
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
