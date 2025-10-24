NotifiEd backend — development notes

Quick start (Windows PowerShell)

1) (Optional) Create a venv inside backend and activate it:

   cd backend
   python -m venv .venv
   & .\.venv\Scripts\Activate.ps1

2) Install requirements (if not already):

   pip install -r ..\requirements.txt

3) Start the server (the start script will activate the venv if present):

   & ..\backend\start-backend.ps1

Notes
- Ensure the `python` and `uvicorn` used to run the app have the project requirements installed. If you installed requirements into a different interpreter (for example Anaconda), either run uvicorn with that Python executable or install requirements into the Python on your PATH.
- The app mounts `./uploads` for serving uploaded files when using local storage. Ensure the folder exists or create it:

   mkdir uploads

- For frontend dev with Vite, set `VITE_ALLOWED_ORIGINS` if your dev server runs on a nonstandard port.
- To run alembic migrations in dev automatically, set the `AUTO_MIGRATE` environment variable before starting the server. Alembic must be available in the active Python environment.

Troubleshooting
- If you see `ModuleNotFoundError` for e.g. `sqlmodel`, check the Python used to run uvicorn and install `requirements.txt` into that interpreter.
- On Windows with spaces in the Python path, use the PowerShell call operator `&` to run the Python executable, e.g. `& "C:\Program Files\Python313\python.exe" -m uvicorn backend.app.main:app --reload`.
