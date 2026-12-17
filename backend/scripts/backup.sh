#!/usr/bin/env bash
set -euo pipefail

: "${MONGODB_URI:?Set MONGODB_URI or export it from .env}"
UPLOAD_DIR="${UPLOAD_DIR:-./uploads}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
TARGET="${1:-backups/$TIMESTAMP}"

mkdir -p "$TARGET"
mongodump --uri="$MONGODB_URI" --archive="$TARGET/database.archive" --gzip
if [ -d "$UPLOAD_DIR" ]; then
  tar -czf "$TARGET/uploads.tar.gz" -C "$(dirname "$UPLOAD_DIR")" "$(basename "$UPLOAD_DIR")"
fi
printf '%s\n' "$TARGET" > backups/LATEST
echo "Backup written to $TARGET"
