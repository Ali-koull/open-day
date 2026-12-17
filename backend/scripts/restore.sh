#!/usr/bin/env bash
set -euo pipefail

: "${MONGODB_URI:?Set MONGODB_URI or export it from .env}"
BACKUP_DIR="${1:-$(cat backups/LATEST 2>/dev/null || true)}"
if [ -z "$BACKUP_DIR" ] || [ ! -d "$BACKUP_DIR" ]; then
  echo "Usage: $0 backups/<timestamp>" >&2
  exit 1
fi

echo "This will replace the current database and uploaded files with $BACKUP_DIR."
read -r -p "Type 'restore' to continue: " confirmation
if [ "$confirmation" != "restore" ]; then
  echo "Aborted."
  exit 1
fi

mongorestore --uri="$MONGODB_URI" --archive="$BACKUP_DIR/database.archive" --gzip --drop
if [ -f "$BACKUP_DIR/uploads.tar.gz" ]; then
  UPLOAD_DIR="${UPLOAD_DIR:-./uploads}"
  tar -xzf "$BACKUP_DIR/uploads.tar.gz" -C "$(dirname "$UPLOAD_DIR")"
fi
echo "Restore completed from $BACKUP_DIR"
