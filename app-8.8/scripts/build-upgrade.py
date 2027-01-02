#!/usr/bin/env python3
"""Build the upgraded AtaVision 8.8 WebView assets from AtaVision-8.8.apk.

Input : google_drive/AtaVision-8.8.apk   (git-ignored; download from Google Drive)
Output: app-8.8/assets/                  (drop-in replacement for the APK's assets/)

What this upgrade does (same app, same content, same identity — optimized):
  1. Deletes all 288 preview photos (assets/preview/*.webp AND their duplicate
     assets/art/preview-*.js base64 modules): ~21 MB of duplicated thumbnails.
  2. Converts every artwork module (assets/art/<id>.js, base64-in-JS) into a real
     WebP file (assets/art/<id>.webp) resized to max 1280px wide, so the WebView
     decodes images natively instead of parsing megabytes of base64 JavaScript.
  3. Replaces the two remaining base64 script loaders (preview loader and the
     16K-export loader) with direct file loading; drops the idle hero module and
     uses art/science-hero.webp (the main photo, PNG 1.5 MB -> WebP) as a CSS
     background with an early preload hint.
  4. Moves the Vazirmatn fonts out of base64-in-CSS into real .woff2 files.
  5. Replaces the 41 KB base64 PNG favicon with the app icon
     (assets/app-icon.webp, generated from app-8.8/icon-source.png; the about
     and wizard screens mirror the favicon link, so they show the same icon),
     and the 1x1 transparent GIF loading placeholder with a themed navy SVG
     placeholder (style sampled from the main photo).
  6. Recomputes the bundledHashes integrity manifest for the new WebP bytes and
     removes the now-false "2624x1632" claim from the export success message.
  7. Excludes dead duplicates that the APK shipped but nothing loads:
     assets/app-code/*.js (already inlined in index.html) and the unreferenced
     local-media hero PNG duplicate.
  8. Allows same-origin fetch (connect-src 'self') so the export path can fetch
     the WebP files instead of atob()-decoding megabytes of base64 in a loop.
  9. Text pass (r2): user-facing claims rewritten to direct, verifiable wording.
     Inflated slogans and unverifiable size/quality claims (16K dimensions,
     "everything is here", mastery labels for quiz scores) are replaced with
     statements that match the shipped files; educational wording that already
     states its limits is left untouched. The embedded ZIP-pack manifest
     (export-16k/ filenames, MANIFEST-16K-288.json) is a compatibility
     identifier for the optional user-selected pack and is deliberately kept.
 10. Font/icon pass (r4): every UI font stack now starts with Vazirmatn (the
     shipped variable woff2 files); B Nazanin/Ata Nazanin primaries and
     Segoe UI/Inter/Montserrat/system-ui primaries are normalized to
     Vazirmatn. The Android launcher icon is replaced in build-apk.py.
 11. Smoothness pass (r5): live backdrop blur restricted to fixed chrome
     (topbar/sidebar/dock/hero/dialog) -- the shipped CSS declared it in 312
     places; everything else keeps translucent glass fills. Offscreen .card
     rendering is skipped via content-visibility; transitions on interactive
     elements are narrowed to transform/opacity/colors; dialog and onboarding
     entrances animate softly; the two main Vazirmatn woff2 files preload.

Every replacement asserts its expected match count and fails loudly otherwise,
so re-running against a different APK revision cannot silently half-apply.

Run:  python3 app-8.8/scripts/build-upgrade.py
"""
from __future__ import annotations

import base64
import hashlib
import io
import json
import re
import sys
import zipfile
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[2]
APK = ROOT / "google_drive" / "AtaVision-8.8.apk"
OUT = ROOT / "app-8.8" / "assets"
ART_OUT = OUT / "art"
FONT_OUT = OUT / "local-fonts"
MEDIA_OUT = OUT / "local-media"

MAX_ART_WIDTH = 1280
ART_QUALITY = 78
MAX_HERO_WIDTH = 1920
HERO_QUALITY = 82

FAVICON_SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
    '<rect width="64" height="64" rx="14" fill="#0B1424"/>'
    '<path d="M6 32C14 19 22 13 32 13s18 6 26 19c-8 13-16 19-26 19S14 45 6 32Z" fill="none" stroke="#F7F9FC" stroke-width="3"/>'
    '<circle cx="32" cy="32" r="8" fill="none" stroke="#6F91B3" stroke-width="3"/>'
    '<circle cx="32" cy="32" r="2.4" fill="#F4F1E9"/>'
    '<path d="M32 44 39 54H25Z" fill="none" stroke="#E8C98A" stroke-width="2.4" stroke-linejoin="round"/>'
    "</svg>"
)

# r4: user-supplied app icon (1024x1024 RGBA PNG). Written to
# assets/app-icon.webp (512px) and referenced by the favicon link; the about
# and wizard screens copy the favicon href into their <img>, so one file
# serves favicon + in-app icons. The launcher icon is separate (build-apk.py).
ICON_SRC = ROOT / "app-8.8" / "icon-source.png"
APP_ICON_REL = "./app-icon.webp"
# r6: newly generated clay-tile style images (user-requested 888 rebuild).
# When new-art-src/<id>.png exists it replaces the legacy JS module for that id.
NEW_ART_SRC = ROOT / "app-8.8" / "new-art-src"

# Loading placeholder sampled from the main photo: deep navy field, glowing eye
# outline, lens circle and prism triangle, faint grid. Shown until the real
# WebP decodes (the old placeholder was a 1x1 transparent GIF = blank flash).
PLACEHOLDER_SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600" width="960" height="600">'
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
    '<stop offset="0" stop-color="#0B1424"/><stop offset=".55" stop-color="#14263D"/>'
    '<stop offset="1" stop-color="#203A56"/></linearGradient></defs>'
    '<rect width="960" height="600" fill="url(#g)"/>'
    '<g stroke="#6F91B3" stroke-opacity=".14">'
    + "".join([f'<path d="M{x} 0V600"/>' for x in range(0, 961, 120)])
    + "".join([f'<path d="M0 {y}H960"/>' for y in range(0, 601, 100)])
    + "</g>"
    '<g fill="none" stroke-linecap="round">'
    '<path d="M150 300C230 180 320 130 430 130s200 50 280 170c-80 120-170 170-280 170S230 420 150 300Z" '
    'stroke="#F7F9FC" stroke-opacity=".65" stroke-width="5"/>'
    '<circle cx="430" cy="300" r="78" stroke="#6F91B3" stroke-opacity=".8" stroke-width="5"/>'
    '<circle cx="430" cy="300" r="10" fill="#F4F1E9" stroke="none"/>'
    '<path d="M430 392 492 492H368Z" stroke="#E8C98A" stroke-opacity=".85" stroke-width="4" stroke-linejoin="round"/>'
    "</g></svg>"
)

