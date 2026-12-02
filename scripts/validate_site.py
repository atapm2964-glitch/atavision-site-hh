#!/usr/bin/env python3
"""Check required GitHub Pages files and report full-resolution asset availability."""
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
required = ("index.html", "CNAME", ".nojekyll")
missing = [name for name in required if not (ROOT / name).is_file()]
if missing:
    print("Missing required deployment files: " + ", ".join(missing), file=sys.stderr)
    raise SystemExit(1)

cname = (ROOT / "CNAME").read_text(encoding="utf-8").strip().lower()
if cname != "atavision.ir":
    print(f"CNAME must contain atavision.ir (found {cname!r}).", file=sys.stderr)
    raise SystemExit(1)

html = (ROOT / "index.html").read_text(encoding="utf-8", errors="replace")
if "<!doctype html>" not in html[:512].lower() or "</html>" not in html[-2048:].lower():
    print("index.html does not appear to be a complete HTML document.", file=sys.stderr)
    raise SystemExit(1)

print("Static deployment checks passed: index.html, CNAME, and .nojekyll are present.")
assets = ROOT / "art"
if not assets.is_dir():
    print("Notice: art/ is not present. On-demand full-resolution image assets will not be available.")
else:
    modules = list(assets.glob("*.js"))
    if len(modules) != 88:
        print(f"Notice: expected 88 art JavaScript modules; found {len(modules)}.")
    else:
        print("All 88 on-demand art modules are present.")
