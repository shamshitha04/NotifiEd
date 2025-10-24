# NotifiEd Backend — Development notes

Quick start (PowerShell)

1. (Optional) Create & activate a virtual environment
```powershell
python -m venv .venv
& .\.venv\Scripts\Activate.ps1
```

2. Install Python dependencies
```powershell
pip install -r requirements.txt
```

3. Start the backend dev server
```powershell
# If you created/activated the venv, the start-backend.ps1 script will prefer it.
.\start-backend.ps1
```

Notes & troubleshooting
- The script creates an `uploads/` directory if missing to avoid StaticFiles mount errors.
- If startup fails with an alembic/AUTO_MIGRATE error, unset `AUTO_MIGRATE` for the session:
```powershell
Remove-Item Env:\AUTO_MIGRATE -ErrorAction SilentlyContinue
```
- If you see `ModuleNotFoundError`, ensure you installed the requirements into the same Python used to run the script. Use `Get-Command python` in PowerShell to inspect which Python will run.

If the server fails to start, copy the terminal traceback here and I will help debug further.
