#!/usr/bin/env python3
"""Build the public static site from the verified AtaVision 88.0.0.11 HTML."""
import hashlib
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "delivery/AtaVision-88.0.0.11-Compact-Offline-Under25MB.html"
MANIFEST = ROOT / "delivery/manifest.json"
OUTPUT = ROOT / "index.html"

try:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
except (OSError, json.JSONDecodeError) as error:
    raise SystemExit(f"Cannot read the 88.0.0.11 release manifest: {error}")

source = SOURCE.read_bytes()
source_hash = hashlib.sha256(source).hexdigest()
if (
    manifest.get("buildPass") is not True
    or manifest.get("siteVersion") != "88.0.0.11"
    or manifest.get("output") != SOURCE.name
    or manifest.get("bytes") != len(source)
    or manifest.get("sha256") != source_hash
):
    raise SystemExit("The supplied standalone HTML does not match its release manifest.")

html = source.decode("utf-8")
if "drive.google.com/drive/folders/" in html:
    raise SystemExit("Public HTML must not expose owner-only Drive folders.")
if html.count("</head>") != 1 or "<!doctype html>" not in html[:256].lower():
    raise SystemExit("The supplied release is not one complete HTML document.")

seo = """  <meta name="atavision-release" content="88.0.0.11">
  <link rel="canonical" href="https://atavision.ir/">
  <link rel="alternate" hreflang="fa-IR" href="https://atavision.ir/">
  <link rel="alternate" hreflang="en" href="https://atavision.ir/en/">
  <link rel="alternate" hreflang="x-default" href="https://atavision.ir/">
"""
html, count = re.subn(r"</head>", seo + "</head>", html, count=1, flags=re.I)
if count != 1:
    raise SystemExit("Could not add canonical and hreflang metadata to the release HTML.")
OUTPUT.write_text(html, encoding="utf-8")
print(f"Built {OUTPUT.relative_to(ROOT)} from verified release {manifest['siteVersion']} ({len(source):,} source bytes, SHA-256 {source_hash}).")
