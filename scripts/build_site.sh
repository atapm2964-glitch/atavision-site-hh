#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT/web-source"

npm ci --ignore-scripts
npm run typecheck
npm run build

cp dist/index.html "$ROOT/index.html"
python3 - "$ROOT/index.html" <<'PY'
from pathlib import Path
import re
import sys

path = Path(sys.argv[1])
html = path.read_text(encoding="utf-8")

def update_link(match):
    tag = match.group(0)
    rel = re.search(r"rel=[\"']([^\"']+)", tag, re.I)
    if not rel:
        return tag
    relation = rel.group(1).lower()
    if relation == "canonical":
        target = "https://atavision.ir/"
    elif relation == "alternate":
        lang = re.search(r"hreflang=[\"']([^\"']+)", tag, re.I)
        target = {"fa-IR": "https://atavision.ir/", "en": "https://atavision.ir/en/", "x-default": "https://atavision.ir/"}.get(lang.group(1)) if lang else None
        if not target:
            return tag
    else:
        return tag
    return re.sub(r"href=[\"'][^\"']*[\"']", f'href=\"{target}\"', tag, count=1, flags=re.I)

html, count = re.subn(r'<link\b[^>]*>', update_link, html, flags=re.I)
if count < 4:
    raise SystemExit("Expected canonical and reciprocal hreflang links in built file.")
path.write_text(html, encoding="utf-8")
PY

# Make the local Vite preview mirror the bilingual GitHub Pages root.
mkdir -p dist/en
cp "$ROOT/en/index.html" dist/en/index.html
cp "$ROOT/CNAME" "$ROOT/.nojekyll" "$ROOT/robots.txt" "$ROOT/sitemap.xml" dist/

python3 "$ROOT/scripts/validate_site.py"
