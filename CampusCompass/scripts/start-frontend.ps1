# Convenience script to start the frontend dev server.
# It delegates to check-node.ps1 which will open the Node.js download page if Node/npm are not installed.

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
& "$scriptDir\check-node.ps1"
