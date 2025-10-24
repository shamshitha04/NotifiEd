#!/usr/bin/env pwsh
Set-Location "C:\Users\shams\OneDrive\Desktop\NotifiEd\CampusCompass"
$env:NODE_ENV="development"
$env:SKIP_VITE="1"
npx tsx server/index.ts