#!/usr/bin/env python3
"""Inline final build output, add a script-hash CSP, and refresh its release hash."""
from base64 import b64encode
from html import escape
from html.parser import HTMLParser
import hashlib
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "web-source/dist/index.html"
PUBLISHED = ROOT / "index.html"
RELEASE = ROOT / "site-release.json"
EXECUTABLE_TYPES = {"", "text/javascript", "application/javascript", "application/ecmascript", "text/ecmascript", "module"}
SOURCE = ROOT / "web-source"


def source_tree_hash():
    digest = hashlib.sha256()
    excluded = {"node_modules", "dist"}
    files = sorted(path for path in SOURCE.rglob("*") if path.is_file() and not (set(path.relative_to(SOURCE).parts) & excluded))
    for path in files:
        relative = path.relative_to(ROOT).as_posix().encode("utf-8")
        content = path.read_bytes()
        digest.update(len(relative).to_bytes(4, "big"))
        digest.update(relative)
        digest.update(len(content).to_bytes(8, "big"))
        digest.update(hashlib.sha256(content).digest())
    return digest.hexdigest()


def english_variant(document):
    def replace_once(pattern, replacement, label):
        nonlocal document
        document, count = re.subn(pattern, lambda _: replacement, document, count=1, flags=re.I | re.S)
        if count != 1:
            raise SystemExit(f"Could not localize the English {label} metadata")

    replace_once(r'<html\b(?=[^>]*lang="fa")(?=[^>]*dir="rtl")[^>]*>', '<html lang="en" dir="ltr" class="dark">', "document language")
    replace_once(r'<title>.*?</title>', '<title>AtaVision | Interactive Physics for Grades 10–12</title>', "title")
    replace_once(r'<meta\s+name="description"[^>]*>', '<meta name="description" content="Explore interactive physics models, chapters, practice, and study tools for grades 10–12. Download the official offline HTML app." />', "description")
    replace_once(r'<meta\s+property="og:locale"[^>]*>', '<meta property="og:locale" content="en_US" />', "social locale")
    replace_once(r'<meta\s+property="og:site_name"[^>]*>', '<meta property="og:site_name" content="AtaVision" />', "social site name")
    replace_once(r'<meta\s+property="og:title"[^>]*>', '<meta property="og:title" content="AtaVision | Interactive Physics for Grades 10–12" />', "social title")
    replace_once(r'<meta\s+property="og:description"[^>]*>', '<meta property="og:description" content="Explore interactive physics models, chapters, practice, and study tools in the AtaVision offline app." />', "social description")
    replace_once(r'<meta\s+property="og:url"[^>]*>', '<meta property="og:url" content="https://atavision.ir/en/" />', "social URL")
    replace_once(r'<meta\s+name="twitter:title"[^>]*>', '<meta name="twitter:title" content="AtaVision | Interactive Physics for Grades 10–12" />', "social card title")
    replace_once(r'<meta\s+name="twitter:description"[^>]*>', '<meta name="twitter:description" content="Explore interactive physics models, chapters, practice, and study tools in the AtaVision offline app." />', "social card description")
    replace_once(r'<link\s+rel="canonical"[^>]*>', '<link rel="canonical" href="https://atavision.ir/en/" />', "canonical URL")
    schema = {
        "@context": "https://schema.org",
        "@graph": [
            {"@type": "WebSite", "name": "AtaVision", "url": "https://atavision.ir/en/", "inLanguage": "en"},
            {"@type": "WebPage", "name": "AtaVision | Interactive Physics for Grades 10–12", "url": "https://atavision.ir/en/", "inLanguage": "en"},
            {"@type": "SoftwareApplication", "name": "AtaVision", "applicationCategory": "EducationalApplication", "operatingSystem": "Web", "softwareVersion": "88.0.0.13", "inLanguage": "en", "downloadUrl": "https://atavision.ir/AtaVision-88.0.0.13-Offline-Release.zip"},
        ],
    }
    jsonld = '<script type="application/ld+json">\n' + json.dumps(schema, ensure_ascii=False, indent=2) + '\n</script>'
    replace_once(r'<script\s+type="application/ld\+json"[^>]*>.*?</script>', jsonld, "structured data")
    return document

