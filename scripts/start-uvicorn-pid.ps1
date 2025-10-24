param(
    [int]$Port = 8000
)

# Resolve repo root (scripts is inside repo)
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = Resolve-Path (Join-Path $scriptDir '..')

Write-Host "Starting uvicorn in background from $repoRoot on port $Port..."

$argsList = @('-m','uvicorn','backend.app.main:app','--host','127.0.0.1','--port',$Port.ToString())

$proc = Start-Process -FilePath python -ArgumentList $argsList -WorkingDirectory $repoRoot -PassThru

if ($proc -and $proc.Id) {
    $pidFile = Join-Path $scriptDir 'uvicorn.pid'
    $proc.Id | Out-File -FilePath $pidFile -Encoding ascii
    Write-Host "Started uvicorn with PID $($proc.Id) -> pidfile: $pidFile"
    exit 0
} else {
    Write-Error "Failed to start uvicorn process"
    exit 1
}
