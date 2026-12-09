#!/bin/bash
# Setup on the server. Copy this folder there, then: sudo bash install.sh
# Run it again after changing anything in this folder.
# The first run with Umami needs umami-export.tar (see export-umami.sh), or --fresh to start empty.
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Run with sudo"; exit 1; }
cd "$(dirname "$0")"
SRC=$PWD
EXPORT=$SRC/umami-export.tar
docker network inspect npm_default >/dev/null || { echo "Nginx Proxy Manager's network (npm_default) isn't there."; exit 1; }
if ! docker volume inspect edsite_umami-db >/dev/null 2>&1 && [ ! -f "$EXPORT" ] && [ "${1:-}" != --fresh ]; then
  echo "No umami-export.tar here. Run export-umami.sh first, or: sudo bash install.sh --fresh"; exit 1
fi

# Don't let the update timer start anything halfway through.
systemctl stop edsite-update.timer 2>/dev/null || true
install -d /opt/stacks/edsite
install -m 644 compose.yaml /opt/stacks/edsite/compose.yaml
install -m 755 update.sh /opt/stacks/edsite/update.sh
rm -f /opt/stacks/edsite/enquiry.py  # now inside the image

ENV=/opt/stacks/edsite/.env
if [ ! -f "$ENV" ]; then
  key() { [ -f "$EXPORT" ] && tar -xOf "$EXPORT" keys.env | sed -n "s/^$1=//p"; }
  secret=$(key UMAMI_APP_SECRET || true); twofa=$(key UMAMI_2FA_KEY || true)
  (umask 077; printf 'UMAMI_DB_PASSWORD=%s\nUMAMI_APP_SECRET=%s\nUMAMI_2FA_KEY=%s\n' \
    "$(openssl rand -hex 32)" "${secret:-$(openssl rand -hex 32)}" "${twofa:-$(openssl rand -hex 32)}" > "$ENV")
fi

cd /opt/stacks/edsite
if [ -f "$EXPORT" ]; then
  docker compose up -d --wait umami-db
  sql() { docker compose exec -T umami-db psql -U umami -d umami -v ON_ERROR_STOP=1 -XAtq "$@"; }
  if [ "$(sql -c "select count(*) from information_schema.tables where table_schema='public'")" = 0 ]; then
    echo "Importing Umami data..."
    tar -xOf "$EXPORT" umami.sql.gz | gzip -dc | sql --single-transaction >/dev/null
    echo "Imported: $(sql -c 'select count(*) from website') website(s), $(sql -c 'select count(*) from website_event') events"
  else
    echo "Umami already has data, not importing."
  fi
fi

install -m 644 "$SRC/edsite-update.service" "$SRC/edsite-update.timer" /etc/systemd/system/
systemctl daemon-reload
# SKIP_PULL=1 uses the images already on this machine (the pull request check builds its own).
if ! { { [ -n "${SKIP_PULL:-}" ] || docker compose pull --quiet; } && docker compose up -d --wait; }; then
  docker compose ps; docker compose logs --tail 20
  exit 1
fi
systemctl enable --now edsite-update.timer
rm -f "$EXPORT"
docker compose ps --format '{{.Name}}  {{.Image}}  {{.Status}}'
echo
echo "INSTALL OK. In Nginx Proxy Manager: site -> http://edsite:8080, Umami -> http://edsite-umami:3000"