class InlineScriptHashes(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.current_type = None
        self.current_external = False
        self.current_text = []
        self.hashes = []
        self.script_count = 0

    def handle_starttag(self, tag, attrs):
        if tag.lower() == "script":
            attrs = {key.lower(): value for key, value in attrs}
            self.current_type = (attrs.get("type") or "").strip().lower()
            self.current_external = bool(attrs.get("src"))
            self.current_text = []

    def handle_data(self, data):
        if self.current_type is not None:
            self.current_text.append(data)

    def handle_entityref(self, name):
        if self.current_type is not None:
            self.current_text.append(f"&{name};")

    def handle_charref(self, name):
        if self.current_type is not None:
            self.current_text.append(f"&#{name};")

    def handle_endtag(self, tag):
        if tag.lower() != "script" or self.current_type is None:
            return
        self.script_count += 1
        if self.current_type in EXECUTABLE_TYPES:
            if self.current_external:
                raise ValueError("The single-file build must not load external JavaScript")
            body = "".join(self.current_text).encode("utf-8")
            digest = b64encode(hashlib.sha256(body).digest()).decode("ascii")
            self.hashes.append(f"'sha256-{digest}'")
        self.current_type = None
        self.current_external = False
        self.current_text = []


def finalize_document(path):
    document = path.read_text(encoding="utf-8")
    existing_csp = re.compile(r"[ \t]*(?:\r?\n[ \t]*)?<meta\b(?=[^>]*\bhttp-equiv\s*=\s*[\"']content-security-policy[\"'])[^>]*>[ \t]*(?:\r?\n[ \t]*)?", re.I)
    if len(existing_csp.findall(document)) > 1:
        raise SystemExit(f"{path.relative_to(ROOT)} contains multiple CSP declarations")
    document = existing_csp.sub("", document, count=1)
    document = re.sub(r"(?m)^[ \t]+(?=\r?$)", "", document)

    parser = InlineScriptHashes()
    parser.feed(document)
    parser.close()
    if not parser.hashes:
        raise SystemExit(f"{path.relative_to(ROOT)} has no inline executable scripts for its CSP")

    policy = "; ".join((
        "default-src 'none'",
        "script-src " + " ".join(sorted(set(parser.hashes))),
        "style-src 'unsafe-inline'",
        "font-src data:",
        "img-src data: blob:",
        "connect-src 'none'",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'none'",
        "frame-src 'none'",
        "media-src 'none'",
    ))
    meta = f'<meta http-equiv="Content-Security-Policy" content="{escape(policy, quote=True)}">'
    if not re.search(r"<head\b", document, re.I) or not re.search(r"</head>", document, re.I):
        raise SystemExit(f"{path.relative_to(ROOT)} has no complete head element")
    if not re.search(r"<meta\s+charset=[\"']utf-8[\"']\s*/?>", document, re.I):
        raise SystemExit(f"{path.relative_to(ROOT)} must declare UTF-8 before the security policy")
    charset_tag = r"(<meta\s+charset=[\"']utf-8[\"']\s*/?>)(?:[ \t]*\r?\n[ \t]*)*"
    document = re.sub(charset_tag, lambda match: match.group(1) + "\n  " + meta + "\n  ", document, count=1, flags=re.I)
    return document.encode("utf-8"), parser


def main():
    english = ROOT / "en/index.html"
    if not DIST.is_file():
        raise SystemExit("Vite output is missing; run npm run build in web-source first")
    if not english.is_file():
        raise SystemExit("English page is missing")

    english.write_text(english_variant(DIST.read_text(encoding="utf-8")), encoding="utf-8")
    encoded, parser = finalize_document(DIST)
    english_encoded, english_parser = finalize_document(english)
    release = json.loads(RELEASE.read_text(encoding="utf-8"))
    source_data = (SOURCE / "src/data.ts").read_text(encoding="utf-8")
    version_match = re.search(r'export const VERSION = "([^"]+)"', source_data)
    if not version_match:
        raise SystemExit("Could not determine the application version from source")
    release["siteVersion"] = version_match.group(1)
    release["publishedFile"] = "index.html"
    release["sourceTreeSha256"] = source_tree_hash()
    release["publishedBytes"] = len(encoded)
    release["publishedSha256"] = hashlib.sha256(encoded).hexdigest()
    release["englishPublishedBytes"] = len(english_encoded)
    release["englishPublishedSha256"] = hashlib.sha256(english_encoded).hexdigest()
    DIST.write_bytes(encoded)
    PUBLISHED.write_bytes(encoded)
    english.write_bytes(english_encoded)
    RELEASE.write_text(json.dumps(release, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Finalized Persian single-file page ({parser.script_count} scripts, {len(set(parser.hashes))} executable hashes): {len(encoded)} bytes, SHA-256 {release['publishedSha256']}")
    print(f"Finalized English page with CSP ({english_parser.script_count} scripts, {len(set(english_parser.hashes))} executable hashes): {len(english_encoded)} bytes, SHA-256 {release['englishPublishedSha256']}")


if __name__ == "__main__":
    main()
