#!/usr/bin/env python3
"""Deterministic numeric audits for the 888 gates (section 4 & 16 of the prompt).

Subcommands: features, images, heritage, lexicon, usage, all.
Every command prints exact raw counts and exits 0 only when the count matches
the sacred number exactly (888 or 7104), otherwise exits 1.
"""
from __future__ import annotations

import collections
import hashlib
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
DIST_HTML = ROOT / "dist" / "index.html"
PALETTE = {"#0B1424", "#14263D", "#203A56", "#3F6383", "#6F91B3", "#526174", "#E2E9F0", "#F7F9FC"}
FORBIDDEN = ["cream", "champagne", "gold", "bronze", "purple", "беж", "#f5f5dc", "#ffd700", "#d4af37", "#800080"]
CANON = {
    "features": 888, "images": 888, "heritage": 888,
    "lexicon": 888, "heritage_usage": 7104, "questions": 888,
    "chapters": 26, "labs": 11, "formulas": 10, "quick_quiz": 4,
}
SLOTS = [f"SLOT-{i:02d}" for i in range(1, 9)]


def load(name: str):
    return json.loads((DATA / f"{name}.json").read_text(encoding="utf-8"))


def check(cond: bool, msg: str) -> None:
    print(("PASS  " if cond else "FAIL  ") + msg)
    if not cond:
        raise SystemExit(1)


def audit_features() -> None:
    f = load("features")
    ids = [x["id"] for x in f]
    expected = [f"F-{i:03d}" for i in range(1, 889)]
    check(len(f) == 888, f"features.json objects = {len(f)} (required 888)")
    check(sorted(ids) == expected, "feature identifiers F-001..F-888 unique and complete")
    hids = {x["id"] for x in load("heritage")}
    iids = {x["id"] for x in load("images")}
    check(all(x["heritage_id"] in hids and x["image_id"] in iids for x in f),
          "every feature links to an existing ACH and IMG")
    check(all(x["module"] and x["name"] and x["concept"] and x["acceptance"] for x in f),
          "every feature has module, name, concept, acceptance")
    print(f"COUNT features = {len(f)}")


def audit_images() -> None:
    imgs = load("images")
    check(len(imgs) == 888, f"images.json entries = {len(imgs)} (required 888)")
    files = sorted((ROOT / "assets" / "images").glob("IMG-*.svg"))
    check(len(files) == 888, f"asset files = {len(files)} (required 888)")
    hashes, colors = set(), set()
    for item in imgs:
        p = ROOT / item["file"]
        check_file = p.exists()
        if not check_file:
            check(False, f"missing {p}")
        raw = p.read_bytes()
        check(len(raw) < 8192, f"{item['id']} size {len(raw)} < 8192")
        h = hashlib.sha256(raw).hexdigest()
        check(h == item["sha256"], f"{item['id']} sha256 matches manifest")
        check(h not in hashes, f"{item['id']} unique")
        hashes.add(h)
        txt = raw.decode("utf-8")
        ET.fromstring(txt)
        colors.update(c.upper() for c in re.findall(r"#[0-9A-Fa-f]{6}", txt))
        check(bool(item.get("alt_fa")), f"{item['id']} Persian alt text")
    check(len(hashes) == 888, f"unique image hashes = {len(hashes)}")
    check(colors <= PALETTE, f"image colors subset of 8 Arctic Navy tokens: {sorted(colors)} (extra={sorted(colors - PALETTE)})")
    print(f"COUNT images = {len(imgs)}")


def audit_heritage() -> None:
    hs = load("heritage")
    check(len(hs) == 888, f"heritage.json entries = {len(hs)} (required 888)")
    files = sorted((ROOT / "assets" / "heritage").glob("ACH-*.svg"))
    check(len(files) == 888, f"asset files = {len(files)} (required 888)")
    hashes, colors, families = set(), set(), set()
    for item in hs:
        p = ROOT / item["file"]
        if not p.exists():
            check(False, f"missing {p}")
        raw = p.read_bytes()
        check(len(raw) < 8192, f"{item['id']} size {len(raw)} < 8192")
        h = hashlib.sha256(raw).hexdigest()
        check(h == item["sha256"], f"{item['id']} sha256 matches manifest")
        check(h not in hashes, f"{item['id']} unique")
        hashes.add(h)
        txt = raw.decode("utf-8")
        ET.fromstring(txt)
        colors.update(c.upper() for c in re.findall(r"#[0-9A-Fa-f]{6}", txt))
        families.add(item["family"])
        check("برداشت معاصر، بازسازی تاریخی نیست" in txt, f"{item['id']} contemporary reinterpretation label")
        check(bool(item["source"]), f"{item['id']} documented source")
    check(len(hashes) == 888, f"unique heritage hashes = {len(hashes)}")
    check(colors <= PALETTE, f"heritage colors subset of 8 Arctic Navy tokens (extra={sorted(colors - PALETTE)})")
    check(len(families) == 8, f"heritage families = {len(families)}")
    print(f"COUNT heritage = {len(hs)}")


