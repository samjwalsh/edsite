#!/bin/bash
# Make the two fonts the site serves, in src/assets/fonts: Fontsource's variable fonts, cut down to the weights the
# site uses and to Western European characters. Run it only to change either of those, then commit the results.
# A character left out still shows, in the fallback font.
# Needs: pip install 'fonttools[woff]'
set -euo pipefail
cd "$(dirname "$0")/.."

# Keep in step with unicodeRange in astro.config.mjs.
chars="U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+02C6,U+02DA,U+02DC,U+2013-2014,U+2018-201A,U+201C-201E"
chars="$chars,U+2022,U+2026,U+2032-2033,U+2039-203A,U+20AC,U+2122,U+2190-2193,U+2212"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# name, weights
make() {
  curl -fsSL -o "$tmp/$1.woff2" \
    "https://cdn.jsdelivr.net/npm/@fontsource-variable/$1@5.3.1/files/$1-latin-wght-normal.woff2"
  fonttools varLib.instancer "$tmp/$1.woff2" "wght=$2" -q -o "$tmp/$1.ttf"
  pyftsubset "$tmp/$1.ttf" --unicodes="$chars" --flavor=woff2 --output-file="src/assets/fonts/$1.woff2"
}
make lora 400:600
make public-sans 400:700
