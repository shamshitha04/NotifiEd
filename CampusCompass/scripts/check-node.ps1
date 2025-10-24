# Check for Node.js and either open installer or run the dev server.
# Usage: Open PowerShell in this repo and run: .\scripts\check-node.ps1

$ErrorActionPreference = 'Stop'

function Open-NodeDownload {
    Write-Host "Node.js not found in PATH. Opening the Node.js download page in your browser..." -ForegroundColor Yellow
    Start-Process "https://nodejs.org/en/download/"
    Write-Host "After installing Node.js, re-open PowerShell and run this script again." -ForegroundColor Yellow
}

# See if node is available
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmd) {
    Open-NodeDownload
    exit 1
}

Write-Host "Found node: $($nodeCmd.Source)" -ForegroundColor Green
node -v
npm -v

# Move to CampusCompass folder root (one level up from scripts)
Push-Location (Join-Path $PSScriptRoot "..")

Write-Host "Installing npm dependencies (this may take a few minutes)..." -ForegroundColor Cyan
$install = Start-Process npm -ArgumentList 'install' -NoNewWindow -Wait -PassThru
if ($install.ExitCode -ne 0) {
    Write-Host "npm install failed with exit code $($install.ExitCode). See the output above." -ForegroundColor Red
    Pop-Location
    exit $install.ExitCode
}

Write-Host "Starting frontend dev server (npm run dev). Press Ctrl+C to stop." -ForegroundColor Green
# Run dev in the same console so logs are visible
npm run dev

Pop-Location
