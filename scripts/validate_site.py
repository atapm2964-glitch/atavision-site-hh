#!/usr/bin/env python3
"""Validate the prebuilt Persian offline portal and the bilingual Pages shell."""
from base64 import b64decode
from html.parser import HTMLParser
import hashlib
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
EXPECTED_SOURCE_ZIP_SHA256 = "aa3e3a134017d448f26586dc8b914407653994abf87a57024939ecf09f667705"
EXPECTED_SOURCE_HTML_SHA256 = "3203b801f30c36fe22c4d6f9c32d4c7252dae481efea31dd9e3fe42cdac32d5f"
REQUIRED_FILES = ("index.html", "en/index.html", "CNAME", ".nojekyll", "robots.txt", "sitemap.xml", "site-release.json")


class DocumentAudit(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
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
        self.script_text = []
        self.script_blocks = []
        self.styles = []
        self.in_style = False
        self.style_text = []
        self.ids = set()
        self.duplicate_ids = set()
        self.fragment_links = []
        self.links = []
        self.unsafe_blank_links = []
        self.unsafe_schemes = []
        self.remote_resources = []
        self.iframes = []
        self.srcdocs = []
        self.webp_previews = []
        self.private_drive_folder_link = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        element_id = attrs.get("id")
        if element_id:
            if element_id in self.ids:
                self.duplicate_ids.add(element_id)
            self.ids.add(element_id)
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
            src = attrs.get("src", "")
            if src and not src.startswith("data:"):
                self.remote_resources.append(("img", src))
        elif tag == "script":
            self.script_type = (attrs.get("type") or "text/javascript").lower()
            self.script_text = []
            if attrs.get("src"):
                self.remote_resources.append(("script", attrs["src"]))
        elif tag == "style":
            self.in_style = True
            self.style_text = []
        elif tag == "iframe":
            src = attrs.get("src", "")
            if src not in {"", "about:blank"}:
                self.remote_resources.append(("iframe", src))
            self.iframes.append({"src": src, "has_srcdoc": "srcdoc" in attrs})
            if "srcdoc" in attrs:
                self.srcdocs.append(attrs["srcdoc"])
        elif tag == "link" and "stylesheet" in (attrs.get("rel") or "").lower():
            self.remote_resources.append(("stylesheet", attrs.get("href", "")))

        if tag == "a" and attrs.get("href"):
            href = attrs["href"]
            self.links.append(href)
            scheme = urlsplit(href).scheme.lower()
            if scheme and scheme not in {"https", "mailto", "tel"}:
                self.unsafe_schemes.append(href)
            if href.startswith("#") and len(href) > 1 and not href.startswith("#/"):
                self.fragment_links.append(unquote(href[1:]))
            if "drive.google.com/drive/folders/" in href:
                self.private_drive_folder_link = True
            if attrs.get("target", "").lower() == "_blank":
                rel = set((attrs.get("rel") or "").lower().split())
                if "noopener" not in rel:
                    self.unsafe_blank_links.append(href)

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.current_heading is not None:
            self.current_heading[1] += data
        if self.script_type:
            self.script_text.append(data)
        if self.in_style:
            self.style_text.append(data)

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag in ("h1", "h2", "h3"):
            self.current_heading = None
        if tag == "script":
            content = "".join(self.script_text).strip()
            self.script_blocks.append((self.script_type or "", content))
            if self.script_type == "application/ld+json" and content:
                self.ld_json.append(content)
            if self.script_type == "text/plain" and content:
                try:
                    raw = b64decode(content, validate=True)
                except Exception:
                    raw = b""
                if raw.startswith(b"RIFF") and raw[8:12] == b"WEBP":
                    self.webp_previews.append(webp_dimensions(raw))
            self.script_type = None
            self.script_text = []
        if tag == "style" and self.in_style:
            self.styles.append("".join(self.style_text))
            self.in_style = False
            self.style_text = []


def webp_dimensions(data):
    """Read dimensions from the simple WebP VP8X/VP8L/VP8 chunk headers."""
    chunk = data[12:16]
    if chunk == b"VP8X" and len(data) >= 30:
        return 1 + int.from_bytes(data[24:27], "little"), 1 + int.from_bytes(data[27:30], "little")
    if chunk == b"VP8L" and len(data) >= 25:
        b0, b1, b2, b3 = data[21:25]
        return 1 + (((b1 & 0x3F) << 8) | b0), 1 + (((b3 & 0x0F) << 10) | (b2 << 2) | (b1 >> 6))
    if chunk == b"VP8 " and len(data) >= 30:
        return int.from_bytes(data[26:28], "little") & 0x3FFF, int.from_bytes(data[28:30], "little") & 0x3FFF
    raise ValueError("Unrecognized embedded WebP image header")


def embedded_webp_dimensions(text):
    dimensions = []
    for match in re.finditer(r"data:image/webp;base64,([A-Za-z0-9+/=]+)", text):
        try:
            raw = b64decode(match.group(1), validate=True)
        except Exception as error:
            raise ValueError("Malformed embedded WebP image data") from error
        if raw[:4] != b"RIFF" or raw[8:12] != b"WEBP":
            raise ValueError("An embedded WebP data URI is not a valid WebP file")
        dimensions.append(webp_dimensions(raw))
    return dimensions


def load_page(relative_path, expected_lang, expected_canonical, alternate_urls):
    page_path = ROOT / relative_path
    text = page_path.read_text(encoding="utf-8", errors="strict")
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
    if audit.remote_resources:
        raise ValueError(f"{relative_path} loads external resources: {audit.remote_resources[:5]}")
    external_css = re.compile(r'''(?:@import\s+(?:url\()?[^;]*?(?:https?:)?//|url\(\s*[\"']?(?:https?:)?//)''', re.I)
    if any(external_css.search(style) for style in audit.styles):
        raise ValueError(f"{relative_path} contains an external CSS import or asset")
    if audit.private_drive_folder_link:
        raise ValueError(f"{relative_path} exposes a private Google Drive folder link")
    if any(alt is None for alt in audit.images):
        raise ValueError(f"Every image in {relative_path} must declare alt text")
    if audit.lang != expected_lang:
        raise ValueError(f"{relative_path} must declare lang={expected_lang!r}")
    if not audit.title.strip() or len(audit.descriptions) != 1 or not audit.descriptions[0].strip():
        raise ValueError(f"{relative_path} needs one non-empty title and meta description")
    if audit.canonicals != [expected_canonical]:
        raise ValueError(f"{relative_path} canonical must be {expected_canonical}")
    if any(audit.alternates.get(code) != url for code, url in alternate_urls.items()):
        raise ValueError(f"{relative_path} must expose reciprocal fa-IR/en/x-default hreflang links")
    for frame in audit.iframes:
        if not frame["has_srcdoc"]:
            raise ValueError(f"{relative_path} has an iframe without an inline srcdoc document")
    for srcdoc in audit.srcdocs:
        embedded = DocumentAudit()
        embedded.feed(srcdoc)
        embedded.close()
        missing_embedded_fragments = sorted(set(embedded.fragment_links) - embedded.ids)
        if embedded.duplicate_ids or missing_embedded_fragments:
            raise ValueError(f"{relative_path} embedded app contains duplicate IDs or broken fragment links")
        if (
            embedded.remote_resources
            or any(external_css.search(style) for style in embedded.styles)
            or embedded.unsafe_schemes
            or embedded.unsafe_blank_links
            or embedded.private_drive_folder_link
        ):
            raise ValueError(f"{relative_path} embedded app contains an unsafe external resource or link")
        if any(alt is None for alt in embedded.images):
            raise ValueError(f"Every embedded app image in {relative_path} must declare alt text")
    return text, audit


def main():
    missing = [name for name in REQUIRED_FILES if not (ROOT / name).is_file()]
    if missing:
        raise ValueError("Missing required deployment files: " + ", ".join(missing))
    if (ROOT / "CNAME").read_text(encoding="utf-8").strip().lower() != "atavision.ir":
        raise ValueError("CNAME must contain atavision.ir")

    release = json.loads((ROOT / "site-release.json").read_text(encoding="utf-8"))
    html_bytes = (ROOT / "index.html").read_bytes()
    if (
        release.get("siteVersion") != "88.0.0.13"
        or release.get("sourceArchive") != "AtaVision-88.0.0.13-Offline-Release.zip"
        or release.get("publishedFile") != "index.html"
    ):
        raise ValueError("site-release.json does not identify the approved 88.0.0.13 offline HTML")
    if release.get("sourceArchiveSha256") != EXPECTED_SOURCE_ZIP_SHA256 or release.get("sourceHtmlSha256") != EXPECTED_SOURCE_HTML_SHA256:
        raise ValueError("The declared source package hashes do not match the inspected offline release")
    if release.get("publicFullResolutionArtIncluded") is not False or release.get("privateDriveFolderLinksIncluded") is not False:
        raise ValueError("Private full-resolution art or Drive folder references must not be published")
    if len(html_bytes) != release.get("publishedBytes") or hashlib.sha256(html_bytes).hexdigest() != release.get("publishedSha256"):
        raise ValueError("index.html does not match its checked-in release size and SHA-256")

    fa_html, fa = load_page(
        "index.html", "fa", SITE_URL,
        {"fa-IR": SITE_URL, "en": EN_URL, "x-default": SITE_URL},
    )
    en_html, _ = load_page(
        "en/index.html", "en", EN_URL,
        {"fa-IR": SITE_URL, "en": EN_URL, "x-default": SITE_URL},
    )
    if "نسخهٔ HTML ۸۸.۰.۰.۱۳" not in fa_html:
        raise ValueError("The Persian homepage must visibly identify the uploaded 88.0.0.13 HTML release")
    if not any(link == "/en/" for link in fa.links):
        raise ValueError("The Persian homepage must provide a visible link to its English version")
    if "drive.google.com/drive/folders/" in fa_html:
        raise ValueError("The published Persian HTML must not expose private Drive folder URLs")
    if len(fa.webp_previews) != 88 or any(width > 960 or height > 600 for width, height in fa.webp_previews):
        raise ValueError("Only the 88 embedded low-resolution WebP previews may be published; full-resolution art packs stay private")
    all_webp = embedded_webp_dimensions(fa_html)
    for srcdoc in fa.srcdocs:
        all_webp.extend(embedded_webp_dimensions(srcdoc))
    if not all_webp or any(width > 2048 or height > 2048 for width, height in all_webp):
        raise ValueError("The published site must not contain full-resolution private WebP images")

    robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
    if f"Sitemap: {SITEMAP_URL}" not in robots or "User-agent: *" not in robots or "Allow: /" not in robots:
        raise ValueError(f"robots.txt must allow public crawling and point to {SITEMAP_URL}")
    sitemap = ET.parse(ROOT / "sitemap.xml").getroot()
    namespace = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    locations = [node.text for node in sitemap.findall("sm:url/sm:loc", namespace)]
    if sitemap.tag != "{http://www.sitemaps.org/schemas/sitemap/0.9}urlset" or locations != [SITE_URL, EN_URL]:
        raise ValueError("sitemap.xml must list the Persian and English canonical URLs exactly once")

    print("Static release checks passed: 88.0.0.13 file/hash, Persian + English canonicals/hreflang, valid links, accessibility alt text and sitemap.")
    print("No remote scripts/styles/images, unsafe link schemes, private Drive folder links, or full-resolution WebP images are published.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, json.JSONDecodeError, ET.ParseError) as error:
        print(str(error), file=sys.stderr)
        raise SystemExit(1)
