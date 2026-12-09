#!/usr/bin/env bash
# Builds public/terms-of-business.pdf from terms/terms-of-business.md.
# Needs pandoc and LibreOffice (soffice). Run it after changing the text, then commit both files.
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
pandoc terms/terms-of-business.md -o "$tmp/terms-of-business.docx"
soffice --headless --convert-to pdf --outdir "$tmp" "$tmp/terms-of-business.docx" >/dev/null
cp "$tmp/terms-of-business.pdf" public/terms-of-business.pdf
echo "Wrote public/terms-of-business.pdf"
