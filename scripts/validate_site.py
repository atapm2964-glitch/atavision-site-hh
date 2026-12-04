#!/usr/bin/env python3
"""Validate the AtaVision 88.0.0.3 standalone release for GitHub Pages."""
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SITE_URL = "https://atavision.ir/"
SITEMAP_URL = "https://atavision.ir/sitemap.xml"
EXPECTED_FILES = {
    "android": "1VbUhtgcnAlP140LE-K_XW9uBvAciEKdo",
    "iphone_pwa": "1C_GSPHH7cnHCTP4lSftDaY-RjxhZZ8Kl",
    "iphone_native": "1vxAXTuLe93Y-PHnIBdGpev0irVzf7U3l",
    "windows": "1x2z_dZ17h6G3-vQT36Ph-XB5tWe0mLmA",
}

required = ("index.html", "CNAME", ".nojekyll", "robots.txt", "sitemap.xml")
missing = [name for name in required if not (ROOT / name).is_file()]
if missing:
    print("Missing required deployment files: " + ", ".join(missing), file=sys.stderr)
    raise SystemExit(1)

if (ROOT / "CNAME").read_text(encoding="utf-8").strip().lower() != "atavision.ir":
    print("CNAME must contain atavision.ir.", file=sys.stderr)
    raise SystemExit(1)

html = (ROOT / "index.html").read_text(encoding="utf-8", errors="replace")
if "<!doctype html>" not in html[:512].lower() or "</html>" not in html[-2048:].lower():
    print("index.html does not appear to be a complete HTML document.", file=sys.stderr)
    raise SystemExit(1)
if "88.0.0.3" not in html:
    print("index.html does not identify release 88.0.0.3.", file=sys.stderr)
    raise SystemExit(1)
if "/api/" in html:
    print("The standalone page references a server API and is not ready for Pages-only hosting.", file=sys.stderr)
    raise SystemExit(1)
if any(color not in html.lower() for color in ("#f1f2f8", "#171a22", "#40e0d0", "#0d101a", "#7ae6da")):
    print("index.html is missing the verified light/dark theme-match palette.", file=sys.stderr)
    raise SystemExit(1)
if not re.search(r'<link\s+rel="canonical"\s+href="https://atavision\.ir/"\s*>', html, re.I):
    print("index.html must declare https://atavision.ir/ as its canonical URL.", file=sys.stderr)
    raise SystemExit(1)

config = re.search(r"window\.ATAVISION_RELEASES=(\{.*?\});", html)
ids = re.search(r"const VERIFIED_DRIVE_FILES=(\{.*?\});", html)
if not config or not ids:
    print("The release metadata or fixed Drive file-ID map is missing.", file=sys.stderr)
    raise SystemExit(1)
releases = json.loads(config.group(1))
file_ids = json.loads(ids.group(1))
if file_ids != EXPECTED_FILES or set(releases) != set(EXPECTED_FILES):
    print("The four device downloads do not match the authorized 88.0.0.3 release files.", file=sys.stderr)
    raise SystemExit(1)

class ReleaseLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = {}

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        key = attrs.get("data-release")
        if tag == "a" and key:
            if key in self.links:
                self.links[key] = None
            else:
                self.links[key] = attrs.get("href")

links = ReleaseLinks()
links.feed(html)
expected_keys = set(EXPECTED_FILES) | {"html"}
if set(links.links) != expected_keys:
    print("The page must provide one self-contained HTML download and four device downloads.", file=sys.stderr)
    raise SystemExit(1)
for key, file_id in EXPECTED_FILES.items():
    direct = f"https://drive.google.com/uc?export=download&id={file_id}"
    if links.links[key] != direct or releases[key].get("href") != direct:
        print(f"The {key} link must statically use its verified direct-download URL.", file=sys.stderr)
        raise SystemExit(1)
if links.links["html"] != "./index.html":
    print("The standalone HTML download must point to the current site file.", file=sys.stderr)
    raise SystemExit(1)

robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
if f"Sitemap: {SITEMAP_URL}" not in robots:
    print(f"robots.txt must point to {SITEMAP_URL}.", file=sys.stderr)
    raise SystemExit(1)
try:
    sitemap = ET.parse(ROOT / "sitemap.xml").getroot()
except ET.ParseError as error:
    print(f"sitemap.xml is not valid XML: {error}.", file=sys.stderr)
    raise SystemExit(1)
ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
locations = [node.text for node in sitemap.findall("sm:url/sm:loc", ns)]
if sitemap.tag != "{http://www.sitemaps.org/schemas/sitemap/0.9}urlset" or locations != [SITE_URL]:
    print("sitemap.xml must list the canonical single-page site URL exactly once.", file=sys.stderr)
    raise SystemExit(1)

print("Static deployment checks passed: AtaVision 88.0.0.3, canonical metadata, robots.txt, and sitemap.xml.")
print("Four authorized device packages use statically configured direct-download links.")
