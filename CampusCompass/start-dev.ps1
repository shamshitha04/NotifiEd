# NotifiEd Development Environment Startup
Write-Host "Starting NotifiEd Development Environment..." -ForegroundColor Cyan
Write-Host ""

# Navigate to the correct directory
Set-Location "C:\Users\shams\OneDrive\Desktop\NotifiEd\CampusCompass"

Write-Host "Working directory: $(Get-Location)" -ForegroundColor Yellow
Write-Host ""

# Kill any existing processes on our ports
Write-Host "Cleaning up existing processes..." -ForegroundColor Magenta
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

Write-Host "Starting both servers with concurrently..." -ForegroundColor Green
Write-Host ""
Write-Host "Backend:  http://localhost:5000" -ForegroundColor Blue
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Green
Write-Host ""

# Run the development servers
npm run dev