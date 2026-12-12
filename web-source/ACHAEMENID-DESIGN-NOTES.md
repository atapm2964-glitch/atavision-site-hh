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
