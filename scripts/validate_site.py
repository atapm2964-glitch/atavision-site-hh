#!/usr/bin/env python3
"""Validate the deployed AtaVision 88.0.0.11 single-file static site."""
from html.parser import HTMLParser
import hashlib
import json
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SITE_URL = "https://atavision.ir/"
EN_URL = SITE_URL + "en/"
RELEASE_PATH = ROOT / "delivery/AtaVision-88.0.0.11-Compact-Offline-Under25MB.html"
MANIFEST_PATH = ROOT / "delivery/manifest.json"
REQUIRED_FILES = (
    "index.html", "en/index.html", "CNAME", ".nojekyll", "robots.txt", "sitemap.xml",
    "delivery/AtaVision-88.0.0.11-Compact-Offline-Under25MB.html", "delivery/manifest.json",
)
missing = [name for name in REQUIRED_FILES if not (ROOT / name).is_file()]
if missing:
    print("Missing required deployment files: " + ", ".join(missing), file=sys.stderr)
    raise SystemExit(1)
if (ROOT / "CNAME").read_text(encoding="utf-8").strip().lower() != "atavision.ir":
    print("CNAME must contain atavision.ir.", file=sys.stderr)
    raise SystemExit(1)

try:
    release = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
except json.JSONDecodeError as error:
    print(f"Release manifest is invalid: {error}.", file=sys.stderr)
    raise SystemExit(1)
release_bytes = RELEASE_PATH.read_bytes()
release_sha = hashlib.sha256(release_bytes).hexdigest()
if (
    release.get("buildPass") is not True
    or release.get("siteVersion") != "88.0.0.11"
    or release.get("output") != RELEASE_PATH.name
    or release.get("bytes") != len(release_bytes)
    or release.get("sha256") != release_sha
):
    print("The supplied 88.0.0.11 HTML does not match its verified manifest.", file=sys.stderr)
    raise SystemExit(1)

class DocumentAudit(HTMLParser):
    def __init__(self):
        super().__init__()
        self.lang = None
        self.title = ""
        self.in_title = False
        self.descriptions = []
        self.release_versions = []
        self.canonicals = []
        self.alternates = {}
        self.headings = []
        self.current_heading = None
        self.images = []
        self.links = []
        self.external_resources = []
        self.meta_robots = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "html":
            self.lang = attrs.get("lang")
        elif tag == "title":
            self.in_title = True
        elif tag == "meta":
            name = attrs.get("name", "").lower()
            if name == "description":
                self.descriptions.append(attrs.get("content", ""))
            elif name == "atavision-release":
                self.release_versions.append(attrs.get("content", ""))
            elif name == "robots":
                self.meta_robots.append(attrs.get("content", ""))
        elif tag == "link":
            relation = attrs.get("rel", "").lower()
            if relation == "canonical":
                self.canonicals.append(attrs.get("href", ""))
            elif relation == "alternate" and attrs.get("hreflang"):
                self.alternates[attrs["hreflang"]] = attrs.get("href", "")
            elif relation in {"stylesheet", "preload", "modulepreload", "manifest"}:
                href = attrs.get("href", "")
                if href.startswith(("http://", "https://", "//")):
                    self.external_resources.append(href)
        elif tag == "img":
            self.images.append(attrs.get("alt"))
        elif tag in {"script", "iframe", "video", "audio", "source"}:
            src = attrs.get("src", "")
            if src.startswith(("http://", "https://", "//")):
                self.external_resources.append(src)
        elif tag in {"h1", "h2", "h3"}:
            self.current_heading = [tag, ""]
            self.headings.append(self.current_heading)
        if tag == "a" and attrs.get("href"):
            self.links.append(attrs["href"])

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.current_heading is not None:
            self.current_heading[1] += data

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag in {"h1", "h2", "h3"}:
            self.current_heading = None


