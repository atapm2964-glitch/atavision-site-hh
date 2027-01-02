#!/usr/bin/env python3
"""Generate 888 unique heritage SVG motifs and 888 unique educational SVG images.

Palette: strictly the 8 Arctic Navy tokens (section 21). No cream/gold/purple.
Every SVG is standalone, offline, crisp at any resolution, < 8192 bytes, and
carries a Persian title/desc (used as accessible alt text).
Run: python3 v888/src/generate_assets.py
"""
from __future__ import annotations

import hashlib
import json
import math
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
HERITAGE_DIR = ROOT / "assets" / "heritage"
IMAGES_DIR = ROOT / "assets" / "images"

PALETTE = [
    "#0B1424", "#14263D", "#203A56", "#3F6383",
    "#6F91B3", "#526174", "#E2E9F0", "#F7F9FC",
]
NAVY, MIDNIGHT, DEEP, STEEL, POLAR, GRAPHITE, MIST, SNOW = PALETTE


def esc(s: str) -> str:
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")


def wrap_svg(body: str, title: str, desc: str, w: int = 128, h: int = 128) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
        f'width="{w}" height="{h}" role="img" aria-label="{esc(title)}">'
        f'<title>{esc(title)}</title><desc>{esc(desc)}</desc>'
        f'{body}</svg>'
    )


# ---------------------------------------------------------------------------
# 888 Achaemenid-inspired contemporary vector motifs
# ---------------------------------------------------------------------------

