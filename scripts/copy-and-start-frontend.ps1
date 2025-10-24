<#
Simplified helper: copy repository to a local destination, install frontend deps, and start dev server.
Compatible with Windows PowerShell 5.1.
#>

param(
    [string]$RepoRoot = (Get-Location).Path,
    [string]$DestRoot = 'C:\dev',
    [switch]$SkipCopy,
    [switch]$SkipStart,
    [switch]$RunInNewWindow
)

function Write-Log { param($m) Write-Host "[copy-start] $m" }

try { $repoRootResolved = Resolve-Path -Path $RepoRoot } catch { Write-Error "Cannot resolve RepoRoot: $RepoRoot"; exit 2 }

$repoName = Split-Path -Path $repoRootResolved -Leaf
$destRepo = Join-Path -Path $DestRoot -ChildPath $repoName

Write-Log "Source: $repoRootResolved"
Write-Log "Destination root: $DestRoot"
Write-Log "Final destination: $destRepo"

if (-not $SkipCopy) {
    New-Item -ItemType Directory -Force -Path $DestRoot | Out-Null
    Write-Log "Starting copy (robocopy) -- this may take a few minutes..."
    $excludes = @('.git','node_modules','myenv','venv','.venv','dist')
    $xdArgs = @()
    foreach ($e in $excludes) { $xdArgs += "/XD `"$e`"" }
    $xdArgsStr = $xdArgs -join ' '
    $robocopyCmd = "robocopy `"$repoRootResolved`" `"$destRepo`" /MIR /Z /NFL /NDL /NJH /NJS $xdArgsStr"
    Write-Log "Running: $robocopyCmd"
    cmd.exe /c $robocopyCmd
    if ($LASTEXITCODE -ge 8) { Write-Error "robocopy failed with exitcode $LASTEXITCODE"; exit $LASTEXITCODE }
    Write-Log "Copy finished."
} else { Write-Log "Skipping copy (SkipCopy set). Using existing path: $destRepo" }

# Move into CampusCompass folder
$clientRoot = Join-Path $destRepo 'CampusCompass'
if (-not (Test-Path $clientRoot)) { Write-Error "Expected folder not found: $clientRoot"; exit 3 }
Set-Location $clientRoot

Write-Log "Checking node/npm availability..."
try { $nodeV = (& node -v) 2>&1; $npmV = (& npm -v) 2>&1; Write-Log "node: $nodeV | npm: $npmV" } catch { Write-Error "node/npm not found in PATH."; exit 4 }

if (Test-Path 'package-lock.json') { Write-Log "Running npm ci --prefer-offline --no-audit --progress=false"; npm ci --prefer-offline --no-audit --progress=false; $installExit = $LASTEXITCODE } else { Write-Log "Running npm install --no-audit --progress=false"; npm install --no-audit --progress=false; $installExit = $LASTEXITCODE }
if ($installExit -ne 0) { Write-Error "npm install/ci failed with exit code $installExit"; exit $installExit }

Write-Log "Dependencies installed. Preparing to start dev server."
if ($SkipStart) { Write-Log "SkipStart set — exiting after install."; exit 0 }

# Ensure NODE_ENV for this session
$env:NODE_ENV = 'development'

if ($RunInNewWindow) {
    Write-Log "Starting dev server in a new window."
    # create a small batch file to avoid quoting issues
    $cmdFile = Join-Path $clientRoot '.__start_dev.cmd'
    $cmdContent = "@echo off`r`ncd /d \"$clientRoot\"`r`nnpm run dev"
    Set-Content -Path $cmdFile -Value $cmdContent -Encoding ASCII
    Start-Process -FilePath $cmdFile -WorkingDirectory $clientRoot -WindowStyle Normal
    Write-Log "Dev server started in new window via $cmdFile"
    Write-Log "Dev server started in new window."
    exit 0
} else {
    Write-Log "Starting dev server in this window (foreground). Use Ctrl+C to stop."
    npm run dev
    $runExit = $LASTEXITCODE
    Write-Log "Dev server exited with code $runExit"
    exit $runExit
}
