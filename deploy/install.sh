#!/bin/bash
# One-time setup on the server. Copy this folder there, then: sudo bash install.sh
# Run it again after changing anything in this folder.
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Run with sudo"; exit 1; }
cd "$(dirname "$0")"
docker network inspect npm_default >/dev/null || { echo "Nginx Proxy Manager's network (npm_default) isn't there."; exit 1; }
install -d /opt/stacks/edsite
install -m 644 compose.yaml /opt/stacks/edsite/compose.yaml
install -m 644 edsite-update.service edsite-update.timer /etc/systemd/system/
systemctl daemon-reload
if ! systemctl start edsite-update.service; then
  journalctl -u edsite-update.service -n 20 --no-pager
  docker logs --tail 20 edsite || true
  exit 1
fi
systemctl enable --now edsite-update.timer
docker ps --filter name=edsite --format '{{.Names}}  {{.Image}}  {{.Status}}'
echo
echo "SITE OK. In Nginx Proxy Manager, forward to http://edsite:8080"