REDESIGN_CSS = """<style id="ata88-liquid-redesign">
/* AtaVision 8.8 redesign r3: Liquid Glass elevated, One UI layering.
   Chrome (topbar, sidebar, dock, dialogs, hero card, toast) gets real saturated
   backdrop blur with a brighter specular top edge and a darkened rim.
   Dense lists (gallery figures) keep a lightweight translucent glass with no
   backdrop blur so scrolling stays smooth on low-end devices. */
:root{
 --radius:26px;
 --lg-spec:rgba(255,255,255,.9);
 --lg-edge:rgba(10,25,47,.20);
 --lg-blur:blur(20px) saturate(1.8) brightness(1.05);
 --lg-spring:cubic-bezier(.32,.72,.24,1);
 --glass-inner-shadow:inset 0 1px rgba(255,255,255,.95),inset 0 -1px rgba(62,111,153,.10),0 9px 19px rgba(33,75,114,.10);
}
body[data-appearance='dark']{
 --lg-spec:rgba(216,242,255,.30);
 --lg-edge:rgba(0,0,0,.45);
 --glass-inner-shadow:inset 0 1px rgba(216,242,255,.28),inset 0 -1px rgba(0,0,0,.35),0 10px 21px rgba(0,7,24,.22);
}
.topbar{top:10px;margin:10px 12px 0;border-radius:24px;border:1px solid var(--lg-edge);background-color:var(--glass-pane);background-image:linear-gradient(160deg,rgba(255,255,255,.38),rgba(255,255,255,0) 48%);backdrop-filter:var(--lg-blur);-webkit-backdrop-filter:var(--lg-blur);box-shadow:inset 0 1px var(--lg-spec),0 14px 34px rgba(11,20,36,.14)}
body[data-appearance='dark'] .topbar{background-image:linear-gradient(160deg,rgba(216,242,255,.14),rgba(216,242,255,0) 48%)}
@media (min-width:821px){
 .sidebar{top:12px;height:calc(100dvh - 24px);min-height:0;margin:12px;border-radius:28px;border:1px solid var(--lg-edge);background:linear-gradient(175deg,rgba(27,52,80,.90),rgba(16,40,63,.90) 57%,rgba(11,28,48,.92));backdrop-filter:var(--lg-blur);-webkit-backdrop-filter:var(--lg-blur);box-shadow:inset 0 1px var(--lg-spec),0 18px 44px rgba(8,25,47,.26)}
}
@media (max-width:820px){
 .sidebar{border-bottom:1px solid var(--lg-edge);backdrop-filter:var(--lg-blur);-webkit-backdrop-filter:var(--lg-blur);box-shadow:inset 0 1px var(--lg-spec),0 10px 26px rgba(8,25,47,.18)}
}
.side-link{border-radius:16px;border:1px solid transparent;transition:background .25s var(--lg-spring),transform .25s var(--lg-spring),color .2s}
.side-link:active{transform:scale(.98)}
.side-link.active{background-image:linear-gradient(180deg,rgba(255,255,255,.24),rgba(255,255,255,.06));border-color:rgba(255,255,255,.22)}
.panel{border-radius:var(--radius);border-color:var(--lg-edge);margin-bottom:18px;background-image:linear-gradient(145deg,rgba(255,255,255,.30),rgba(255,255,255,0) 44%)}
body[data-appearance='dark'] .panel{background-image:linear-gradient(145deg,rgba(216,242,255,.12),rgba(216,242,255,0) 44%)}
.card{border-radius:26px}
.btn{border-radius:999px;min-height:48px;border:1px solid var(--lg-edge);box-shadow:inset 0 1px rgba(255,255,255,.55),0 10px 22px rgba(10,50,75,.14);transition:transform .28s var(--lg-spring),box-shadow .28s var(--lg-spring),background-color .25s,filter .25s}
.btn:active{transform:scale(.97)}
@media (hover:hover){.btn:hover{filter:brightness(1.05)}}
#app .btn.ghost{background-color:rgba(255,255,255,.66);background-image:linear-gradient(160deg,rgba(255,255,255,.34),rgba(255,255,255,0) 55%);backdrop-filter:blur(16px) saturate(1.7);-webkit-backdrop-filter:blur(16px) saturate(1.7)}
body[data-appearance='dark'] .btn.ghost{background-color:rgba(32,58,86,.72)!important;background-image:linear-gradient(160deg,rgba(216,242,255,.16),rgba(216,242,255,0) 55%)!important}
.field{border-radius:16px;border-color:var(--lg-edge);background-image:linear-gradient(180deg,rgba(255,255,255,.25),rgba(255,255,255,0) 60%);box-shadow:inset 0 1px rgba(255,255,255,.35)}
body[data-appearance='dark'] .field{background-image:linear-gradient(180deg,rgba(216,242,255,.08),rgba(216,242,255,0) 60%)}
.pill{border:1px solid var(--lg-edge);box-shadow:inset 0 1px var(--lg-spec)}
.hero{border:1px solid rgba(255,255,255,.30);box-shadow:inset 0 1px rgba(255,255,255,.38),inset 0 -24px 48px rgba(7,23,41,.25),0 24px 48px rgba(7,23,41,.26)}
.hero-content{background:linear-gradient(150deg,rgba(13,32,52,.64),rgba(13,32,52,.44));backdrop-filter:blur(18px) saturate(1.7) brightness(1.05);-webkit-backdrop-filter:blur(18px) saturate(1.7) brightness(1.05);border:1px solid rgba(255,255,255,.30);border-radius:24px;padding:22px;box-shadow:inset 0 1px rgba(255,255,255,.32),0 16px 36px rgba(0,0,0,.24)}
.dock-track{border-color:var(--lg-edge);box-shadow:inset 0 1px var(--lg-spec),inset 0 -1px rgba(10,25,47,.12),0 18px 44px rgba(9,32,61,.26);backdrop-filter:blur(26px) saturate(1.8) brightness(1.06);-webkit-backdrop-filter:blur(26px) saturate(1.8) brightness(1.06)}
.dock-link{transition:transform .25s var(--lg-spring),background-color .25s,color .2s}
.dock-link:active{transform:scale(.93)}
.dock-link.active{border-color:var(--lg-edge);box-shadow:inset 0 1px var(--lg-spec)}
dialog{border-radius:30px;border-color:var(--lg-edge);background-color:rgba(249,252,255,.86);background-image:linear-gradient(155deg,rgba(255,255,255,.55),rgba(255,255,255,.06) 42%);backdrop-filter:blur(24px) saturate(1.7);-webkit-backdrop-filter:blur(24px) saturate(1.7);box-shadow:inset 0 1px var(--lg-spec),0 28px 70px rgba(0,0,0,.35)}
body[data-appearance='dark'] dialog{background-color:rgba(24,40,62,.88);background-image:linear-gradient(155deg,rgba(216,242,255,.14),rgba(216,242,255,0) 42%)}
dialog::backdrop{background:rgba(6,14,28,.42);backdrop-filter:blur(10px) saturate(1.3);-webkit-backdrop-filter:blur(10px) saturate(1.3)}
.toast{border-radius:999px;border:1px solid var(--lg-edge);backdrop-filter:blur(18px) saturate(1.7);-webkit-backdrop-filter:blur(18px) saturate(1.7);box-shadow:inset 0 1px var(--lg-spec),0 16px 36px rgba(9,32,61,.28)}
.gallery-grid figure{border-radius:24px;border-color:var(--lg-edge);background-image:linear-gradient(150deg,rgba(255,255,255,.26),rgba(255,255,255,0) 46%);backdrop-filter:none;-webkit-backdrop-filter:none}
body[data-appearance='dark'] .gallery-grid figure{background-image:linear-gradient(150deg,rgba(216,242,255,.10),rgba(216,242,255,0) 46%)}
#app .title-row h1{font-size:clamp(1.8rem,3.4vw,2.35rem);font-weight:800}
@media (prefers-reduced-transparency:reduce){
 .topbar,.sidebar,.dock-track,dialog,.hero-content,.toast,.btn.ghost{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
 dialog,.topbar{background-color:var(--glass-opaque)}
 .hero-content{background:rgba(13,32,52,.92)}
}
@media (prefers-reduced-motion:reduce){
 .btn,.side-link,.dock-link{transition:none}
 .btn:active,.side-link:active,.dock-link:active{transform:none}
}
</style>
"""