def motif_body(family: str, deg: int, idx: int, style: str) -> str:
    rng = random.Random(888000 + idx)
    n = max(4, deg // 45) if deg <= 360 else 8
    n = min(16, n)
    col = STEEL if idx % 3 else POLAR
    fill = f'fill="{col}" fill-opacity="{0.10 if style == "پرکردنیِ رنگی" else 0.04}"' if style != "خط‌نگارهٔ تک‌رنگ" else 'fill="none"'
    stroke = f'stroke="{col}" stroke-width="{1.4 + (idx % 4) * 0.25}" stroke-linejoin="round" stroke-linecap="round"'
    emboss = (
        f'<g transform="translate(1.5,1.5)" opacity="0.28" stroke="{STEEL}" fill="none" stroke-width="1">'
        f'<circle cx="64" cy="64" r="{44 + idx % 6}"/></g>'
        if style == "برجستهٔ سایه‌دار" else ""
    )
    petals = []
    if "پرسپولیس" in family or "گلبرگ" in family:
        r_out = 42 + (idx % 7)
        r_in = 16 + (idx % 5)
        for k in range(n):
            a = 2 * math.pi * k / n + (idx % 8) * math.pi / 16
            x1, y1 = 64 + r_in * math.cos(a), 64 + r_in * math.sin(a)
            x2, y2 = 64 + r_out * math.cos(a), 64 + r_out * math.sin(a)
            px, py = -math.sin(a) * (7 + idx % 4), math.cos(a) * (7 + idx % 4)
            mx, my = 64 + (r_in + r_out) * 0.62 * math.cos(a), 64 + (r_in + r_out) * 0.62 * math.sin(a)
            petals.append(
                f'<path d="M{x1:.1f} {y1:.1f} Q{mx+px:.1f} {my+py:.1f} {x2:.1f} {y2:.1f} '
                f'Q{mx-px:.1f} {my-py:.1f} {x1:.1f} {y1:.1f} Z" {fill} {stroke}/>'
            )
        rings = "".join(
            f'<circle cx="64" cy="64" r="{r}" fill="none" {stroke} stroke-opacity="0.6"/>'
            for r in (10 + idx % 4, 24 + idx % 5)
        )
        if "پرسپولیس" in family:
            base = (
                f'<path d="M42 112h44l-4-10H46zM48 102V82h32v20M50 82l14-10 14 10" {fill} {stroke}/>'
                f'<path d="M52 90h24M52 96h24" {stroke} stroke-opacity="0.5" fill="none"/>'
            )
        else:
            base = rings
        body = emboss + "".join(petals) + base + rings
    elif "پاسارگاد" in family:
        steps = 3 + idx % 4
        lines = []
        for k in range(steps):
            y = 38 + k * (11 + idx % 3)
            inset = k * (7 + idx % 3)
            lines.append(f'<path d="M{20+inset} {y}h{88-2*inset}v9H{20+inset}z" {fill} {stroke}/>')
        lines.append(f'<path d="M56 30V18h16v12M52 18h24" {stroke} fill="none"/>')
        lines.append(f'<path d="M14 112h100" {stroke} stroke-opacity="0.6" fill="none"/>')
        body = emboss + "".join(lines)
    elif "کتیبه" in family or "مهر" in family:
        lines = [f'<rect x="22" y="22" width="84" height="84" rx="3" {fill} {stroke}/>',
                 f'<rect x="29" y="29" width="70" height="70" rx="2" {stroke} fill="none" stroke-opacity="0.6"/>']
        rows = 3 + idx % 3
        for r in range(rows):
            y = 40 + r * (46 // rows)
            x = 36
            while x < 88:
                ln = 4 + rng.randint(0, 7)
                wedge = f'M{x} {y}l{ln} 0 -{ln//2+1} 5z'
                lines.append(f'<path d="{wedge}" {fill} {stroke}/>')
                x += ln + 4
        body = emboss + "".join(lines)
    elif "باغ" in family or "شبکه" in family:
        q = 26 + idx % 5
        lines = [f'<rect x="16" y="16" width="96" height="96" {fill} {stroke}/>',
                 f'<path d="M64 16v96M16 64h96" {stroke} fill="none"/>',
                 f'<path d="M16 16l48 48 48-48M16 112l48-48 48 48" {stroke} fill="none" stroke-opacity="0.55"/>']
        for cx, cy in ((64, 64), (16 + q // 2, 16 + q // 2), (112 - q // 2, 112 - q // 2)):
            lines.append(f'<circle cx="{cx}" cy="{cy}" r="{5 + idx % 4}" {fill} {stroke}/>')
        body = emboss + "".join(lines)
    elif "جانورپیکر" in family:
        horn = f'M38 46Q34 28 48 30Q54 31 52 44' if "گاو" in family else f'M40 42Q48 24 62 30Q56 36 52 44'
        lines = [
            f'<path d="{horn} M42 44Q64 34 84 46L94 62 82 72 84 96H72V78H52V96H40L42 70 30 62Z" {fill} {stroke}/>',
            f'<circle cx="52" cy="50" r="2.2" fill="{col}"/>',
            f'<path d="M24 108h80M34 20h60" {stroke} fill="none" stroke-opacity="0.55"/>',
        ]
        body = emboss + "".join(lines)
    elif "آب" in family or "رصد" in family:
        lines = []
        for r in range(2, 5 + idx % 2):
            lines.append(f'<circle cx="64" cy="60" r="{r*11}" fill="none" {stroke} stroke-opacity="0.65"/>')
        for k in range(3 + idx % 3):
            y = 92 + k * 7
            lines.append(f'<path d="M14 {y}q12 -6 25 0t25 0t25 0t25 0" fill="none" {stroke} stroke-opacity="0.8"/>')
        lines.append(f'<path d="M64 14v10M64 96v8" {stroke} fill="none"/>')
        body = emboss + "".join(lines)
    else:  # افق و کوهستان
        lines = []
        for layer in range(2 + idx % 3):
            base_y = 62 + layer * 12
            amp = 18 - layer * 3
            peak = 40 + (idx + layer * 7) % 18
            lines.append(
                f'<path d="M8 {base_y+20} L{peak} {base_y-amp} L{peak+18} {base_y-4} '
                f'L{peak+38} {base_y-amp-4} L120 {base_y+20}Z" {fill} {stroke} stroke-opacity="{0.9-layer*0.2}"/>'
            )
        lines.append(f'<path d="M8 112h112" {stroke} fill="none"/>')
        body = emboss + "".join(lines)
    return body


def build_heritage() -> None:
    items = json.loads((DATA / "heritage.json").read_text(encoding="utf-8"))
    HERITAGE_DIR.mkdir(parents=True, exist_ok=True)
    seen = set()
    for item in items:
        idx = int(item["id"].split("-")[1])
        body = motif_body(item["family"], item["symmetry_deg"], idx, item["execution"])
        desc = f'{item["title"]} · {item["family"]} · {item["symmetry_text"]} · منبع: {item["source"]} · {item["label"]}'
        svg = wrap_svg(f'<g style="color:{STEEL}">{body}</g>', item["title"], desc)
        assert len(svg.encode("utf-8")) < 8192, item["id"]
        h = hashlib.sha256(svg.encode("utf-8")).hexdigest()
        assert h not in seen, f"duplicate heritage {item['id']}"
        seen.add(h)
        item["file"] = f"assets/heritage/{item['id']}.svg"
        item["bytes"] = len(svg.encode("utf-8"))
        item["sha256"] = h
        (HERITAGE_DIR / f"{item['id']}.svg").write_text(svg, encoding="utf-8")
    assert len(seen) == 888
    (DATA / "heritage.json").write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")


# ---------------------------------------------------------------------------
# 888 educational vector diagrams
# ---------------------------------------------------------------------------

def diagram_body(idx: int, category: str, subject: str, ach_id: str) -> str:
    rng = random.Random(8880000 + idx)
    col, col2, col3 = STEEL, POLAR, DEEP
    kind = (
        0 if subject.startswith("نمودار") else
        1 if subject.startswith("تصویرسازی") else
        2
    )
    # 24 category families shift the geometric archetype for visual variety
    cat_idx = [
        "فصل پایهٔ 10 · علوم تجربی", "فصل پایهٔ 10 · ریاضی‌فیزیک",
        "فصل پایهٔ 11 · علوم تجربی", "فصل پایهٔ 11 · ریاضی‌فیزیک",
        "فصل پایهٔ 12 · علوم تجربی", "فصل پایهٔ 12 · ریاضی‌فیزیک",
        "آزمایشگاه چگالی و شناوری", "آزمایشگاه کولن", "آزمایشگاه نیوتون",
        "آزمایشگاه پرتابه", "آزمایشگاه موج و آونگ", "آزمایشگاه برق و نور",
        "فرمول‌ها و نمادها", "آزمون و کارنامه", "داشبورد و گام‌های مطالعه",
        "جست‌وجو و تنظیمات", "دریافت و یکپارچگی", "میراث و هویت بصری",
        "ترمودینامیک و گرما", "الکتریسیتهٔ ساکن", "مغناطیس و القا",
        "اتم و هسته", "نمودارها و اندازه‌گیری", "رابط و اجزای هویتی",
    ].index(category)
    archetype = (cat_idx + kind * 8 + idx) % 12
    parts = [f'<rect x="0" y="0" width="512" height="512" fill="{SNOW}"/>',
             f'<rect x="12" y="12" width="488" height="488" rx="18" fill="none" stroke="{MIST}" stroke-width="3"/>',
             f'<path d="M36 76h440" stroke="{MIST}" stroke-width="2"/>']
    # A small contemporary Achaemenid-inspired corner frame, never an archaeological replica
    parts.append(f'<path d="M36 48l12-12 12 12-12 12zM464 48l-12-12-12 12 12 12z" fill="none" stroke="{col}" stroke-opacity="0.7"/>')
    if archetype in (0, 1, 2):  # Cartesian graph with axes and unit ticks
        parts.append(f'<path d="M70 390V120M70 390H442" stroke="{col3}" stroke-width="3" fill="none"/>')
        parts.append(f'<path d="M70 120l-7 14h14zM442 390l-14-7v14z" fill="{col3}"/>')
        fn = archetype
        pts = []
        for k in range(32):
            x = 78 + k * 11.2
            t = k / 31
            y = 380 - (120 * (t if fn == 0 else t * t if fn == 1 else math.sin(t * math.pi * (1 + idx % 3)) ** 2))
            pts.append(f"{x:.1f},{y:.1f}")
        parts.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="{col}" stroke-width="4" stroke-linecap="round"/>')
        for k in range(5):
            gx = 100 + k * 78
            parts.append(f'<path d="M{gx} 386v8" stroke="{col3}" stroke-width="2"/>')
            parts.append(f'<path d="M64 {360-k*58}h8" stroke="{col3}" stroke-width="2"/>')
        parts.append(f'<circle cx="{100 + (idx % 4) * 78}" cy="{300 - (idx % 3) * 45}" r="6" fill="{col2}"/>')
    elif archetype in (3, 4):  # vectors and force decomposition
        ox, oy = 150, 330
        ln = 140 + idx % 60
        ang = math.radians(20 + idx % 50)
        ex, ey = ox + ln * math.cos(ang), oy - ln * math.sin(ang)
        parts.append(f'<path d="M60 390h390" stroke="{col3}" stroke-width="2"/>')
        parts.append(f'<path d="M{ox} {oy}L{ex:.1f} {ey:.1f}" stroke="{col}" stroke-width="4" fill="none"/>')
        parts.append(f'<path d="M{ex:.1f} {ey:.1f}l-14 2 6 12z" fill="{col}"/>')
        parts.append(f'<path d="M{ox} {oy}H{ex:.1f}V{ey:.1f}" stroke="{col2}" stroke-width="2" stroke-dasharray="6 5" fill="none"/>')
        parts.append(f'<circle cx="{ox}" cy="{oy}" r="8" fill="{col3}"/>')
        if archetype == 4:
            parts.append(f'<circle cx="{ex:.1f}" cy="{ey:.1f}" r="28" fill="none" stroke="{col2}" stroke-width="2" stroke-opacity="0.6"/>')
    elif archetype in (5, 6):  # periodic / standing wave with wavelength markers
        amp = 42 + idx % 24
        cycles = 2 + idx % 3
        pts = [f"{60 + k * 7:.1f},{265 - amp * math.sin(2 * math.pi * cycles * k / 56):.1f}" for k in range(57)]
        parts.append(f'<path d="M50 265H462" stroke="{col3}" stroke-width="2" stroke-dasharray="8 6"/>')
        parts.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="{col}" stroke-width="4"/>')
        parts.append(f'<path d="M80 340h{140 + idx % 90}" stroke="{col2}" stroke-width="3"/>')
        parts.append(f'<path d="M80 332v16M{220 + idx % 90} 332v16" stroke="{col2}" stroke-width="3"/>')
    elif archetype in (7, 8):  # circuit / field line schematic
        parts.append(f'<rect x="90" y="140" width="330" height="220" rx="12" fill="none" stroke="{col}" stroke-width="3"/>')
        parts.append(f'<path d="M90 250H170M330 250h90" stroke="{col3}" stroke-width="3"/>')
        parts.append(f'<path d="M170 214v72M178 214v72" stroke="{col2}" stroke-width="7"/>')
        parts.append(f'<circle cx="250" cy="250" r="{22 + idx % 12}" fill="{MIST}" stroke="{col}" stroke-width="3"/>')
        for k in range(4):
            y = 170 + k * 52
            parts.append(f'<path d="M200 {y}q50 -22 100 0" fill="none" stroke="{col2}" stroke-width="2" stroke-opacity="0.7"/>')
    elif archetype in (9, 10):  # geometric / orbital / atomic diagram
        cx, cy = 256, 265
        for k in range(2 + idx % 3):
            rx, ry = 70 + k * 38, 38 + k * 22
            rot = (idx * 17 + k * 45) % 180
            parts.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" transform="rotate({rot} {cx} {cy})" fill="none" stroke="{col}" stroke-width="2.5" stroke-opacity="{0.9-k*0.15}"/>')
        parts.append(f'<circle cx="{cx}" cy="{cy}" r="{12 + idx % 8}" fill="{col3}"/>')
        for k in range(3 + idx % 4):
            a = 2 * math.pi * k / (3 + idx % 4)
            parts.append(f'<circle cx="{cx + 110*math.cos(a):.1f}" cy="{cy + 110*math.sin(a):.1f}" r="5" fill="{col2}"/>')
    else:  # hierarchical bars / dashboard / report
        for k in range(6):
            w = 60 + rng.randint(30, 290)
            y = 120 + k * 44
            parts.append(f'<rect x="90" y="{y}" width="{w}" height="22" rx="6" fill="{col if k % 2 == 0 else col2}" fill-opacity="{0.85 if k % 2 == 0 else 0.45}"/>')
        parts.append(f'<path d="M90 400h330" stroke="{col3}" stroke-width="2"/>')
    # Footer rule with a unique deterministic fingerprint (no distorted Persian text inside the SVG)
    parts.append(f'<path d="M36 452h440" stroke="{MIST}" stroke-width="2"/>')
    parts.append(f'<circle cx="{60 + (idx % 20) * 20}" cy="470" r="4" fill="{col}"/>')
    return "".join(parts)


def build_images() -> None:
    items = json.loads((DATA / "images.json").read_text(encoding="utf-8"))
    IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    seen = set()
    for item in items:
        idx = int(item["id"].split("-")[1])
        body = diagram_body(idx, item["category"], item["subject"], item["heritage_id"])
        alt = f'{item["subject"]} — {item["category"]}'
        desc = f'نمودار یا شماتیک آموزشی فیزیک: {alt}. طراحی برداری محلی و برداشت معاصر.'
        svg = wrap_svg(body, alt, desc, 512, 512)
        assert len(svg.encode("utf-8")) < 8192, item["id"]
        h = hashlib.sha256(svg.encode("utf-8")).hexdigest()
        assert h not in seen, f"duplicate image {item['id']}"
        seen.add(h)
        item["file"] = f"assets/images/{item['id']}.svg"
        item["bytes"] = len(svg.encode("utf-8"))
        item["sha256"] = h
        item["alt_fa"] = alt
        item["alt_en"] = "Physics educational diagram: " + item["id"]
        (IMAGES_DIR / f"{item['id']}.svg").write_text(svg, encoding="utf-8")
    assert len(seen) == 888
    (DATA / "images.json").write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")


def main() -> None:
    build_heritage()
    build_images()
    hb = sum(p.stat().st_size for p in HERITAGE_DIR.glob("*.svg"))
    ib = sum(p.stat().st_size for p in IMAGES_DIR.glob("*.svg"))
    print(f"heritage: 888 unique SVG, {hb} bytes total, max {max(p.stat().st_size for p in HERITAGE_DIR.glob('*.svg'))}")
    print(f"images:   888 unique SVG, {ib} bytes total, max {max(p.stat().st_size for p in IMAGES_DIR.glob('*.svg'))}")


if __name__ == "__main__":
    main()
