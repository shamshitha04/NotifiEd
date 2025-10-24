# Start script for NotifiEd backend (PowerShell)
# Usage: from project root (or backend folder), run:
#   & .\backend\start-backend.ps1

$ScriptRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition

# If a venv exists at ./backend/.venv, try to activate it
$venvActivate = Join-Path $ScriptRoot ".venv\Scripts\Activate.ps1"
if (Test-Path $venvActivate) {
    Write-Host "Activating virtual environment at $venvActivate"
    & $venvActivate
} else {
    Write-Host "No virtualenv found at $venvActivate - will use the current Python environment"
}

# Locate python on PATH
$pythonCmd = (Get-Command python -ErrorAction SilentlyContinue)
if (-not $pythonCmd) {
    Write-Host "ERROR: 'python' not found on PATH. Please install Python or activate a virtualenv." -ForegroundColor Red
    exit 1
}

Write-Host "Starting uvicorn backend.app.main:app on http://0.0.0.0:8000"
& $pythonCmd.Source -m uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000
