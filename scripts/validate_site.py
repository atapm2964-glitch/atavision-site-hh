#!/usr/bin/env python3
"""Validate the bilingual AtaVision static site and release downloads."""
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SITE_URL = "https://atavision.ir/"
EN_URL = SITE_URL + "en/"
SITEMAP_URL = SITE_URL + "sitemap.xml"
EXPECTED_FILES = {
    "android": "1VbUhtgcnAlP140LE-K_XW9uBvAciEKdo",
    "iphone_pwa": "1wXgZhNMnAMqcA733nZKvxtW6_8vwB3nu",
    "iphone_native": "1vxAXTuLe93Y-PHnIBdGpev0irVzf7U3l",
    "windows": "1x2z_dZ17h6G3-vQT36Ph-XB5tWe0mLmA",
}
REQUIRED_FILES = ("index.html", "en/index.html", "CNAME", ".nojekyll", "robots.txt", "sitemap.xml")
missing = [name for name in REQUIRED_FILES if not (ROOT / name).is_file()]
if missing:
    print("Missing required deployment files: " + ", ".join(missing), file=sys.stderr)
    raise SystemExit(1)
if (ROOT / "CNAME").read_text(encoding="utf-8").strip().lower() != "atavision.ir":
    print("CNAME must contain atavision.ir.", file=sys.stderr)
    raise SystemExit(1)

class DocumentAudit(HTMLParser):
    def __init__(self):
        super().__init__()
        self.lang = None
        self.title = ""
        self.in_title = False
        self.descriptions = []
        self.canonicals = []
        self.alternates = {}
        self.images = []
        self.headings = []
        self.current_heading = None
        self.ld_json = []
        self.script_type = None
        self.script_text = ""
        self.release_links = {}
        self.english_switch = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "html":
            self.lang = attrs.get("lang")
        elif tag == "title":
            self.in_title = True
        elif tag == "meta" and attrs.get("name", "").lower() == "description":
            self.descriptions.append(attrs.get("content", ""))
        elif tag == "link" and attrs.get("rel", "").lower() == "canonical":
            self.canonicals.append(attrs.get("href", ""))
        elif tag == "link" and attrs.get("rel", "").lower() == "alternate" and attrs.get("hreflang"):
            self.alternates[attrs["hreflang"]] = attrs.get("href", "")
        elif tag == "img":
            self.images.append(attrs.get("alt"))
        elif tag in ("h1", "h2", "h3"):
            self.current_heading = [tag, ""]
            self.headings.append(self.current_heading)
        elif tag == "script":
            self.script_type = attrs.get("type")
            self.script_text = ""
        if tag == "a" and attrs.get("data-release"):
            key = attrs["data-release"]
            if key in self.release_links:
                self.release_links[key] = None
            else:
                self.release_links[key] = attrs.get("href")
        if tag == "a" and attrs.get("href") == "/en/":
            self.english_switch = True

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.current_heading is not None:
            self.current_heading[1] += data
        if self.script_type == "application/ld+json":
            self.script_text += data

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag in ("h1", "h2", "h3"):
            self.current_heading = None
        if tag == "script":
            if self.script_type == "application/ld+json" and self.script_text.strip():
                self.ld_json.append(self.script_text.strip())
            self.script_type = None
            self.script_text = ""


def load_page(relative_path, expected_lang, expected_canonical, alternate_urls):
    page_path = ROOT / relative_path
    text = page_path.read_text(encoding="utf-8", errors="replace")
    if "<!doctype html>" not in text[:512].lower() or "</html>" not in text[-2048:].lower():
        raise ValueError(f"{relative_path} is not a complete HTML document")
    audit = DocumentAudit()
    audit.feed(text)
    audit.close()
    if audit.lang != expected_lang:
        raise ValueError(f"{relative_path} must declare lang={expected_lang!r}")
    if not audit.title.strip() or len(audit.descriptions) != 1 or not audit.descriptions[0].strip():
        raise ValueError(f"{relative_path} needs one non-empty title and meta description")
    if audit.canonicals != [expected_canonical]:
        raise ValueError(f"{relative_path} canonical must be {expected_canonical}")
    if any(audit.alternates.get(code) != url for code, url in alternate_urls.items()):
        raise ValueError(f"{relative_path} must expose reciprocal fa-IR/en/x-default hreflang links")
    if any(alt is None for alt in audit.images):
        raise ValueError(f"Every image in {relative_path} must declare alt text; use empty alt only when decorative")
    if relative_path == "index.html" and sum(bool(alt.strip()) for alt in audit.images if alt is not None) < 6:
        raise ValueError("Educational illustrations on the Persian page need meaningful alternative text")
    if len(audit.ld_json) != 1:
        raise ValueError(f"{relative_path} must contain exactly one JSON-LD graph")
    try:
        graph = json.loads(audit.ld_json[0])
    except json.JSONDecodeError as error:
        raise ValueError(f"{relative_path} JSON-LD is invalid: {error}") from error
    if graph.get("@context") != "https://schema.org" or not isinstance(graph.get("@graph"), list):
        raise ValueError(f"{relative_path} JSON-LD must use a Schema.org @graph")
    types = {item.get("@type") for item in graph["@graph"] if isinstance(item, dict)}
    if not {"WebSite", "SoftwareApplication"}.issubset(types):
        raise ValueError(f"{relative_path} JSON-LD must describe the website and app")
    return text, audit

