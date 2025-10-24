#!/usr/bin/env pwsh
# Start backend and frontend servers for NotifiEd application

# Navigate to project directory
Set-Location "C:\Users\shams\OneDrive\Desktop\NotifiEd\CampusCompass"

# Set environment variables for backend
$env:NODE_ENV = "development"
$env:SKIP_VITE = "1"

Write-Host "Starting backend server on port 5000..." -ForegroundColor Green
Start-Process -FilePath "powershell" -ArgumentList "-Command", "cd 'C:\Users\shams\OneDrive\Desktop\NotifiEd\CampusCompass'; `$env:NODE_ENV='development'; `$env:SKIP_VITE='1'; npx tsx server/index.ts" -WindowStyle Hidden

Start-Sleep -Seconds 3

Write-Host "Starting frontend server..." -ForegroundColor Green
Start-Process -FilePath "powershell" -ArgumentList "-Command", "cd 'C:\Users\shams\OneDrive\Desktop\NotifiEd\CampusCompass'; npm run dev:frontend" -WindowStyle Hidden

Write-Host "Both servers should be starting..." -ForegroundColor Yellow
Write-Host "Backend: http://localhost:5000" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:5173+ (check console for actual port)" -ForegroundColor Cyan

# Keep the script running
Read-Host -Prompt "Press Enter to stop servers"