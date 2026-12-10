#!/bin/bash
# Run by edsite-update.service every 15 minutes: pull the latest images, restart what changed, and clear
# Cloudflare's copy of the pages if the site is now a different version, so nobody is sent old pages.
# The purge needs CF_ZONE_ID and CF_API_TOKEN in .env (a token that can only purge this zone's cache).
# Without them the update still works, but old pages can be served for up to a day, until Cloudflare's copy expires.
set -euo pipefail
cd /opt/stacks/edsite

before=$(docker inspect -f '{{.Image}}' edsite 2>/dev/null || true)
docker compose pull --quiet site enquiry
docker compose up -d --wait
docker image prune -f
after=$(docker inspect -f '{{.Image}}' edsite)

[ "$before" != "$after" ] || exit 0
zone=$(sed -n 's/^CF_ZONE_ID=//p' .env | head -1)
token=$(sed -n 's/^CF_API_TOKEN=//p' .env | head -1)
if [ -z "$zone" ] || [ -z "$token" ]; then
  echo "New site version. No Cloudflare token in .env, so the cache was not cleared."
  exit 0
fi
# The token goes in through stdin, so it never shows up in the process list.
if printf 'header = "Authorization: Bearer %s"\n' "$token" | curl -fsS --max-time 30 -K - -X POST \
  -H 'Content-Type: application/json' --data '{"purge_everything":true}' \
  "https://api.cloudflare.com/client/v4/zones/$zone/purge_cache" >/dev/null; then
  echo "New site version. Cloudflare cache cleared."
else
  # Not worth failing the update over: the pages expire on their own within a day.
  echo "New site version, but clearing Cloudflare's cache failed." >&2
fi
