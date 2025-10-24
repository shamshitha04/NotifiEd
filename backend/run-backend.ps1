# Run NotifiEd backend (PowerShell)
# Usage: from project root, run:
#   & .\backend\run-backend.ps1

# If a venv exists at ./backend/.venv, activate it
$venvPath = Join-Path $PSScriptRoot ".venv\Scripts\Activate.ps1"
if (Test-Path $venvPath) {
    Write-Host "Activating virtual environment at ./backend/.venv"
    & $venvPath
} else {
    Write-Host "No virtualenv found at ./backend/.venv - will use the current Python environment"
}

# Start uvicorn using the python on PATH (or the activated venv)
Write-Host "Starting uvicorn backend.app.main:app on http://0.0.0.0:8000"
& python -m uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000
