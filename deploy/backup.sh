#!/bin/sh
# Nightly logical backup of the Postgres container, encrypted and pushed to object storage.
# Install on the server as a cron entry, e.g.:  0 3 * * * /opt/vitriol/deploy/backup.sh
# Requires: .env next to docker-compose.yml, `gpg`, and `aws` (or `rclone`) configured.
set -eu

cd "$(dirname "$0")/.."
. ./.env

STAMP=$(date -u +%Y%m%dT%H%M%SZ)
OUT="/tmp/vitriol-${STAMP}.sql.gz.gpg"

docker compose exec -T postgres pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB" \
  | gzip \
  | gpg --batch --yes --symmetric --cipher-algo AES256 --passphrase "$BACKUP_PASSPHRASE" -o "$OUT"

aws s3 cp "$OUT" "s3://${BACKUP_BUCKET}/vitriol/${STAMP}.sql.gz.gpg"
rm -f "$OUT"
echo "backup ok ${STAMP}"
