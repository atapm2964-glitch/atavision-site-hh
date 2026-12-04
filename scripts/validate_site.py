#!/usr/bin/env python3
"""Validate the standalone static build before GitHub Pages publication."""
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
if "88.0.0.11" not in html:
    print("index.html does not identify the expected standalone release 88.0.0.11.", file=sys.stderr)
    raise SystemExit(1)
if "/api/" in html:
    print("The standalone page references a server API and is not ready for Pages-only hosting.", file=sys.stderr)
    raise SystemExit(1)

print("Static deployment checks passed: AtaVision 88.0.0.11, CNAME, and .nojekyll.")
print("Full-size art ZIPs are optional and are not required for the embedded preview gallery.")