try:
    fa_html, fa = load_page(
        "index.html", "fa", SITE_URL,
        {"fa-IR": SITE_URL, "en": EN_URL, "x-default": SITE_URL},
    )
    en_html, en = load_page(
        "en/index.html", "en", EN_URL,
        {"fa-IR": SITE_URL, "en": EN_URL, "x-default": SITE_URL},
    )
except ValueError as error:
    print(str(error), file=sys.stderr)
    raise SystemExit(1)

if "88.0.0.3" not in fa_html or "88.0.0.3" not in en_html:
    print("Both language pages must identify release 88.0.0.3.", file=sys.stderr)
    raise SystemExit(1)
if "/api/" in fa_html or "/api/" in en_html:
    print("A static page references a server API.", file=sys.stderr)
    raise SystemExit(1)
if any(color not in fa_html.lower() for color in ("#f1f2f8", "#171a22", "#40e0d0", "#0d101a", "#7ae6da")):
    print("The Persian page is missing the verified light/dark theme-match palette.", file=sys.stderr)
    raise SystemExit(1)
if (
    "/* atavision 88.0.0.3 — navy refresh." not in fa_html.lower()
    or any(color not in fa_html.lower() for color in ("#07162b", "#e9f1fa", "#102a49", "#248fba"))
):
    print("The Persian page is missing the source-matched navy appearance layer.", file=sys.stderr)
    raise SystemExit(1)
if not any("فیزیک" in title and "دهم" in title and "دوازدهم" in title for tag, title in fa.headings if tag == "h1"):
    print("The Persian page H1 must describe physics grades 10–12.", file=sys.stderr)
    raise SystemExit(1)
if not any("physics" in title.lower() and "10" in title and "12" in title for tag, title in en.headings if tag == "h1"):
    print("The English page H1 must describe physics grades 10–12.", file=sys.stderr)
    raise SystemExit(1)
if not fa.english_switch:
    print("The Persian site must provide a visible link to its English version.", file=sys.stderr)
    raise SystemExit(1)

config = re.search(r"window\.ATAVISION_RELEASES=(\{.*?\});", fa_html)
ids = re.search(r"const VERIFIED_DRIVE_FILES=(\{.*?\});", fa_html)
if not config or not ids:
    print("The Persian page is missing release metadata or its fixed Drive file-ID map.", file=sys.stderr)
    raise SystemExit(1)
releases = json.loads(config.group(1))
file_ids = json.loads(ids.group(1))
if file_ids != EXPECTED_FILES or set(releases) != set(EXPECTED_FILES):
    print("Device downloads do not match the authorized 88.0.0.3 release files.", file=sys.stderr)
    raise SystemExit(1)
pwa = releases["iphone_pwa"]
if (
    pwa.get("bytes") != 63907397
    or pwa.get("sha256") != "a696bfaad78877b16d81ea8b613f709669dcfd50f0c6728f67bc10dbcf47743b"
):
    print("PWA download metadata must match the verified 88.0.0.3 archive.", file=sys.stderr)
    raise SystemExit(1)
expected_keys = set(EXPECTED_FILES) | {"html"}
if set(fa.release_links) != expected_keys:
    print("Persian page must provide an HTML download and four device downloads.", file=sys.stderr)
    raise SystemExit(1)
if fa.release_links["html"] != "./index.html":
    print("The standalone HTML download must point to the current site file.", file=sys.stderr)
    raise SystemExit(1)
for key, file_id in EXPECTED_FILES.items():
    direct = f"https://drive.google.com/uc?export=download&id={file_id}"
    if fa.release_links[key] != direct or releases[key].get("href") != direct:
        print(f"Persian {key} download must use its verified direct URL.", file=sys.stderr)
        raise SystemExit(1)
    if en.release_links.get(key) != direct:
        print(f"English {key} download must use the same verified direct URL.", file=sys.stderr)
        raise SystemExit(1)

robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
if f"Sitemap: {SITEMAP_URL}" not in robots or "User-agent: *" not in robots or "Allow: /" not in robots:
    print(f"robots.txt must allow public crawling and point to {SITEMAP_URL}.", file=sys.stderr)
    raise SystemExit(1)
try:
    sitemap = ET.parse(ROOT / "sitemap.xml").getroot()
except ET.ParseError as error:
    print(f"sitemap.xml is not valid XML: {error}.", file=sys.stderr)
    raise SystemExit(1)
ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
locations = [node.text for node in sitemap.findall("sm:url/sm:loc", ns)]
if sitemap.tag != "{http://www.sitemaps.org/schemas/sitemap/0.9}urlset" or locations != [SITE_URL, EN_URL]:
    print("sitemap.xml must list the Persian and English canonical URLs exactly once.", file=sys.stderr)
    raise SystemExit(1)

print("SEO/static checks passed: Persian + English pages, titles, descriptions, hreflang, canonicals, Schema.org data, robots and sitemap.")
print("Four authorized device packages use direct downloads on both language pages; full-art ZIP remains unlinked.")
