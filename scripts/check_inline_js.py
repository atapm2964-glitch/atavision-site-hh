#!/usr/bin/env python3
"""Syntax-check shipped inline JavaScript without executing it."""
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess
import sys
import tempfile
from zipfile import BadZipFile, ZipFile

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE_NAME = "AtaVision-88.0.0.13-Offline-Release.zip"
ARCHIVE_HTML_NAME = "AtaVision-88.0.0.13-Compact-Offline-Under25MB.html"
JS_MIME_TYPES = {"text/javascript", "application/javascript", "application/ecmascript", "text/ecmascript", "module"}
FORBIDDEN_SINKS = (
    re.compile(r"\beval\s*\("),
    re.compile(r"\bnew\s+Function\b"),
    re.compile(r"\bdocument\s*\.\s*write\s*\("),
    re.compile(r"\bouterHTML\s*="),
    re.compile(r"\binsertAdjacentHTML\s*\("),
)
NETWORK_APIS = (
    re.compile(r"\bfetch\s*\("),
    re.compile(r"\bXMLHttpRequest\b"),
    re.compile(r"\bWebSocket\s*\("),
    re.compile(r"\bEventSource\s*\("),
    re.compile(r"\bnavigator\s*\.\s*sendBeacon\s*\("),
)
DYNAMIC_LOAD_APIS = (
    re.compile(r"\bnew\s+(?:Shared)?Worker\s*\("),
    re.compile(r"\bimportScripts\s*\("),
    re.compile(r"\b(?:navigator\s*\.\s*)?serviceWorker\s*\.\s*register\s*\("),
)
DYNAMIC_IMPORT_CALL = re.compile(r"\bimport\s*\((.*?)\)", re.DOTALL)
SAFE_LOCAL_IMPORT = re.compile(r"\s*(['\"])(?:\./|\.\./)[A-Za-z0-9_./-]+\1\s*\Z")
AUTHORED_HTML_SINKS = (
    re.compile(r"\binnerHTML\s*="),
    re.compile(r"\bdangerouslySetInnerHTML\b"),
    re.compile(r"\bcreateContextualFragment\s*\("),
)


class ScriptCollector(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.scripts = []
        self.srcdocs = []
        self.current = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "script":
            mime = (attrs.get("type") or "text/javascript").strip().lower()
            self.current = [mime, []]
        elif tag == "iframe" and attrs.get("srcdoc") is not None:
            self.srcdocs.append(attrs["srcdoc"])

    def handle_data(self, data):
        if self.current is not None:
            self.current[1].append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self.current is not None:
            mime, body = self.current
            self.scripts.append((mime, "".join(body)))
            self.current = None


def executable_scripts(html):
    parser = ScriptCollector()
    parser.feed(html)
    parser.close()
    result = [(mime, body) for mime, body in parser.scripts if mime in JS_MIME_TYPES]
    for srcdoc in parser.srcdocs:
        nested = ScriptCollector()
        nested.feed(srcdoc)
        nested.close()
        result.extend((mime, body) for mime, body in nested.scripts if mime in JS_MIME_TYPES)
        if nested.srcdocs:
            raise ValueError("Unexpected nested srcdoc inside the embedded physics app")
    return result


def validate_inline_script(source, page):
    for pattern in FORBIDDEN_SINKS + NETWORK_APIS + DYNAMIC_LOAD_APIS + (DYNAMIC_IMPORT_CALL,):
        if pattern.search(source):
            raise ValueError(f"{page} contains a prohibited dynamic-code, HTML, or network API: {pattern.pattern}")


def validate_authored_source(source, page):
    for match in DYNAMIC_IMPORT_CALL.finditer(source):
        if not SAFE_LOCAL_IMPORT.fullmatch(match.group(1)):
            raise ValueError(f"{page} contains a dynamic import that is not a fixed local module path")
    source = DYNAMIC_IMPORT_CALL.sub("", source)
    for pattern in FORBIDDEN_SINKS + NETWORK_APIS + DYNAMIC_LOAD_APIS + AUTHORED_HTML_SINKS:
        if pattern.search(source):
            raise ValueError(f"{page} contains a prohibited dynamic-code, HTML, or network API: {pattern.pattern}")


def main():
    scripts = []
    site_page = ROOT / "index.html"
    scripts.extend((site_page.name, body) for _, body in executable_scripts(site_page.read_text(encoding="utf-8")))
    english_page = ROOT / "en/index.html"
    scripts.extend((english_page.name, body) for _, body in executable_scripts(english_page.read_text(encoding="utf-8")))
    try:
        with ZipFile(ROOT / ARCHIVE_NAME) as archive:
            offline_html = archive.read(ARCHIVE_HTML_NAME).decode("utf-8", errors="strict")
    except (BadZipFile, KeyError) as error:
        raise ValueError("The official offline ZIP does not contain its declared HTML application") from error
    scripts.extend((f"{ARCHIVE_NAME}:{ARCHIVE_HTML_NAME}", body) for _, body in executable_scripts(offline_html))

    if not scripts:
        raise ValueError("No inline JavaScript was found to validate")

    authored_sources = sorted((ROOT / "web-source/src").rglob("*.ts")) + sorted((ROOT / "web-source/src").rglob("*.tsx"))
    if not authored_sources:
        raise ValueError("No authored TypeScript source was found for the security scan")
    for source_path in authored_sources:
        source = source_path.read_text(encoding="utf-8")
        validate_authored_source(source, str(source_path.relative_to(ROOT)))

    for page, source in scripts:
        validate_inline_script(source, page)

    with tempfile.TemporaryDirectory(prefix="atavision-js-") as temp_dir:
        for index, (page, source) in enumerate(scripts):
            path = Path(temp_dir) / f"inline-{index:03d}.js"
            path.write_text(source, encoding="utf-8")
            result = subprocess.run(["node", "--check", str(path)], capture_output=True, text=True)
            if result.returncode:
                detail = (result.stderr or result.stdout).strip()
                raise ValueError(f"Invalid inline JavaScript ({page}, block {index}): {detail}")

    print(f"JavaScript checks passed: {len(scripts)} inline scripts parse and contain no prohibited dynamic-code, HTML, or network APIs; authored TypeScript also rejects direct HTML injection sinks.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError) as error:
        print(str(error), file=sys.stderr)
        raise SystemExit(1)
