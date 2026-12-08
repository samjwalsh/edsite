#!/bin/bash
# Run on your own computer: copies Umami's data and keys from the old host to the new server.
# The old Umami is only read. Usage: bash deploy/export-umami.sh root@OLD_HOST USER@SERVER
set -euo pipefail
OLD=${1:?old host, e.g. root@nas}; NEW=${2:?server, e.g. me@vps}
umask 077
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
# One login to the old host: dump the database, and keep the two keys so logins and 2FA still work.
ssh "$OLD" 'set -e; set -o pipefail; umask 077; d=$(mktemp -d); trap "rm -rf $d" EXIT
  docker exec edsite-umami-db pg_dump -U umami -d umami --no-owner --no-privileges | gzip > $d/umami.sql.gz
  { echo "UMAMI_APP_SECRET=$(docker exec edsite-umami printenv APP_SECRET)"
    echo "UMAMI_2FA_KEY=$(docker exec edsite-umami printenv TWO_FACTOR_ENCRYPTION_KEY)"; } > $d/keys.env
  tar -C $d -cf - umami.sql.gz keys.env' > "$T/umami-export.tar"
tar -tf "$T/umami-export.tar" | grep -q umami.sql.gz
tar -xOf "$T/umami-export.tar" umami.sql.gz | gzip -dc | grep -q 'PostgreSQL database dump complete'
scp -q "$T/umami-export.tar" "$NEW:edsite-deploy/umami-export.tar"
echo "EXPORT OK. Now run install.sh on the server."