def audit_page(path, expected_lang, canonical, alternates):
    text = path.read_text(encoding="utf-8", errors="replace")
    if "<!doctype html>" not in text[:512].lower() or "</html>" not in text[-2048:].lower():
        raise ValueError(f"{path.relative_to(ROOT)} is not a complete HTML document")
    parser = DocumentAudit()
    parser.feed(text)
    parser.close()
    if parser.lang != expected_lang:
        raise ValueError(f"{path.relative_to(ROOT)} must declare lang={expected_lang!r}")
    if not parser.title.strip() or len(parser.descriptions) != 1 or not parser.descriptions[0].strip():
        raise ValueError(f"{path.relative_to(ROOT)} needs one non-empty title and description")
    if parser.canonicals != [canonical]:
        raise ValueError(f"{path.relative_to(ROOT)} canonical must be {canonical}")
    if any(parser.alternates.get(key) != value for key, value in alternates.items()):
        raise ValueError(f"{path.relative_to(ROOT)} must expose reciprocal language links")
    if any(alt is None for alt in parser.images):
        raise ValueError(f"Every image in {path.relative_to(ROOT)} must declare alt text")
    if parser.external_resources:
        raise ValueError(f"{path.relative_to(ROOT)} must not depend on external runtime assets")
    return text, parser

try:
    fa_html, fa = audit_page(
        ROOT / "index.html", "fa", SITE_URL,
        {"fa-IR": SITE_URL, "en": EN_URL, "x-default": SITE_URL},
    )
    en_html, en = audit_page(
        ROOT / "en/index.html", "en", EN_URL,
        {"fa-IR": SITE_URL, "en": EN_URL, "x-default": SITE_URL},
    )
except ValueError as error:
    print(str(error), file=sys.stderr)
    raise SystemExit(1)

if fa.release_versions != ["88.0.0.11"]:
    print("Persian app must identify the verified 88.0.0.11 release.", file=sys.stderr)
    raise SystemExit(1)
if not any(tag == "h1" and "فیزیک" in heading for tag, heading in fa.headings):
    print("The Persian page needs a physics-focused H1.", file=sys.stderr)
    raise SystemExit(1)
if "/api/" in fa_html or "fetch(" in fa_html or "XMLHttpRequest" in fa_html:
    print("The published 88.0.0.11 app must remain self-contained and static-only.", file=sys.stderr)
    raise SystemExit(1)
if "drive.google.com/drive/folders/" in fa_html:
    print("The published app must not reveal owner-only Drive folders.", file=sys.stderr)
    raise SystemExit(1)
if any(re.search(r"(?:^|/)13\.zip(?:$|[?#])", link) for link in fa.links + en.links):
    print("The source ZIP must not be exposed as a public download.", file=sys.stderr)
    raise SystemExit(1)
if "88.0.0.11" not in en_html or "local" not in en_html.lower():
    print("The English page must identify the same release and clarify local-only storage.", file=sys.stderr)
    raise SystemExit(1)

robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
if f"Sitemap: {SITE_URL}sitemap.xml" not in robots or "User-agent: *" not in robots or "Allow: /" not in robots:
    print("robots.txt must allow public crawling and point to the sitemap.", file=sys.stderr)
    raise SystemExit(1)
try:
    sitemap = ET.parse(ROOT / "sitemap.xml").getroot()
except ET.ParseError as error:
    print(f"sitemap.xml is not valid XML: {error}.", file=sys.stderr)
    raise SystemExit(1)
ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
locations = [node.text for node in sitemap.findall("sm:url/sm:loc", ns)]
if sitemap.tag != "{http://www.sitemaps.org/schemas/sitemap/0.9}urlset" or locations != [SITE_URL, EN_URL]:
    print("sitemap.xml must list the Persian app and English introduction exactly once.", file=sys.stderr)
    raise SystemExit(1)

print("Static site checks passed: 88.0.0.11 HTML hash, fa/en metadata, canonical/hreflang, robots and sitemap.")
print("The published app is self-contained, uses local browser storage and does not link the source ZIP or require a server backend.")
