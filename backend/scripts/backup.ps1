param(
  [string]$Target = "backups/$(Get-Date -Format 'yyyyMMddTHHmmssZ')"
)

if (-not $env:MONGODB_URI) { throw "Set MONGODB_URI first." }
$uploadDir = if ($env:UPLOAD_DIR) { $env:UPLOAD_DIR } else { "./uploads" }

New-Item -ItemType Directory -Force -Path $Target | Out-Null
mongodump --uri="$env:MONGODB_URI" --archive="$Target/database.archive" --gzip
if (Test-Path $uploadDir) {
  tar -czf "$Target/uploads.tar.gz" -C (Split-Path $uploadDir -Parent) (Split-Path $uploadDir -Leaf)
}
New-Item -ItemType Directory -Force -Path "backups" | Out-Null
Set-Content -Path "backups/LATEST" -Value $Target
Write-Host "Backup written to $Target"
