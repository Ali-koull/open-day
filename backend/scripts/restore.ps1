param(
  [string]$BackupDir = $(if (Test-Path "backups/LATEST") { Get-Content "backups/LATEST" } else { "" })
)

if (-not $env:MONGODB_URI) { throw "Set MONGODB_URI first." }
if (-not $BackupDir -or -not (Test-Path $BackupDir)) { throw "Usage: .\scripts\restore.ps1 backups/<timestamp>" }

$confirmation = Read-Host "This will replace the database. Type 'restore' to continue"
if ($confirmation -ne "restore") { Write-Host "Aborted."; exit 1 }

mongorestore --uri="$env:MONGODB_URI" --archive="$BackupDir/database.archive" --gzip --drop
if (Test-Path "$BackupDir/uploads.tar.gz") {
  $uploadDir = if ($env:UPLOAD_DIR) { $env:UPLOAD_DIR } else { "./uploads" }
  tar -xzf "$BackupDir/uploads.tar.gz" -C (Split-Path $uploadDir -Parent)
}
Write-Host "Restore completed from $BackupDir"
