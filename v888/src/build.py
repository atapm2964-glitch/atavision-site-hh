#!/usr/bin/env python3
"""Assemble the standalone offline AtaVision 888 HTML from source & manifests.

Embeds: CSS (8 Arctic Navy tokens), local Vazirmatn variable font (2 subsets),
1776 unique SVG symbols, all JSON manifests, 7104 placement rows, pure physics
engine, and the entire UI application. CSP hashes are computed at build time.
Run: python3 v888/src/build.py
"""
from __future__ import annotations

import base64
import hashlib
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPO = ROOT.parent
DATA = ROOT / "data"
DIST = ROOT / "dist"
SRC = ROOT / "src"


def load(name: str):
    return json.loads((DATA / f"{name}.json").read_text(encoding="utf-8"))


def font_faces() -> str:
    index = (REPO / "index.html").read_text(encoding="utf-8")
    faces = re.findall(r"@font-face\s*\{[^}]+\}", index)
    assert len(faces) >= 2, "Vazirmatn variable font subsets not found in repository index.html"
    return "\n".join(faces[:2])


def symbol_from_svg(path: Path, sym_id: str) -> str:
    txt = path.read_text(encoding="utf-8").strip()
    m = re.match(r'^<svg[^>]*viewBox="([^"]+)"[^>]*>(.*)</svg>$', txt, re.S)
    assert m, path
    viewbox, inner = m.group(1), m.group(2)
    return f'<symbol id="{sym_id}" viewBox="{viewbox}">{inner}</symbol>'


def json_tag(tag_id: str, obj) -> str:
    raw = json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    return f'<script id="{tag_id}" type="application/json">{raw}</script>'


def sha_b64(s: str) -> str:
    return base64.b64encode(hashlib.sha256(s.encode("utf-8")).digest()).decode("ascii")


def main() -> None:
    DIST.mkdir(exist_ok=True)
    features = load("features")
    images = load("images")
    heritage = load("heritage")
    lexicon = load("lexicon")
    usage = load("heritage_usage")

    # Compact manifests for the embedded runtime
    data = {
        "prompt_sha256": load("prompt_sha256"),
        "prompt_words": load("prompt_words"),
        "usage_count": len(usage),
        "operations": load("operations"),
        "features": [{k: f[k] for k in ("id", "module", "name", "concept", "operation_id", "depends_on", "heritage_id", "image_id", "acceptance")} for f in features],
        "images": [{k: i[k] for k in ("id", "category", "subject", "bytes", "heritage_id", "feature_id", "alt_fa", "alt_en")} for i in images],
        "heritage": [{k: h[k] for k in ("id", "title", "family", "symmetry_text", "source", "label", "bytes")} for h in heritage],
        "heritage_slots": load("heritage_slots"),
        "lexicon": [{k: l[k] for k in ("id", "word", "standard_form")} for l in lexicon],
        "chapters": load("chapters"),
        "labs": load("labs"),
        "formulas": load("formulas"),
        "quick_quiz": load("quick_quiz"),
        "questions": load("questions"),
        "test_vectors": load("test_vectors"),
        "checklist": load("checklist"),
        "build_sha256": "",  # content fingerprint, set below
    }
    data_blob = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    data["build_sha256"] = hashlib.sha256(data_blob.encode("utf-8")).hexdigest()

    symbols = []
    for h in heritage:
        symbols.append(symbol_from_svg(ROOT / h["file"], h["id"]))
    for i in images:
        symbols.append(symbol_from_svg(ROOT / i["file"], i["id"]))
    assert len(symbols) == 1776
    sprite = '<svg id="a88-sprite" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden">' + "".join(symbols) + "</svg>"

    css = font_faces() + "\n" + (SRC / "styles.css").read_text(encoding="utf-8")
    physics_js = (SRC / "physics.js").read_text(encoding="utf-8")
    app_js = (SRC / "app.js").read_text(encoding="utf-8")
    csp = ("default-src 'none'; script-src 'sha256-%s' 'sha256-%s'; "
           "style-src 'unsafe-inline'; font-src data:; img-src data:; "
           "connect-src 'none'; frame-src 'none'; object-src 'none'; "
           "base-uri 'none'; form-action 'none'") % (sha_b64(physics_js), sha_b64(app_js))

    head = f'''<!doctype html>
<html lang="fa" dir="rtl" data-theme="auto" data-font="md">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{csp}">
<meta name="referrer" content="no-referrer">
<meta name="description" content="عطاویژن ۸۸۸ — برنامهٔ آفلاین فیزیک متوسطهٔ دوم، ۲۶ فصل، ۱۱ مدل آزمایشگاهی، ۸۸۸ تصویر و ۸۸۸ المان هخامنشی با ۷٬۱۰۴ جایگذاری.">
<meta name="color-scheme" content="light dark">
<title>عطاویژن ۸۸۸ | فیزیک متوسطهٔ دوم</title>
<style>{css}</style>
</head>
<body>
<a class="skip" href="#main">پرش به محتوای اصلی</a>
{sprite}
<header id="site-header" class="site-header"></header>
<main id="main" tabindex="-1"></main>
<footer class="site-footer">
  <span>عطاویژن · بازطراحی‌شدهٔ ۸۸۸ · آفلاین و محلی · بدون ردیاب و حساب</span>
  <span class="row"><a href="#download">دریافت آفلاین</a><a href="#audit">ممیزی</a><a href="#about">درباره</a></span>
</footer>
<div id="search-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-label="جست‌وجوی سراسری">
  <div class="modal glass glass-3">
    <div class="modal-head"><h2>جست‌وجوی سراسری (Ctrl+K)</h2><button class="icon-btn" id="close-search" aria-label="بستن">×</button></div>
    <input id="search-input" type="search" style="width:100%" placeholder="فصل، مدل، فرمول، قابلیت یا بخش …" aria-label="عبارت جست‌وجو">
    <div id="search-results" class="search-results"></div>
  </div>
</div>
'''
    parts = [head,
             json_tag("a88-data", data),
             json_tag("a88-usage", usage),
             f"<script>{physics_js}</script>",
             f"<script>{app_js}</script>",
             "</body></html>\n"]
    out = "".join(parts)
    assert "http://" not in out and "https://" not in out.replace("https://www.talif.sch.ir", ""), "unexpected external URL"
    (DIST / "index.html").write_text(out, encoding="utf-8")
    (DIST / "atavision-888.html").write_text(out, encoding="utf-8")
    digest = hashlib.sha256(out.encode("utf-8")).hexdigest()
    (DIST / "SHA256SUMS.txt").write_text(
        f"{digest}  atavision-888.html\n{digest}  index.html\n"
        f"{data['build_sha256']}  embedded-data-fingerprint\n", encoding="utf-8")
    print(f"built {len(out.encode('utf-8'))} bytes, sha256={digest}, 1776 symbols, 7104 placements")


if __name__ == "__main__":
    main()
