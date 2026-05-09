param(
  [string]$MigrationPath = "sql/001_initial_quotations.sql"
)

$ErrorActionPreference = "Stop"

if (-not $env:DATABASE_URL) {
  $env:DATABASE_URL = "postgresql://axis:axis_dev_password@localhost:5432/axis_os"
}

if (-not (Get-Command psql -ErrorAction SilentlyContinue)) {
  throw "psql is not installed or not available in PATH. Use Docker exec, Supabase SQL Editor, pgAdmin, or DBeaver as documented in Obsidian/06-Implementation/Local-Database-Setup.md."
}

psql "$env:DATABASE_URL" -f $MigrationPath
