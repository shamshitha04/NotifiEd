# CampusCompass — Development quickstart

This project includes both a Node/Express+Vite frontend and a Python FastAPI backend.

Quick steps to run the frontend (Windows PowerShell)

1. Install Node.js (LTS)
   - Download the Windows installer (MSI) from https://nodejs.org and run it.
   - Ensure "Add to PATH" is enabled (default). Restart your terminal after install.

2. Use the convenience script to verify Node and start the dev server

```powershell
cd "C:\Users\shams\OneDrive\Desktop\NotifiEd\CampusCompass"
# the script will open the Node.js download page if Node is missing,
# otherwise it will run `npm install` then `npm run dev` in your console.
.\scripts\check-node.ps1
```

Notes
- The dev server serves both API and client in development (Express + Vite). By default it listens on port 5000. Open http://localhost:5000 in your browser.
- If you prefer using `nvm-windows`, install it and then `nvm install lts` / `nvm use lts` before running the script.

Troubleshooting
- If `node` or `npm` is not recognized after installing Node, close/reopen your terminal or add `C:\Program Files\nodejs` to your PATH and restart PowerShell.
- To change the dev port (5000) temporarily:

```powershell
$env:PORT = 6000
npm run dev
```

If anything fails, copy the terminal output here and I will help debug further.
