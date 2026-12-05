#!/usr/bin/env python3
"""Validate the bilingual AtaVision static site and release downloads."""
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SITE_URL = "https://atavision.ir/"
EN_URL = SITE_URL + "en/"
SITEMAP_URL = SITE_URL + "sitemap.xml"
EXPECTED_RELEASES = {
    "android": {
        "id": "1VbUhtgcnAlP140LE-K_XW9uBvAciEKdo",
        "bytes": 64433724,
        "sha256": "b3ae48e43fda8a69e87bd3769082761ac8eb1de335008395fddd7e30ab4392a2",
    },
    "iphone_pwa": {
        "id": "1wXgZhNMnAMqcA733nZKvxtW6_8vwB3nu",
        "bytes": 63907397,
        "sha256": "a696bfaad78877b16d81ea8b613f709669dcfd50f0c6728f67bc10dbcf47743b",
    },
    "iphone_native": {
        "id": "1vxAXTuLe93Y-PHnIBdGpev0irVzf7U3l",
        "bytes": 64228173,
        "sha256": "ba1037537319e4963694d2d829ef49571fa052947d0370e12790d25d1462ac7d",
    },
    "windows": {
        "id": "1x2z_dZ17h6G3-vQT36Ph-XB5tWe0mLmA",
        "bytes": 117057760,
        "sha256": "33838616167229486f09a58987c379ce63d2ee1c7d818d6435375df675c74182",
    },
}
EXPECTED_FILES = {key: release["id"] for key, release in EXPECTED_RELEASES.items()}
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
        self.ids = set()
        self.duplicate_ids = set()
        self.fragment_links = []
        self.unsafe_blank_links = []
        self.unsafe_schemes = []
        self.tabs = []
        self.tabpanels = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        element_id = attrs.get("id")
        if element_id:
            if element_id in self.ids:
                self.duplicate_ids.add(element_id)
            self.ids.add(element_id)
        if attrs.get("role") == "tab":
            self.tabs.append(attrs)
        elif attrs.get("role") == "tabpanel":
            self.tabpanels.append(attrs)
        if tag == "a":
            href = attrs.get("href", "")
            scheme = urlsplit(href).scheme.lower()
            if scheme and scheme not in {"http", "https", "mailto", "tel"}:
                self.unsafe_schemes.append(href)
            if href.startswith("#") and len(href) > 1:
                self.fragment_links.append(unquote(href[1:]))
            if attrs.get("target", "").lower() == "_blank":
                rel = set((attrs.get("rel") or "").lower().split())
                if "noopener" not in rel:
                    self.unsafe_blank_links.append(href)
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
    if audit.duplicate_ids:
        raise ValueError(f"{relative_path} contains duplicate IDs: {', '.join(sorted(audit.duplicate_ids))}")
    missing_fragments = sorted(set(audit.fragment_links) - audit.ids)
    if missing_fragments:
        raise ValueError(f"{relative_path} contains broken in-page links: {', '.join('#' + item for item in missing_fragments)}")
    if audit.unsafe_blank_links:
        raise ValueError(f"{relative_path} has target=_blank links without rel=noopener: {', '.join(audit.unsafe_blank_links)}")
    if audit.unsafe_schemes:
        raise ValueError(f"{relative_path} contains unsafe link schemes: {', '.join(audit.unsafe_schemes)}")
    tab_ids = {tab.get("id") for tab in audit.tabs if tab.get("id")}
    panel_ids = {panel.get("id") for panel in audit.tabpanels if panel.get("id")}
    if any(tab.get("aria-selected") not in {"true", "false"} for tab in audit.tabs):
        raise ValueError(f"{relative_path} has a tab without aria-selected state")
    if any(not tab.get("id") or not set((tab.get("aria-controls") or "").split()) <= panel_ids for tab in audit.tabs):
        raise ValueError(f"{relative_path} has a tab without a valid controlled tab panel")
    if any(panel.get("aria-labelledby") not in tab_ids for panel in audit.tabpanels):
        raise ValueError(f"{relative_path} has a tab panel without a valid labelled tab")
    if audit.lang != expected_lang:
        raise ValueError(f"{relative_path} must declare lang={expected_lang!r}")
    if not audit.title.strip() or len(audit.descriptions) != 1 or not audit.descriptions[0].strip():
        raise ValueError(f"{relative_path} needs one non-empty title and meta description")
    if relative_path == "index.html" and ('<div id="root"></div>' in text or '<div id="root"><a' not in text):
        raise ValueError("The Persian React page must contain its prerendered, accessible content in the HTML response")
    if audit.canonicals != [expected_canonical]:
        raise ValueError(f"{relative_path} canonical must be {expected_canonical}")
    if any(audit.alternates.get(code) != url for code, url in alternate_urls.items()):
        raise ValueError(f"{relative_path} must expose reciprocal fa-IR/en/x-default hreflang links")
    if any(alt is None for alt in audit.images):
        raise ValueError(f"Every image in {relative_path} must declare alt text; use empty alt only when decorative")
    if relative_path == "index.html" and len(audit.images) >= 6 and sum(bool(alt.strip()) for alt in audit.images if alt is not None) < 6:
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
if any(color not in fa_html.lower() for color in ("#060914", "#f5f7ff", "#6366f1", "#22d3ee", "#ffffff")):
    print("The Persian page is missing the reference light/dark indigo-and-cyan design palette.", file=sys.stderr)
    raise SystemExit(1)
if "fonts.googleapis.com" in fa_html or "fonts.gstatic.com" in fa_html:
    print("The Persian page must serve its font locally without a third-party font request.", file=sys.stderr)
    raise SystemExit(1)
if 'id="vazirmatn-font-license"' not in fa_html or "SIL OPEN FONT LICENSE Version 1.1" not in fa_html:
    print("The standalone HTML must carry the Vazirmatn font license with the embedded font.", file=sys.stderr)
    raise SystemExit(1)
if (
    any(color not in en_html.lower() for color in ("#080808", "#f1f1f1", "#fff", "#f5f5f5"))
    or "class=\"main-nav\"" not in en_html
    or "menu-toggle" not in en_html
    or "100svh" not in en_html
):
    print("The English page must use the same monochrome, full-screen hero and responsive navigation treatment.", file=sys.stderr)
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

metadata = re.search(
    r'<script[^>]*\bid=["\']release-metadata["\'][^>]*>(.*?)</script>',
    fa_html,
    re.I | re.S,
)
if not metadata:
    print("The Persian page is missing its verified release metadata.", file=sys.stderr)
    raise SystemExit(1)
try:
    releases = json.loads(metadata.group(1))
except json.JSONDecodeError as error:
    print(f"Release metadata is invalid: {error}.", file=sys.stderr)
    raise SystemExit(1)
file_ids = {key: record.get("id") for key, record in releases.items() if isinstance(record, dict)}
if file_ids != EXPECTED_FILES or set(releases) != set(EXPECTED_FILES):
    print("Device downloads do not match the authorized 88.0.0.3 release files.", file=sys.stderr)
    raise SystemExit(1)
for key, verified in EXPECTED_RELEASES.items():
    release = releases[key]
    if release.get("bytes") != verified["bytes"] or release.get("sha256") != verified["sha256"]:
        print(f"The {key} package size or SHA-256 does not match the verified release.", file=sys.stderr)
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
print("Four authorized device packages retain their verified IDs, sizes, SHA-256 values and direct links on both language pages; full-art ZIP remains private and unlinked.")
