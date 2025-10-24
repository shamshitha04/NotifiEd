param(
    [int]$Port = 8000,
    [int]$WaitSeconds = 3
)

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$startScript = Join-Path $scriptDir 'start-uvicorn-pid.ps1'

if (-not (Test-Path $startScript)) { Write-Error "Start script not found: $startScript"; exit 2 }

Write-Host "Launching backend (background)..."
& $startScript -Port $Port

$pidFile = Join-Path $scriptDir 'uvicorn.pid'
$startWait = Get-Date; $maxPidWait = 15
while (-not (Test-Path $pidFile) -and ((Get-Date) - $startWait).TotalSeconds -lt $maxPidWait) { Start-Sleep -Seconds 1 }
if (-not (Test-Path $pidFile)) { Write-Error "PID file not created within $maxPidWait seconds"; exit 3 }

$uvPid = (Get-Content $pidFile | Select-Object -First 1).Trim()
Write-Host "Waiting $WaitSeconds seconds for server to become ready..."; Start-Sleep -Seconds $WaitSeconds

$url = "http://127.0.0.1:$Port/openapi.json"; Write-Host "GET $url"
try {
    $resp = Invoke-RestMethod -Uri $url -TimeoutSec 10
    if ($null -ne $resp) { Write-Host "OpenAPI fetched. title: $($resp.info.title)"; $status = 0 } else { Write-Error "Empty response"; $status = 4 }
} catch { Write-Error ("Failed to fetch {0} : {1}" -f $url, $_.Exception.Message); $status = 5 }

Write-Host "Stopping uvicorn PID $uvPid"
try { Stop-Process -Id $uvPid -ErrorAction SilentlyContinue; Remove-Item $pidFile -ErrorAction SilentlyContinue } catch { Write-Warning ("Failed to stop {0}: {1}" -f $uvPid, $_.Exception.Message) }

Write-Host "Exit status: $status"
exit $status
