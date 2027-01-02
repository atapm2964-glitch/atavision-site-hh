#!/usr/bin/env python3
"""Audit the upgraded AtaVision 8.8 assets in app-8.8/assets/.

Fails (exit 1) on any violated invariant of upgrade 8.8-performance-r1:
288 previews gone, no base64-JS artwork, WebP files match the registry and the
recomputed bundledHashes integrity manifest, fonts/media references resolve,
and every inline script still parses (when Node.js is available).

Run:  python3 app-8.8/scripts/audit-upgrade.py
"""
from __future__ import annotations

import hashlib
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / "app-8.8" / "assets"
INDEX = ASSETS / "index.html"
MANIFEST = ROOT / "app-8.8" / "assets-manifest.json"

failures: list[str] = []
checks = 0


def check(ok: bool, label: str, detail: str = "") -> None:
    global checks
    checks += 1
    print(f"{'PASS' if ok else 'FAIL'}  {label}" + (f"  ({detail})" if detail else ""))
    if not ok:
        failures.append(label)


def sha256_hex(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def main() -> int:
    check(INDEX.is_file(), "assets/index.html exists")
    if not INDEX.is_file():
        return 1
    html = INDEX.read_text(encoding="utf-8")
    art_dir = ASSETS / "art"

    # --- the 288 deleted preview photos -------------------------------------
    check(not (ASSETS / "preview").exists(), "assets/preview/ deleted (288 photos)")
    art_files = sorted(art_dir.glob("*")) if art_dir.is_dir() else []
    check([f for f in art_files if f.name.startswith("preview-")] == [], "no art/preview-*.js duplicates")
    check([f for f in art_files if f.suffix == ".js"] == [], "no base64 .js artwork modules remain")
    webps = [f for f in art_files if f.suffix == ".webp"]
    check(len(webps) == 289, "289 WebP images (288 artwork + science hero)", f"found {len(webps)}")

    # --- registry <-> files ---------------------------------------------------
    ids = re.findall(r'"url":"art/([a-z0-9-]+)\.webp"', html)
    check(len(ids) == 288 and len(set(ids)) == 288, "ART registry has 288 unique artwork ids")
    missing = [i for i in ids if not (art_dir / f"{i}.webp").is_file()]
    check(not missing, "every registry id has art/<id>.webp", f"missing: {missing[:5]}")
    check('art/preview-' not in html and "preview/" not in html, "no preview file references in index.html")
    check("asset-science-hero" not in html, "hero base64 module reference removed")
    check("ATAVISION_88_ART" not in html and "ATAVISION_PREVIEW_DATA" not in html, "no base64 artwork globals used")
    check("connect-src 'self'" in html, "CSP allows same-origin fetch for WebP export")
    check('content="8.8-performance-r1"' in html, "upgrade stamp meta present")

    # --- main photo ------------------------------------------------------------
    check("--science-hero:url(./art/science-hero.webp)" in html, "main photo wired as CSS background")
    check('rel="preload" as="image" href="./art/science-hero.webp"' in html, "main photo preload hint present")
    check((art_dir / "science-hero.webp").is_file(), "art/science-hero.webp exists")

    # --- integrity hashes --------------------------------------------------------
    start = html.find("const bundledHashes={")
    end = html.find("};", start) if start >= 0 else -1
    hashes = dict(re.findall(r'"([a-z0-9-]+)":"([0-9a-f]{64})"', html[start:end])) if start >= 0 else {}
    check(len(hashes) == 288, "bundledHashes has 288 entries", f"found {len(hashes)}")
    bad = [i for i, h in hashes.items() if not (art_dir / f"{i}.webp").is_file() or sha256_hex((art_dir / f"{i}.webp").read_bytes()) != h]
    check(not bad, "bundledHashes match the shipped WebP bytes", f"mismatch: {bad[:5]}")

    # --- manifest ------------------------------------------------------------------
    if MANIFEST.is_file():
        man = json.loads(MANIFEST.read_text(encoding="utf-8"))
        art_man = man.get("artwork", {})
        check(len(art_man) == 289, "assets-manifest.json covers 289 images", f"found {len(art_man)}")
        bad_man = [
            i for i, e in art_man.items()
            if not (ASSETS / e["file"]).is_file()
            or (ASSETS / e["file"]).stat().st_size != e["bytes"]
            or sha256_hex((ASSETS / e["file"]).read_bytes()) != e["sha256"]
        ]
        check(not bad_man, "manifest bytes/sha256 match files on disk", f"mismatch: {bad_man[:5]}")
    else:
        check(False, "assets-manifest.json exists")

    # --- fonts & media references -----------------------------------------------------
    font_refs = sorted(set(re.findall(r"url\('\./local-fonts/([^']+)'\)", html)))
    check(len(font_refs) >= 1 and all((ASSETS / "local-fonts" / f).is_file() for f in font_refs),
          "all local-fonts references resolve", f"{len(font_refs)} font file(s)")
    check("@font-face" not in html or "data:" not in re.search(r"@font-face\{[^}]*\}", html).group(0) if "@font-face" in html else True,
          "no base64 fonts inside @font-face")
    media_refs = sorted(set(re.findall(r"\./local-media/([A-Za-z0-9._-]+)", html)))
    check(all((ASSETS / "local-media" / f).is_file() for f in media_refs),
          "all local-media references resolve", f"{len(media_refs)} media file(s): {media_refs}")

    # --- no large embedded data URIs -----------------------------------------------------
    big = re.findall(r"data:[^\"'()\s]{10000,}", html)
    check(not big, "no data URI over 10,000 chars remains", f"found {len(big)}")

    # --- r2 text honesty: inflated or unverifiable claims must be gone ----------------------
    forbidden = [
        "تصاویر ۱۵۳۶۰×۹۶۰۰، بستهٔ اصلی را جداگانه انتخاب کنید",
        "15360 × 9600 exports",
        "تصویر ۱۶K دریافت خواهد شد",
        "فایل اصلی ۱۵٬۳۶۰×۹٬۶۰۰",
        "همه‌چیز اینجاست",
        "یادگیری با طعم تجربه",
        "تسلط عالی",
        "تصویر علمیِ اختصاصی",
        "فیزیک را ببین؛ آینده را درک کن",
        "See Physics. Understand the Future.",
        "render sharply from 320px through 16K",
        "288 original 16K images are lazy-loaded",
        "id+'-16k.webp'",
        'width="15360" height="9600"',
    ]
    present = [f for f in forbidden if f in html or f.replace("\u200c", "\\u200c") in html]
    check(not present, "r2: inflated/unverifiable claims removed", f"still present: {present[:3]}")
    check("۱۶K" not in html, "r2: no Persian 16K claims remain")
    residual = html.replace("MANIFEST-16K-288.json", "")
    check("16K" not in residual, "r2: no 16K claims outside the ZIP manifest filename")
    check("با عرض حداکثر ۱۲۸۰ پیکسل" in html, "r2: bundled image size stated factually in gallery text")

    # --- r3 redesign: Liquid Glass layer present and complete -------------------------------
    check('id="ata88-liquid-redesign"' in html, "r3: liquid redesign style block present")
    check("--lg-blur:blur(20px) saturate(1.8)" in html, "r3: saturated chrome blur token")
    check("--radius:26px" in html, "r3: One UI-scale card radius token")
    check("backdrop-filter:none!important" in html, "r3: reduced-transparency fallback present")
    check("saturate(1.8) brightness(1.06)" in html, "r3: dock glass enhancement present")
    check("@media (prefers-reduced-motion:reduce)" in html, "r3: reduced-motion handling present")

    # --- r4: Vazirmatn-first stacks + user app icon ---------------------------------------
    check((ASSETS / "app-icon.webp").is_file(), "r4: assets/app-icon.webp exists")
    check('<link rel="icon" type="image/webp" href="./app-icon.webp">' in html,
          "r4: favicon points at app-icon.webp (in-app icons mirror it)")
    check('"B Nazanin",Vazirmatn' not in html and '"B Nazanin", "BNazanin"' not in html and "'Ata Nazanin'," not in html,
          "r4: no B Nazanin/Ata Nazanin primary stacks remain")
    check("Vazirmatn,Tahoma,sans-serif" in html, "r4: Vazirmatn-first body stack present")

    # --- r5 smoothness: live blur on chrome only, paint skipping, font preloads ---------------
    check('id="ata88-smooth-r5"' in html, "r5: smooth layer present")
    check(":not(.topbar)" in html, "r5: live backdrop blur restricted to fixed chrome")
    check(".card{content-visibility:auto" in html, "r5: offscreen cards skip rendering (content-visibility)")
    n_font_preloads = html.count('as="font"')
    check(n_font_preloads >= 2, "r5: Vazirmatn font preloads present", f"found {n_font_preloads}")

    # --- image dimensions/format (Pillow if available) ------------------------------------
    try:
        from PIL import Image

        too_big, wrong_fmt = [], []
        for f in webps:
            with Image.open(f) as im:
                limit = 1920 if f.name == "science-hero.webp" else 1280
                if im.format != "WEBP":
                    wrong_fmt.append(f.name)
                if im.width > limit:
                    too_big.append(f"{f.name}={im.width}px")
        check(not wrong_fmt, "all artwork files are WebP", f"{wrong_fmt[:3]}")
        check(not too_big, "artwork <=1280px wide (hero <=1920px)", f"{too_big[:3]}")
    except ImportError:
        print("SKIP  Pillow not installed: dimension checks skipped")

    # --- inline script syntax (Node.js if available) ---------------------------------------
    node = shutil.which("node")
    scripts = re.findall(r"<script>(.*?)</script>", html, re.S)
    if node and scripts:
        bad_scripts = []
        with tempfile.TemporaryDirectory() as td:
            for i, code in enumerate(scripts):
                p = Path(td) / f"s{i}.js"
                p.write_text(code, encoding="utf-8")
                r = subprocess.run([node, "--check", str(p)], capture_output=True, text=True)
                if r.returncode != 0:
                    bad_scripts.append((i, r.stderr.strip().splitlines()[:2]))
        check(not bad_scripts, f"all {len(scripts)} inline scripts parse (node --check)", f"bad: {bad_scripts[:2]}")
    else:
        print(f"SKIP  Node.js unavailable: syntax check of {len(scripts)} scripts skipped")

    total = sum(f.stat().st_size for f in ASSETS.rglob("*") if f.is_file())
    n_files = sum(1 for f in ASSETS.rglob("*") if f.is_file())
    print(f"\nAssets total: {total:,} bytes in {n_files} files (index.html {INDEX.stat().st_size:,} bytes)")
    print(f"{checks - len(failures)}/{checks} checks passed")
    if failures:
        print("FAILED:", failures)
        return 1
    print("AUDIT PASS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