PERF_POLISH_CSS = (
    '<style id="ata88-perf-polish">\n'
    "/* AtaVision 8.8 performance upgrade r1: calm loading surfaces, fast taps. */\n"
    "img[data-art-id]{background:#0B1424}\n"
    "button,a,[role=button],input,select,textarea,labelsummary{cursor:pointer}\n"
    "button,a,[role=button],input,select,textarea,labelsummary{touch-action:manipulation}\n"
    "::selection{background:#3F6383;color:#F7F9FC}\n"
    "*{scrollbar-width:thin;scrollbar-color:#3F6383 transparent}\n"
    "@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto!important}}\n"
    "</style>\n"
)


def sha256_hex(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def require_count(haystack: str, needle: str, expected: int, label: str) -> None:
    found = haystack.count(needle)
    if found != expected:
        raise SystemExit(f"ABORT [{label}]: expected {expected} match(es), found {found}: {needle[:80]!r}")


SMOOTH_CSS = """<style id="ata88-smooth-r5">
/* AtaVision 8.8 smoothness r5: live backdrop blur only on fixed chrome
   (topbar/sidebar/dock/hero/dialog); elsewhere translucent glass fills stay.
   Paint-skipping for offscreen cards; transform/opacity-first motion;
   soft dialog + onboarding entrances; thin translucent scrollbars. */
*,*::before,*::after{-webkit-tap-highlight-color:transparent}
html{overscroll-behavior-y:none}
body{touch-action:manipulation;overscroll-behavior-y:none}
*{scrollbar-width:thin;scrollbar-color:rgba(110,140,170,.45) transparent}
::-webkit-scrollbar{width:8px;height:8px}
::-webkit-scrollbar-thumb{background:rgba(110,140,170,.45);border-radius:99px}
::-webkit-scrollbar-thumb:hover{background:rgba(110,140,170,.7)}
::-webkit-scrollbar-track{background:transparent}
::selection{background:rgba(63,99,131,.30)}
*:not(.topbar):not(.sidebar):not(.dock-track):not(.hero-content):not(dialog){backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
.card{content-visibility:auto;contain-intrinsic-size:auto 160px}
.btn,.card,.pill,.side-link,.dock-link,button{transition-property:transform,opacity,background-color,border-color,color}
@keyframes ata88-enter{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes ata88-fade{from{opacity:0}to{opacity:1}}
#app .onboard{animation:ata88-enter .34s cubic-bezier(.32,.72,.24,1) both}
dialog[open]{animation:ata88-enter .28s cubic-bezier(.32,.72,.24,1) both}
dialog::backdrop{animation:ata88-fade .22s ease both}
@media (hover:hover){.card{transition:transform .25s cubic-bezier(.32,.72,.24,1)}.card:hover{transform:translateY(-3px)}}
@media (prefers-reduced-motion:reduce){#app .onboard,dialog[open],dialog::backdrop{animation:none!important}.card:hover{transform:none}}
</style>"""


def replace_once(haystack: str, old: str, new: str, label: str) -> str:
    require_count(haystack, old, 1, label)
    return haystack.replace(old, new, 1)


def decode_art_module(js_text: str, art_id: str) -> bytes:
    m = re.search(r'ATAVISION_88_ART\["' + re.escape(art_id) + r'"\]="([A-Za-z0-9+/=]+)"', js_text)
    if not m:
        m = re.search(r'"([A-Za-z0-9+/=]{2000,})"', js_text)
    if not m:
        raise SystemExit(f"ABORT: cannot find base64 payload in art module {art_id}")
    return base64.b64decode(m.group(1))


def to_webp(raw: bytes, max_width: int, quality: int) -> tuple[bytes, int, int]:
    from PIL import Image

    img = Image.open(io.BytesIO(raw))
    img.load()
    w, h = img.size
    if w > max_width:
        img = img.resize((max_width, round(h * max_width / w)), Image.LANCZOS)
        w, h = img.size
    buf = io.BytesIO()
    img.save(buf, "WEBP", quality=quality, method=6)
    return buf.getvalue(), w, h


def main() -> int:
    if not APK.is_file():
        print(f"Missing {APK}\nDownload AtaVision-8.8.apk from Google Drive into google_drive/ first.", file=sys.stderr)
        return 2
    zf = zipfile.ZipFile(APK)
    names = set(zf.namelist())
    idx = zf.read("assets/index.html").decode("utf-8")
    orig_index_bytes = len(idx.encode("utf-8"))
    print(f"APK: {APK.name} ({APK.stat().st_size:,} bytes)")
    print(f"Original assets/index.html: {orig_index_bytes:,} bytes")

    for d in (ART_OUT, FONT_OUT, MEDIA_OUT):
        d.mkdir(parents=True, exist_ok=True)

    # ---- fonts: base64-in-CSS -> real .woff2 files (matched by content hash) ----
    font_files = {}
    for n in sorted(names):
        if n.startswith("assets/local-fonts/") and n.endswith(".woff2"):
            raw = zf.read(n)
            font_files[sha256_hex(raw)] = (Path(n).name, raw)
    font_face_spans = list(re.finditer(r"@font-face\{[^}]*\}", idx))
    replaced_fonts = 0
    for span in reversed(font_face_spans):
        block = span.group(0)
        m = re.search(r"url\('data:[^']+'\)|url\(data:[^)]+\)|url\(\"[^\"]+\"\)", block)
        if not m or "data:" not in m.group(0):
            continue
        b64 = re.search(r"base64,([A-Za-z0-9+/=]+)", m.group(0))
        if not b64:
            continue
        digest = sha256_hex(base64.b64decode(b64.group(1)))
        if digest not in font_files:
            raise SystemExit(f"ABORT: embedded font sha256 {digest[:12]}... has no matching local-fonts file")
        fname, raw = font_files[digest]
        (FONT_OUT / fname).write_bytes(raw)
        new_block = block[: m.start()] + f"url('./local-fonts/{fname}')" + block[m.end():]
        idx = idx[: span.start()] + new_block + idx[span.end():]
        replaced_fonts += 1
    print(f"Fonts externalized: {replaced_fonts} @font-face rule(s), {len(font_files)} unique .woff2 file(s)")
    if replaced_fonts == 0:
        raise SystemExit("ABORT: no embedded fonts found to externalize")

    # ---- app icon: 41 KB base64 PNG favicon -> assets/app-icon.webp (r4) ----
    if not ICON_SRC.is_file():
        raise SystemExit(f"ABORT: app icon source missing: {ICON_SRC}")
    from PIL import Image as _IconImage
    _icon = _IconImage.open(ICON_SRC).convert("RGBA")
    if _icon.size != (1024, 1024):
        raise SystemExit(f"ABORT: icon-source.png must be 1024x1024, got {_icon.size}")
    _icon.resize((512, 512), _IconImage.LANCZOS).save(OUT / "app-icon.webp", "WEBP", quality=88, method=6)
    _icon.close()
    m = re.search(r'<link rel="icon" type="image/png" href="data:image/png;base64,[^"]+">', idx)
    if not m:
        raise SystemExit("ABORT: PNG favicon link not found")
    idx = idx[: m.start()] + (
        f'<link rel="icon" type="image/webp" href="{APP_ICON_REL}">\n'
        '  <link rel="preload" as="image" href="./art/science-hero.webp" fetchpriority="high">'
    ) + idx[m.end():]
    print("App icon: base64 PNG favicon -> ./app-icon.webp from icon-source.png (+ hero preload hint)")

    # ---- CSP: allow same-origin fetch for the export path (was connect-src 'none') ----
    idx = replace_once(idx, "connect-src 'none'", "connect-src 'self'", "csp connect-src")

    # ---- meta description + upgrade stamp ----
    idx = replace_once(
        idx,
        "و ۲۸۸ تصویر علمی",
        "با تصاویر WebP محلی",
        "meta description",
    )
    idx = replace_once(
        idx,
        '<meta name="application-version" content="8.8">',
        '<meta name="application-version" content="8.8">\n  <meta name="atavision-upgrade" content="8.8-performance-r1">',
        "upgrade meta",
    )

    # ---- main photo (hero): CSS var points at the WebP file; drop the 2 MB JS module loader ----
    idx = replace_once(idx, ":root{--science-hero:none;", ":root{--science-hero:url(./art/science-hero.webp);", "science-hero css var")
    hero_script = re.compile(
        r"<script>document\.addEventListener\('DOMContentLoaded',function\(\)\{var queued=false;function load\(\).*?</script>",
        re.S,
    )
    idx, n_hero = hero_script.subn("", idx, count=1)
    if n_hero != 1:
        raise SystemExit(f"ABORT: hero loader script replacements={n_hero}, expected 1")
    print("Hero: idle base64 JS module removed; CSS + preload use art/science-hero.webp")

    # ---- registry: preview/ thumbnails and fictitious 16K exports -> real art files ----
    idx, n_url = re.subn(r'"url":"preview/([a-z0-9-]+)\.webp"', r'"url":"art/\1.webp"', idx)
    idx, n_hi = re.subn(r'"hi":"export-16k/[^"]+"', '"hi":null', idx)
    print(f"ART registry: rewrote {n_url} url(s), nulled {n_hi} hi path(s)")
    if n_url != 288 or n_hi != 288:
        raise SystemExit(f"ABORT: expected 288 url/hi rewrites, got {n_url}/{n_hi}")

    # ---- themed loading placeholder (was 1x1 transparent GIF) ----
    idx, n_ph = re.subn(
        r"placeholder='data:image/gif;base64,[^']+'",
        lambda _m: "placeholder='data:image/svg+xml," + quote(PLACEHOLDER_SVG, safe="") + "'",
        idx,
        count=1,
    )
    if n_ph != 1:
        raise SystemExit(f"ABORT: placeholder replacements={n_ph}, expected 1")
    print("Placeholder: transparent GIF -> themed navy SVG (sampled from main photo)")

    # ---- preview loader: direct WebP file (single-stage load, native decode) ----
    preview_fn = re.compile(r"window\.ata60Preview=function\(id\)\{.*?\};(?=\n function assetFailed)", re.S)
    new_preview_fn = (
        "window.ata60Preview=function(id){\n"
        "  if(!/^[a-z0-9-]+$/.test(id)||!Object.prototype.hasOwnProperty.call(ART,id))return Promise.reject(Error('Unknown image'));\n"
        "  const url='./art/'+id+'.webp';\n"
        "  if(cache.has(id)){const v=cache.get(id);cache.delete(id);cache.set(id,v);return Promise.resolve(url)}\n"
        "  cache.set(id,url);if(cache.size>48)cache.delete(cache.keys().next().value);\n"
        "  return Promise.resolve(url);\n"
        " };"
    )
    idx, n_prev = preview_fn.subn(lambda _m: new_preview_fn, idx, count=1)
    if n_prev != 1:
        raise SystemExit(f"ABORT: ata60Preview replacements={n_prev}, expected 1")
    print("Preview loader: base64 preview-*.js modules -> direct ./art/<id>.webp")

    # ---- artImg: eager images get fetchpriority=high ----
    idx = replace_once(
        idx,
        " loading=\"${eager?'eager':'lazy'}\"",
        " ${eager?'fetchpriority=\"high\"':''} loading=\"${eager?'eager':'lazy'}\"",
        "artImg fetchpriority",
    )

    # ---- export loader: fetch the WebP bytes instead of atob() over megabytes ----
    load_bundled = re.compile(r"async function loadBundled\(id\)\{.*?return data\.buffer;\n \}", re.S)
    new_load_bundled = (
        "async function loadBundled(id){\n"
        "  if(!Object.prototype.hasOwnProperty.call(expected,id))throw Error('شناسهٔ تصویر شناخته‌شده نیست.');\n"
        "  const res=await fetch('./art/'+id+'.webp');\n"
        "  if(!res.ok)throw Error('فایل تصویر در کنار HTML یافت نشد؛ ZIP کامل را باز کنید.');\n"
        "  return res.arrayBuffer();\n"
        " }"
    )
    idx, n_lb = load_bundled.subn(lambda _m: new_load_bundled, idx, count=1)
    if n_lb != 1:
        raise SystemExit(f"ABORT: loadBundled replacements={n_lb}, expected 1")
    print("Export loader: script+atob loop -> fetch('./art/<id>.webp')")

    # ---- honesty: drop the false 2624x1632 dimension claim for the optimized export ----
    idx = replace_once(
        idx,
        "بهینه\u200cشدهٔ ۲٬۶۲۴×۱٬۶۳۲ پس از بررسی تمامیت",
        "بهینه\u200cشده پس از بررسی تمامیت",
        "optimized dimension claim",
    )

    # ---- text updates r2: direct, factual user-facing copy ----
    # Each old string is replaced in both encodings found in the bundle:
    # actual ZWNJ characters and the ASCII \u200c escape form.
    def text_repl(old: str, new: str, label: str) -> None:
        nonlocal idx
        esc_old = old.replace("\u200c", "\\u200c")
        n = idx.count(old) + (idx.count(esc_old) if esc_old != old else 0)
        if n == 0:
            raise SystemExit(f"ABORT [text:{label}]: no occurrence found")
        idx = idx.replace(old, new)
        if esc_old != old:
            idx = idx.replace(esc_old, new)
        print(f"Text[{label}]: {n} occurrence(s)")

    # Gallery pack paragraph (fa + en): state the bundled size and what the
    # optional separate pack check actually does; drop the bare 16K claim.
    text_repl(
        "۲۸۸ تصویر بهینه‌شده در برنامه موجود است. برای دریافت تصاویر ۱۵۳۶۰×۹۶۰۰، بستهٔ اصلی را جداگانه انتخاب کنید؛ اندازهٔ تصویر به‌تنهایی نشان‌دهندهٔ جزئیات اصیل ۱۶K نیست.",
        "هر ۲۸۸ تصویر برنامه به‌صورت فایل WebP با عرض حداکثر ۱۲۸۰ پیکسل داخل بسته است و آفلاین باز می‌شود. اگر بستهٔ جداگانهٔ تصاویر اصلی (۲۸۸ فایل) را انتخاب کنید، برنامه ساختار و هش فایل‌ها را با فهرست داخلی مقایسه می‌کند. در آن فهرست برای فایل‌ها ابعاد ۱۵۳۶۰×۹۶۰۰ ثبت شده است؛ اما اندازهٔ پیکسل به‌تنهایی جزئیات واقعی فایل را ثابت نمی‌کند.",
        "gallery pack fa",
    )
    text_repl(
        "All 288 optimized images are included. Select the original image pack separately for 15360 × 9600 exports.",
        "All 288 bundled images are WebP files up to 1280 px wide and open offline. If you select the separate original-image pack (288 files), the app checks the files against its built-in list. That list records 15360×9600 dimensions, but pixel size alone does not prove real detail.",
        "gallery pack en",
    )
    text_repl(
        "این نسخه تصاویر بهینه‌شده را آفلاین دارد. برای دریافت تصویر ۱۶K، بستهٔ اصلی تصاویر را جداگانه انتخاب کنید.",
        "تصاویر داخل برنامه آفلاین هستند و عرضشان حداکثر ۱۲۸۰ پیکسل است. برای فایل‌های بستهٔ اصلی، آن بسته را جداگانه انتخاب کنید.",
        "pack short fa",
    )
    text_repl(
        "Optimized images are available offline. Select the original image ZIP separately for 16K exports.",
        "Bundled images work offline and are up to 1280 px wide. Select the original-image pack separately if you need those files.",
        "pack short en",
    )
    text_repl("انتخاب دستی بستهٔ اصلی تصاویر ۱۶K", "انتخاب دستی بستهٔ تصاویر اصلی", "pack label fa")
    text_repl("Select the original 16K image ZIP", "Select the original image ZIP manually", "pack label en")
    text_repl(
        "تصویر بهینه‌شده ذخیره می‌شود؛ با انتخاب بستهٔ اصلی، تصویر ۱۶K دریافت خواهد شد.",
        "نسخهٔ داخل برنامه ذخیره می‌شود. اگر بستهٔ اصلی انتخاب شده باشد، فایل منطبق از بسته ذخیره می‌شود.",
        "export status fa",
    )
    text_repl(
        "The optimized image is exported; choose the original pack for the 16K image.",
        "The bundled version is exported. If the original pack is selected, the matching file from that pack is exported instead.",
        "export status en",
    )
    text_repl(
        "فایل اصلی ۱۵٬۳۶۰×۹٬۶۰۰ پس از بررسی تمامیت برای دانلود آماده شد.",
        "فایل بستهٔ اصلی پس از بررسی هش برای دانلود آماده شد.",
        "pack success fa",
    )
    text_repl("اندازهٔ بستهٔ ۱۶K معتبر نیست.", "اندازهٔ بستهٔ انتخاب‌شده در محدودهٔ مجاز نیست.", "pack err size")
    text_repl("فایل ناشناخته در بستهٔ ۱۶K.", "فایل ناشناخته‌ای در بسته هست که در فهرست داخلی نیست.", "pack err unknown")
    text_repl("بستهٔ ۱۶K پذیرفته نشد", "بسته پذیرفته نشد", "pack err rejected")
    text_repl(
        "بستهٔ ۲۸۸ تصویر ۱۶K آماده است؛ برای دریافت فایل هر تصویر، پیش‌نمایش آن را باز کنید.",
        "بسته آماده است و هر ۲۸۸ فایل آن با فهرست داخلی تطبیق داده شدند. برای دریافت هر فایل، پیش‌نمایش آن را باز کنید.",
        "pack ready fa",
    )
    # Gallery summary, help intro, hero eyebrow/ornament, about card, onboarding tip,
    # settings lead, about eyebrow: slogans -> direct descriptions of what the page does.
    text_repl("گالری ۲۸۸ تصویر علمیِ اختصاصی", "گالری ۲۸۸ تصویر علمی", "gallery summary fa")
    text_repl(
        "Gallery of 288 scientific illustrations, including restored legacy art",
        "Gallery of 288 science illustrations",
        "gallery summary en",
    )
    text_repl(
        "از تجربهٔ اول تا آزمون فصل، همه‌چیز اینجاست.",
        "این صفحه راهنمای بخش‌های برنامه و روش استفاده از آن‌هاست.",
        "help intro fa",
    )
    text_repl(
        "Az tajrobeh-ye avval ta azmun-e fasl, hameh chiz injast.",
        "This page explains the app sections and how to use them.",
        "help intro en",
    )
    text_repl("یادگیری با طعم تجربه", "فیزیک دهم تا دوازدهم، آفلاین", "hero eyebrow fa")
    text_repl("Yadgiri ba ta’m-e tajrobeh", "Physics grades 10 to 12, offline", "hero eyebrow en")
    text_repl("جهان فیزیک تعاملی", "فیزیک تعاملی", "hero ornament fa")
    text_repl("ساخته‌شده برای تجربهٔ تو", "ذخیره‌سازی محلی، بدون حساب", "about card fa")
    text_repl("Built for your learning", "Local storage, no account", "about card en")
    text_repl(
        "نامت را بنویس تا تجربه‌ات شخصی‌تر شود.",
        "نام را بنویس؛ فقط در همین دستگاه ذخیره می‌شود.",
        "onboarding tip fa",
    )
    text_repl(
        "Namat ra benevis ta tajrobehat shakhsi-tar shavad.",
        "Enter your name; it is stored only on this device.",
        "onboarding tip en",
    )
    text_repl(
        "ظاهر و تجربهٔ یادگیری را به سلیقهٔ خود تنظیم کن",
        "تم، زبان و اندازهٔ نوشته را اینجا تغییر بده.",
        "settings lead fa",
    )
    text_repl(
        "Shape the look and feel of your learning space",
        "Change the theme, language and text size here.",
        "settings lead en",
    )
    text_repl("تجربهٔ مستقل فیزیک", "برنامهٔ آفلاین فیزیک", "about eyebrow fa")
    text_repl("Tajrobeh-ye Mostaghel-e Fizik", "Offline physics app", "about eyebrow en")
    # Dictionary slogan/intro and the quiz-score label: no promise the app cannot support.
    text_repl("فیزیک را ببین؛ آینده را درک کن.", "فیزیک دهم تا دوازدهم را فصل‌به‌فصل تمرین کن.", "slogan fa")
    text_repl("See Physics. Understand the Future.", "Practice grades 10 to 12 physics chapter by chapter.", "slogan en")
    text_repl(
        "به محیط یادگیری فیزیک خوش آمدی. با یک فصل شروع کن و پیشرفتت را ببین.",
        "یک فصل را انتخاب کن و شروع کن؛ نتیجه‌های آزمون و بازی روی همین دستگاه ذخیره می‌شوند.",
        "intro fa",
    )
    text_repl(
        "Be mohit-e yadgiri-ye Fizik khosh amadi. Ba yek fasl shoru kon va pishraftat ra bebin.",
        "Pick a chapter to start; quiz and game results are stored on this device.",
        "intro en",
    )
    text_repl("تسلط عالی", "بیشتر پاسخ‌ها درست بود", "quiz label fa")
    text_repl("Tasallot-e Ali", "Most answers were correct", "quiz label en")
    # Code-level claims: download filename and preview dimensions must match the shipped files.
    text_repl("link.download=id+'-16k.webp'", "link.download=id+'.webp'", "download filename")
    text_repl(
        '<img id="ai-art-preview" data-art-id="ui-home" alt="" width="15360" height="9600"',
        '<img id="ai-art-preview" data-art-id="ui-home" alt="" width="1280" height="796"',
        "preview dimensions",
    )
    # Comments are program text too: remove the two unverifiable rendering claims.
    text_repl(
        "Vector drawings and fluid layout render sharply from 320px through 16K.",
        "Fluid layout adapts from 320px wide upward.",
        "css comment",
    )
    idx, n_comment = re.subn(
        r"/\* 288 original 16K images are lazy-loaded locally in all full editions\.[^*]*\*/",
        lambda _m: "/* Bundled artwork loads lazily as local WebP files (art/<id>.webp). A user-selected ZIP pack remains supported on export if only the HTML was copied. */",
        idx,
        count=1,
    )
    if n_comment != 1:
        raise SystemExit(f"ABORT [text:artpack comment]: replacements={n_comment}, expected 1")
    print("Text[artpack comment]: 1 occurrence(s)")

    # ---- perf/polish style block (design-lens layer, appended last) ----
    require_count(idx, "</head>", 1, "head close")
    idx = idx.replace("</head>", PERF_POLISH_CSS + "</head>", 1)
    # Redesign layer goes last so it wins equal-specificity ties (iOS 27 style
    # Liquid Glass elevation + One UI layered shadows; see REDESIGN_CSS).
    idx = idx.replace("</head>", REDESIGN_CSS + "</head>", 1)
    print("Redesign r3: Liquid Glass layer appended (chrome blur, specular edge, pill actions)")

    # ---- smoothness r5: chrome-only live blur + paint skipping + font preloads ----
    for _fname in ("4e3fa217d38fdafc1fea.woff2", "84a382e46c30fb4f73d0.woff2"):
        if not (FONT_OUT / _fname).is_file():
            raise SystemExit(f"ABORT [font-preload]: missing {_fname}")
    _preload_links = (
        '<link rel="preload" as="font" type="font/woff2" href="./local-fonts/4e3fa217d38fdafc1fea.woff2" crossorigin>\n  '
        '<link rel="preload" as="font" type="font/woff2" href="./local-fonts/84a382e46c30fb4f73d0.woff2" crossorigin>\n  '
    )
    idx = idx.replace("</head>", SMOOTH_CSS + _preload_links + "</head>", 1)
    print("Smooth r5: chrome-only live blur, card content-visibility, font preloads, soft entrances")

    # ---- font pass r4: Vazirmatn is the primary family everywhere ----
    # The shipped stacks put B Nazanin (local-only, absent on Android) or
    # Segoe UI/Inter/Montserrat/system-ui first, so phones fell back to the
    # system font instead of the bundled Vazirmatn variable woff2 files.
    def font_repl(old: str, new: str, label: str, expected: int) -> None:
        nonlocal idx
        n = idx.count(old)
        if n != expected:
            raise SystemExit(f"ABORT [font:{label}]: found {n}, expected {expected}: {old[:60]!r}")
        idx = idx.replace(old, new)
        print(f"Font[{label}]: {n} occurrence(s)")

    idx, n_face = re.subn(
        r"(@font-face\s*\{[^}]*?font-family:\s*)'Ata Nazanin'",
        r"\1'Ata Nazanin Legacy'",
        idx,
        count=1,
    )
    if n_face != 1:
        raise SystemExit(f"ABORT [font:ata-nazanin-face]: replacements={n_face}, expected 1")
    print("Font[ata-nazanin-face]: local-only face renamed to unused family")
    font_repl("'Ata Nazanin', 'B Nazanin', 'BNazanin', Tahoma, serif", "Vazirmatn, Tahoma, sans-serif", "ata-nazanin stack", 3)
    font_repl('"B Nazanin", "BNazanin", "Nazanin", Tahoma, serif', "Vazirmatn, Tahoma, sans-serif", "b-nazanin stack", 1)
    font_repl('"B Nazanin",Vazirmatn,Tahoma,sans-serif', "Vazirmatn,Tahoma,sans-serif", "body stack", 1)
    font_repl('--sans: "Segoe UI", Tahoma, "Iranian Sans", "Vazirmatn", "Noto Naskh Arabic", sans-serif', '--sans: Vazirmatn, Tahoma, "Noto Naskh Arabic", sans-serif', "--sans var", 1)
    font_repl('"Segoe UI",Tahoma,sans-serif', "Vazirmatn,Tahoma,sans-serif", "segoe tahoma", 1)
    font_repl('"Segoe UI", "Trebuchet MS", Arial, sans-serif', "Vazirmatn, Tahoma, Arial, sans-serif", "segoe trebuchet", 1)
    font_repl("'Cambria Math', Georgia, serif", "Vazirmatn, 'Cambria Math', Georgia, serif", "cambria sq", 1)
    font_repl('"Cambria Math", Georgia, serif', 'Vazirmatn, "Cambria Math", Georgia, serif', "cambria dq", 1)
    font_repl("font-family: Montserrat;", "font-family: Vazirmatn, Tahoma, sans-serif;", "montserrat", 3)
    font_repl('"Inter", sans-serif', "Vazirmatn, Tahoma, sans-serif", "inter", 2)
    font_repl("Tahoma,Arial,sans-serif", "Vazirmatn,Tahoma,Arial,sans-serif", "tahoma arial", 1)
    font_repl("system-ui,sans-serif", "Vazirmatn, system-ui, sans-serif", "system-ui", 5)
    text_repl("فونت محلی B Nazanin؛ در نبود آن قلم جایگزین استفاده می‌شود.", "فونت برنامه Vazirmatn است؛ Tahoma جایگزین آن است.", "font comment fa")

    # ---- artwork files: base64 JS modules -> resized WebP files ----
    art_ids = re.findall(r'"url":"art/([a-z0-9-]+)\.webp"', idx)
    if len(art_ids) != 288 or len(set(art_ids)) != 288:
        raise SystemExit(f"ABORT: expected 288 unique ART ids, got {len(art_ids)} ({len(set(art_ids))} unique)")
    manifest = {}
    total_before = 0
    total_after = 0
    n_new_style = 0
    for art_id in art_ids:
        new_src = NEW_ART_SRC / f"{art_id}.png"
        if new_src.is_file():
            from PIL import Image as _NImage
            _im = _NImage.open(new_src).convert("RGB")
            _w0, _h0 = _im.size
            _target = 16 / 10
            if _w0 / _h0 > _target:
                _nw = int(_h0 * _target); _x = (_w0 - _nw) // 2
                _im = _im.crop((_x, 0, _x + _nw, _h0))
            else:
                _nh = int(_w0 / _target); _y = (_h0 - _nh) // 2
                _im = _im.crop((0, _y, _w0, _y + _nh))
            _buf = io.BytesIO(); _im.save(_buf, "PNG"); _im.close()
            total_before += new_src.stat().st_size
            webp, w, h = to_webp(_buf.getvalue(), MAX_ART_WIDTH, ART_QUALITY)
            n_new_style += 1
        else:
            src_name = f"assets/art/{art_id}.js"
            if src_name not in names:
                raise SystemExit(f"ABORT: missing artwork module {src_name}")
            raw_js = zf.read(src_name)
            total_before += len(raw_js)
            webp, w, h = to_webp(decode_art_module(raw_js.decode("utf-8"), art_id), MAX_ART_WIDTH, ART_QUALITY)
        (ART_OUT / f"{art_id}.webp").write_bytes(webp)
        manifest[art_id] = {"file": f"art/{art_id}.webp", "bytes": len(webp), "width": w, "height": h, "sha256": sha256_hex(webp)}
        total_after += len(webp)
    print(f"Artwork: {n_new_style} new-style PNGs + {288 - n_new_style} legacy JS modules ({total_before:,} B) -> WebP files ({total_after:,} B)")

    # ---- main photo file ----
    hero_js = re.search(r"data:image/png;base64,([A-Za-z0-9+/=]+)", zf.read("assets/art/asset-science-hero.js").decode("utf-8"))
    if not hero_js:
        raise SystemExit("ABORT: science hero base64 payload not found")
    hero_webp, hw, hh = to_webp(base64.b64decode(hero_js.group(1)), MAX_HERO_WIDTH, HERO_QUALITY)
    (ART_OUT / "science-hero.webp").write_bytes(hero_webp)
    manifest["science-hero"] = {"file": "art/science-hero.webp", "bytes": len(hero_webp), "width": hw, "height": hh, "sha256": sha256_hex(hero_webp), "note": "main photo (عکس اصلی)"}
    print(f"Main photo: PNG -> art/science-hero.webp ({len(hero_webp):,} B, {hw}x{hh})")

    # ---- bundledHashes integrity manifest -> hashes of the NEW WebP bytes ----
    start = idx.find("const bundledHashes={")
    if start < 0:
        raise SystemExit("ABORT: bundledHashes object not found")
    end = idx.find("};", start)
    region = idx[start:end]

    def _hash_repl(m: re.Match) -> str:
        art_id = m.group(1)
        if art_id not in manifest:
            raise SystemExit(f"ABORT: bundledHashes id {art_id} has no artwork file")
        return f'"{art_id}":"{manifest[art_id]["sha256"]}"'

    new_region, n_hash = re.subn(r'"([a-z0-9-]+)":"[0-9a-f]{64}"', _hash_repl, region)
    if n_hash != 288:
        raise SystemExit(f"ABORT: expected 288 bundledHashes entries, rewrote {n_hash}")
    idx = idx[:start] + new_region + idx[end:]
    print(f"bundledHashes: recomputed {n_hash} integrity hashes for the new WebP files")

    # ---- remaining large embedded data URIs -> real files (deduplicated) ----
    # Two CSS surface backgrounds share one WebP; the brand mark PNG is inlined
    # twice (splash + sidebar). Any data URI over 10k chars becomes a file.
    def _externalize(m: re.Match) -> str:
        uri = m.group(0)
        head, b64 = uri.split(",", 1)
        raw = base64.b64decode(b64)
        ext = "webp" if "webp" in head else "png" if "png" in head else "bin"
        fname = f"embedded-{sha256_hex(raw)[:12]}.{ext}"
        target = MEDIA_OUT / fname
        if ext == "png":
            from PIL import Image as _Image

            _img = _Image.open(io.BytesIO(raw))
            _img.load()
            _buf = io.BytesIO()
            _img.save(_buf, "WEBP", lossless=True, method=6)
            target = MEDIA_OUT / (f"embedded-{sha256_hex(raw)[:12]}.webp")
            target.write_bytes(_buf.getvalue())
            print(f"Embedded PNG ({len(raw):,} B) -> {target.name} (lossless WebP, {len(_buf.getvalue()):,} B)")
        else:
            target.write_bytes(raw)
            print(f"Embedded {ext.upper()} ({len(raw):,} B) -> {target.name}")
        return f"./local-media/{target.name}"

    idx, n_ext = re.subn(r"data:image/(?:webp|png);base64,[A-Za-z0-9+/=]{10000,}", _externalize, idx)
    print(f"Large embedded data URIs externalized: {n_ext} occurrence(s)")

    # ---- kept local media (only the referenced file; hero duplicate is dropped) ----
    kept_media = "assets/local-media/5b3845ffd760f4443607.png"
    if kept_media in names:
        (MEDIA_OUT / Path(kept_media).name).write_bytes(zf.read(kept_media))
        print(f"Kept referenced media: {Path(kept_media).name}")

    # ---- write outputs ----
    (OUT / "index.html").write_text(idx, encoding="utf-8")
    (ROOT / "app-8.8" / "assets-manifest.json").write_text(
        json.dumps({"sourceApk": "AtaVision-8.8.apk", "upgrade": "8.8-performance-r1", "artwork": manifest}, ensure_ascii=False, indent=1, sort_keys=True) + "\n",
        encoding="utf-8",
    )
    new_index_bytes = len(idx.encode("utf-8"))
    preview_bytes = sum(zf.getinfo(n).file_size for n in names if n.startswith("assets/preview/"))
    preview_js_bytes = sum(zf.getinfo(n).file_size for n in names if n.startswith("assets/art/preview-"))
    appcode_bytes = sum(zf.getinfo(n).file_size for n in names if n.startswith("assets/app-code/"))
    print("\n--- before/after (uncompressed asset bytes) ---")
    print(f"index.html        {orig_index_bytes:>12,} -> {new_index_bytes:>12,}")
    print(f"preview photos    {preview_bytes:>12,} -> 0  (288 files deleted)")
    print(f"preview JS dupes  {preview_js_bytes:>12,} -> 0  (288 files deleted)")
    print(f"artwork modules   {total_before:>12,} -> {total_after:>12,} (as .webp files)")
    print(f"dead app-code/    {appcode_bytes:>12,} -> 0  (excluded; already inlined)")
    print(f"\nWrote {OUT}/index.html and {ART_OUT}/ ({len(manifest)} images)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
