# Operations Runbook

Procedures for the single production box. Each entry is meant to be followed verbatim under
stress. Fill in the placeholders when the machine exists (Phase 6).

## Daily

Nothing. Backups run from cron. Check the bucket once a week for fresh objects.

## Backup

`deploy/backup.sh` runs `pg_dump` inside the container, gzips, encrypts with GPG (AES-256,
symmetric, `BACKUP_PASSPHRASE`) and uploads to `s3://$BACKUP_BUCKET/vitriol/<timestamp>.sql.gz.gpg`.

Cron entry on the box (`crontab -e` as the deploy user):

```
0 3 * * * /opt/vitriol/deploy/backup.sh >> /var/log/vitriol-backup.log 2>&1
```

Retention: lifecycle rule on the bucket, 30 daily + 12 monthly. Passphrase stored in the
owner's password manager, never on the box in plain text except inside `.env`.

## Restore (test this before go-live and every quarter)

```
aws s3 cp s3://$BACKUP_BUCKET/vitriol/<timestamp>.sql.gz.gpg /tmp/restore.sql.gz.gpg
gpg --batch --passphrase "$BACKUP_PASSPHRASE" -d /tmp/restore.sql.gz.gpg | gunzip > /tmp/restore.sql
docker compose stop app
docker compose exec -T postgres psql -U $POSTGRES_USER -c "drop database $POSTGRES_DB; create database $POSTGRES_DB;"
docker compose exec -T postgres psql -U $POSTGRES_USER -d $POSTGRES_DB < /tmp/restore.sql
docker compose start app
rm /tmp/restore.sql*
```

Then open the app and check the latest quote exists.

## Deploy / update

See [12-deployment.md](./12-deployment.md#updates).

## Logs

```
docker compose logs -f app        # JSON lines from the logger
docker compose logs -f caddy
docker compose logs -f postgres
```

## Disk full

```
df -h
docker system prune -f            # old images/layers
docker compose exec postgres du -sh /var/lib/postgresql/data
```

## Certificate problems

Caddy renews automatically. If `https://` fails: check DNS points to the box, ports 80/443
are open, and `docker compose logs caddy` for ACME errors. Caddy state lives in the
`caddy_data` volume; do not delete it casually (rate limits at Let's Encrypt).

## Lost admin password

Phase 1 ships a provisioning script that sets or resets an admin password from the box:

```
docker compose exec app node scripts/set-admin-password.mjs <email>
```

## Rebuilding the box from scratch

Provision per [12-deployment.md](./12-deployment.md#first-deploy-procedure-phase-6), then
run the restore procedure before starting the app for the first time.
