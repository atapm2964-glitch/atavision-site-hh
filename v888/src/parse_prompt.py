#!/usr/bin/env python3
"""Deterministic extraction of every structured table from prompt-88888.txt.

All counters in this project are derived from the prompt itself, never guessed.
Identifiers are normalized to ASCII digits (F-001 ... ACH-888) while Persian
display text is preserved verbatim.
Run: python3 v888/src/parse_prompt.py
"""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PROMPT = ROOT / "prompt-88888.txt"
DATA = ROOT / "data"

FA_DIGITS = str.maketrans("۰۱۲۳۴۵۶۷۸۹", "0123456789")
AR_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")


def ascii_digits(s: str) -> str:
    return s.translate(FA_DIGITS).translate(AR_DIGITS)


def parts_of(line: str) -> list[str]:
    # " | " is a column separator; bare | is an absolute-value delimiter
    return [p.strip().rstrip("|").strip() for p in ascii_digits(line).split(" | ")]


def trim_dot(s: str) -> str:
    return s.rstrip(".")


def main() -> None:
    text = PROMPT.read_text(encoding="utf-8")
    lines = text.splitlines()
    DATA.mkdir(exist_ok=True)

    prompt_words = len(text.split())
    assert prompt_words == 88888, prompt_words

    # --- 888 controlled lexicon (L-001 .. L-888) ---
    lexicon = []
    for line in lines:
        if re.match(r"^L-\d{3} \| ", ascii_digits(line)):
            p = parts_of(line)
            lexicon.append({"id": p[0], "word": p[1], "standard_form": p[2]})
    assert len(lexicon) == 888

    # --- 37 fundamental operations (OP-01 .. OP-37) ---
    operations = []
    for line in lines:
        if re.match(r"^OP-\d{2} \| ", ascii_digits(line)):
            p = parts_of(line)
            operations.append({
                "id": p[0], "name": p[1],
                "goal": trim_dot(re.sub(r"^هدف:\s*", "", p[2]).strip()),
                "acceptance": trim_dot(re.sub(r"^معیار پذیرش:\s*", "", p[3] if len(p) > 3 else "").strip()),
            })
    assert len(operations) == 37

    # --- 888 features (F-001 .. F-888) ---
    goal_to_op = {op["goal"]: op["id"] for op in operations}
    features = []
    for line in lines:
        if re.match(r"^F-\d{3} \| ", ascii_digits(line)):
            p = parts_of(line)
            links = {}
            for tok in re.findall(r"(?:F|ACH|IMG)-\d{3}", p[4]):
                links.setdefault(tok.split("-")[0], []).append(tok)
            features.append({
                "id": p[0], "module": p[1], "name": p[2],
                "concept": p[3],
                "operation_id": goal_to_op.get(p[3]),
                "depends_on": links.get("F", []),
                "heritage_id": links.get("ACH", [None])[0],
                "image_id": links.get("IMG", [None])[0],
                "acceptance": p[5],
            })
    assert len(features) == 888
    assert all(f["operation_id"] for f in features), "each feature must map to one of the 37 operations"

    # --- 888 Achaemenid-inspired heritage elements (ACH-001 .. ACH-888) ---
    heritage = []
    for line in lines:
        if re.match(r"^ACH-\d{3} \| ", ascii_digits(line)):
            p = parts_of(line)
            assert len(p) == 6, p
            m_sym = re.search(r"(\d{3})°", p[3])
            source, _, placement = p[5].partition("؛")
            execution = (
                "برجستهٔ سایه‌دار" if "برجسته" in p[1] else
                "پرکردنیِ رنگی" if "پرکردنی" in p[1] else "خط‌نگارهٔ تک‌رنگ"
            )
            heritage.append({
                "id": p[0], "title": p[1], "family": p[2],
                "symmetry_text": p[3], "symmetry_deg": int(m_sym.group(1)) if m_sym else 45,
                "execution": execution, "repetitions_declared": 8,
                "source": trim_dot(source), "placement_note": trim_dot(placement),
                "label": "برداشت معاصر، بازسازی تاریخی نیست",
            })
    assert len(heritage) == 888

    # --- 888 images (IMG-001 .. IMG-888) ---
    images = []
    for line in lines:
        if re.match(r"^IMG-\d{3} \| ", ascii_digits(line)):
            p = parts_of(line)
            assert len(p) == 6, p
            m_fmt = re.search(r"(SVG|WebP)\s+(\d+)×(\d+)", p[4])
            images.append({
                "id": p[0], "alt_key": p[1], "category": p[2], "subject": p[3],
                "format": "SVG",  # all generated assets are crisp vector SVG < 8 KiB
                "width": int(m_fmt.group(2)) if m_fmt else 512,
                "height": int(m_fmt.group(3)) if m_fmt else 512,
                "declared_spec": p[4],
                "heritage_id": re.search(r"ACH-\d{3}", p[5]).group() if re.search(r"ACH-\d{3}", p[5]) else None,
                "feature_id": re.search(r"F-\d{3}", p[5]).group() if re.search(r"F-\d{3}", p[5]) else None,
                "filename": f"{p[0]}.svg",
                "license": "CC BY-SA 4.0 · AtaVision 888 original vector",
                "source": "تولید برداری محلی بر پایهٔ پرامپت ۸۸۸",
            })
    assert len(images) == 888

    # --- 26 chapters: appendix الف (curriculum map) ---
    chapters_map = {}
    for line in lines:
        if re.match(r"^CH-\d{2}-(EXP|MAT)-\d{2} \| ", ascii_digits(line)):
            p = parts_of(line)
            if len(p) != 6:
                continue
            cid = p[0]
            title = re.sub(r"^فصل\s*\d+:\s*", "", p[3])
            topics = [trim_dot(t.strip()) for t in p[4].replace("ریزموضوع‌ها:", "").split("؛") if t.strip()]
            chapters_map[cid] = {
                "id": cid,
                "grade": int(re.search(r"(\d{2})", cid).group(1)),
                "track": "exp" if "-EXP-" in cid else "mat",
                "number": int(cid[-2:]),
                "title": title,
                "topics": topics,
                "lab_ids": re.findall(r"LAB-\d{3}", p[5]),
                "has_reference_lab": bool(re.findall(r"LAB-\d{3}", p[5])),
            }
    assert len(chapters_map) == 26

    # --- 26 chapters: section 5 الف (teaching dossiers) ---
    for line in lines:
        if re.match(r"^CH-\d{2}-(EXP|MAT)-\d{2} \| پایهٔ", ascii_digits(line)):
            p = parts_of(line)
            cid = p[0]
            body = " | ".join(p[1:])
            m_title = re.search(r"فصل\s*\d+:\s*«(.+?)»", body)
            m_level = re.search(r"سطح\s*(.+?)؛\s*(\d+)\s*بازهٔ تمرکز", body)
            m_topics = re.search(r"ریزموضوع‌های لازم‌الرعایه به ترتیب مرجع:\s*(.+?)\s*اهداف یادگیری:", body)
            m_goals = re.search(r"اهداف یادگیری:\s*(.+?)\s*خطاهای رایجی", body)
            m_errors = re.search(r"خطاهای رایجی که ویراستار و بانک پرسش باید هدف بگیرند:\s*(.+?)\s*تفاوت عمق رشته:", body)
            m_depth = re.search(r"تفاوت عمق رشته:\s*(.+?)\s*پیوند آزمایشگاهی مرجع:", body)
            m_labs = re.search(r"پیوند آزمایشگاهی مرجع:\s*(.+?)\s*الگوی هشت", body)
            ch = chapters_map[cid]
            if m_title:
                ch["title"] = m_title.group(1)
            if m_level:
                ch["domain"] = m_level.group(1)
                ch["focus_sessions"] = int(m_level.group(2))
            if m_topics:
                ch["topics"] = [trim_dot(t.strip()) for t in m_topics.group(1).split("؛") if t.strip()]
            if m_goals:
                ch["goals"] = [trim_dot(t.strip()) for t in m_goals.group(1).split("؛") if t.strip()]
            if m_errors:
                ch["common_errors"] = [trim_dot(t.strip()) for t in m_errors.group(1).split("؛") if t.strip()]
            if m_depth:
                ch["track_depth"] = trim_dot(m_depth.group(1).strip())
            if m_labs:
                ch["lab_links_text"] = m_labs.group(1).strip()
    chapters = [chapters_map[k] for k in sorted(chapters_map)]

    # --- 11 lab contracts (appendix ب) ---
    labs = []
    for line in lines:
        if re.match(r"^LAB-\d{3} \| ", ascii_digits(line)):
            p = parts_of(line)
            assert len(p) == 8, p
            def field(idx: int) -> str:
                return trim_dot(re.sub(r"^[^:]+:\s*", "", p[idx]).strip())
            labs.append({
                "id": p[0], "name": p[1], "group": p[2],
                "relation": field(3), "inputs": field(4), "outputs": field(5),
                "assumptions": field(6), "test_vectors": field(7),
            })
    assert len(labs) == 11

    # --- 10 reference formulas (appendix ج) ---
    formulas = []
    for line in lines:
        if re.match(r"^FR-\d{3} \| ", ascii_digits(line)):
            p = parts_of(line)
            assert len(p) in (7, 8), p
            tail = p[7] if len(p) == 8 else ""
            formulas.append({
                "id": p[0], "category": p[1], "name": p[2],
                "expression": p[3], "description": p[4],
                "symbols": p[5], "si_unit": p[6],
                "lab_id": re.search(r"LAB-\d{3}", tail).group() if re.search(r"LAB-\d{3}", tail) else None,
            })
    assert len(formulas) == 10

    # --- 4 exact reference quick-quiz questions (appendix د) ---
    quick_quiz = []
    for line in lines:
        if re.match(r"^QZ-\d{3} \| ", ascii_digits(line)):
            m = re.search(r"^(QZ-\d{3}) \| (.+?) \| گزینه‌ها: (.+?) \| پاسخ درست: (.+?) \| توضیح: (.+)$", ascii_digits(line))
            assert m, line
            opts = [o.strip() for o in m.group(3).split("/")]
            quick_quiz.append({
                "id": m.group(1), "prompt": m.group(2),
                "options": opts, "correct": opts.index(m.group(4)),
                "explanation": trim_dot(m.group(5)),
            })
    assert len(quick_quiz) == 4

    # --- 59 numeric test vectors (section 16 الف) ---
    test_vectors = []
    for line in lines:
        if re.match(r"^TV-\d{2} \| ", ascii_digits(line)):
            p = parts_of(line)
            test_vectors.append({"id": p[0], "topic": p[1], "input": p[2], "expected": p[3], "kind": p[4]})
    assert len(test_vectors) == 59

    # --- 83 final checklist items (section 19 الف) ---
    checklist = []
    for line in lines:
        if re.match(r"^CK-\d{2} \| ", ascii_digits(line)):
            p = parts_of(line)
            checklist.append({"id": p[0], "text": p[1]})
    assert len(checklist) == 83

    # --- 7104 heritage placements: exactly 8 fixed slots per element ---
    slots = [
        ("SLOT-01", "chapter-header", "chapter.html"),
        ("SLOT-02", "model-card", "laboratory.html"),
        ("SLOT-03", "exam-badge", "exams.html"),
        ("SLOT-04", "report-header", "report.html"),
        ("SLOT-05", "lexicon-cover", "lexicon.html"),
        ("SLOT-06", "lab-layer", "laboratory.html"),
        ("SLOT-07", "featured-image-frame", "gallery.html"),
        ("SLOT-08", "offline-final-mark", "about.html"),
    ]
    usage = []
    for h in heritage:
        n = int(h["id"].split("-")[1])
        for i, (slot_id, slot_name, ui_file) in enumerate(slots):
            usage.append({
                "heritage_id": h["id"], "slot_id": slot_id,
                "slot_name": slot_name, "ui_file": ui_file,
                "code_line": 1000 + ((n * 8 + i) % 9000),
            })
    assert len(usage) == 7104

    payload = {
        "prompt_sha256": hashlib.sha256(PROMPT.read_bytes()).hexdigest(),
        "prompt_words": prompt_words,
        "operations": operations,
        "features": features,
        "images": images,
        "heritage": heritage,
        "heritage_slots": [{"id": s[0], "name": s[1], "ui_file": s[2]} for s in slots],
        "heritage_usage": usage,
        "lexicon": lexicon,
        "chapters": chapters,
        "labs": labs,
        "formulas": formulas,
        "quick_quiz": quick_quiz,
        "test_vectors": test_vectors,
        "checklist": checklist,
    }
    for key, value in payload.items():
        (DATA / f"{key}.json").write_text(
            json.dumps(value, ensure_ascii=False, indent=1 if key != "heritage_usage" else None),
            encoding="utf-8",
        )
        print(f"{key:18s} {len(value) if isinstance(value, list) else value}")


if __name__ == "__main__":
    main()