def audit_lexicon() -> None:
    lex = load("lexicon")
    words = [x["word"] for x in lex]
    check(len(lex) == 888, f"lexicon.json entries = {len(lex)} (required 888)")
    check(len(set(words)) == 888, "all 888 controlled terms unique")
    ids = [x["id"] for x in lex]
    check(sorted(ids) == [f"L-{i:03d}" for i in range(1, 889)], "identifiers L-001..L-888 complete")
    # Optional controlled-corpus check: python3 audit.py lexicon <textfile>
    if len(sys.argv) > 2:
        corpus = Path(sys.argv[2]).read_text(encoding="utf-8")
        allowed = set(words) | {w.replace("،", "") for w in words}
        tokens = [t.strip("،.؛:؟!()[]") for t in corpus.split()]
        violations = [t for t in tokens if t and t not in allowed and not t.startswith(("F-", "ACH-", "IMG-", "LAB-", "FR-", "CH-", "L-"))]
        check(len(violations) == 0, f"out-of-lexicon content tokens = {len(violations)} {violations[:10]}")
    print(f"COUNT lexicon = {len(lex)}")


def embedded_usage() -> list | None:
    if not DIST_HTML.exists():
        return None
    txt = DIST_HTML.read_text(encoding="utf-8")
    m = re.search(r'<script id="a88-usage" type="application/json">(.*?)</script>', txt, re.S)
    if not m:
        return None
    return json.loads(m.group(1))


def audit_usage() -> None:
    usage = load("heritage_usage")
    check(len(usage) == 7104, f"heritage-usage.json rows = {len(usage)} (required 7104)")
    by_ach = collections.Counter(r["heritage_id"] for r in usage)
    check(len(by_ach) == 888, f"distinct heritage ids in usage = {len(by_ach)}")
    check(set(by_ach.values()) == {8}, f"placements per element = {sorted(set(by_ach.values()))} (required exactly 8)")
    pairs = collections.Counter((r["heritage_id"], r["slot_id"]) for r in usage)
    check(len(pairs) == 7104 and set(pairs.values()) == {1},
          "each element appears exactly once in each of the 8 fixed slots")
    check({r["slot_id"] for r in usage} == set(SLOTS), "8 fixed placement slots")
    emb = embedded_usage()
    if emb is not None:
        check(emb == usage, f"built HTML embedded placement table matches document: {len(emb)} rows")
    else:
        print("NOTE  built HTML not found or usage script absent; document-only audit")
    print(f"COUNT heritage_usage = {len(usage)}")


def audit_content() -> None:
    for name, expected in [("chapters", 26), ("labs", 11), ("formulas", 10), ("quick_quiz", 4), ("questions", 888)]:
        data = load(name)
        check(len(data) == expected, f"{name}.json = {len(data)} (required {expected})")
    qs = load("questions")
    check(len({q["prompt"] for q in qs}) == 888, "888 distinct question prompts")
    check(all(0 <= q["correct"] < len(q["options"]) and len(set(q["options"])) == len(q["options"]) for q in qs),
          "every question has a unique valid correct option")
    per_ch = collections.Counter(q["chapter_id"] for q in qs if q["chapter_id"])
    check(len(per_ch) == 26 and set(per_ch.values()) == {34}, "34 questions per chapter × 26 chapters")
    prompt_words = len((ROOT / "prompt-88888.txt").read_text(encoding="utf-8").split())
    check(prompt_words == 88888, f"prompt word count = {prompt_words} (required 88888)")
    print("COUNT content gates = 26 chapters, 11 labs, 10 formulas, 4 quick quiz, 888 questions, 88888 prompt words")


def audit_dist() -> None:
    if not DIST_HTML.exists():
        print("NOTE  dist/index.html not built yet")
        return
    txt = DIST_HTML.read_text(encoding="utf-8")
    colors = {c.upper() for c in re.findall(r"#[0-9A-Fa-f]{6}", txt)}
    check(colors <= PALETTE, f"dist colors subset of 8 Arctic Navy tokens (extra={sorted(colors - PALETTE)})")
    check(not any(w in txt.lower() for w in FORBIDDEN[:8]), "no forbidden palette words in built file")
    urls = set(re.findall(r"https?://[^\s'\"<>)]+", txt))
    allowed_urls = {"http://www.w3.org/2000/svg", "https://www.talif.sch.ir"}
    check(urls <= allowed_urls, f"external URLs in offline build = {sorted(urls)}")
    check("Content-Security-Policy" in txt, "CSP meta present")
    check("Vazirmatn Variable" in txt and "data:font/woff2;base64," in txt, "local Vazirmatn variable font embedded")
    size = len(txt.encode("utf-8"))
    check(size < 25 * 1024 * 1024, f"standalone HTML size = {size} bytes < 25 MiB")
    print(f"COUNT dist = {size} bytes, {len(colors)} palette colors, {len(urls)} allowed URL references")


def main() -> None:
    cmd = sys.argv[1] if len(sys.argv) > 1 else "all"
    table = {
        "features": audit_features, "images": audit_images, "heritage": audit_heritage,
        "lexicon": audit_lexicon, "usage": audit_usage,
        "content": audit_content, "dist": audit_dist,
    }
    if cmd == "all":
        for fn in table.values():
            fn()
    elif cmd in table:
        table[cmd]()
    else:
        print(f"unknown audit: {cmd}", file=sys.stderr)
        raise SystemExit(2)


if __name__ == "__main__":
    main()
