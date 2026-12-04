param(
    [string]$NodeVersion = "26.13.1"
)

$ErrorActionPreference = "Stop"
$installDir = $PSScriptRoot

$nodeMsiName = "node-v$NodeVersion-x64.msi"
$nodeMsiPath = Join-Path $installDir $nodeMsiName
$nodeBaseUrl = "https://nodejs.org/dist/v$NodeVersion"

if (!(Test-Path $nodeMsiPath)) {
    Write-Host "Downloading $nodeMsiName from $nodeBaseUrl..."
    Invoke-WebRequest -Uri "$nodeBaseUrl/$nodeMsiName" -OutFile $nodeMsiPath
}

Write-Host "Verifying SHA-256 against $nodeBaseUrl/SHASUMS256.txt..."
$shasums = (Invoke-WebRequest -Uri "$nodeBaseUrl/SHASUMS256.txt" -UseBasicParsing).Content -split "`n"
$expectedLine = $shasums | Where-Object { $_ -match "\s+$nodeMsiName\s*$" } | Select-Object -First 1
if (-not $expectedLine) {
    throw "Could not find checksum for $nodeMsiName in SHASUMS256.txt"
}
$expectedHash = ($expectedLine.Trim() -split "\s+")[0].ToUpperInvariant()
$actualHash = (Get-FileHash -Path $nodeMsiPath -Algorithm SHA256).Hash.ToUpperInvariant()
if ($actualHash -ne $expectedHash) {
    Remove-Item -Force $nodeMsiPath
    throw "Checksum mismatch for ${nodeMsiName}: expected $expectedHash, got $actualHash"
}
Write-Host "Verified $nodeMsiName (SHA-256: $actualHash)"

$pgExePath = Join-Path $installDir "postgresql-18-windows-x64.exe"
if (!(Test-Path $pgExePath)) {
    Write-Host "PostgreSQL 18 installer not found at $pgExePath."
    Write-Host "Download the official Windows x86-64 installer from https://www.enterprisedb.com/downloads/postgres-postgresql-downloads"
    Write-Host "and save it as $pgExePath (or install via 'winget install PostgreSQL.PostgreSQL.18')."
}

if (!(Get-Command iscc -ErrorAction SilentlyContinue)) {
    Write-Host "Inno Setup 6 compiler (iscc.exe) not found in PATH."
    Write-Host "Install via: winget install JRSoftware.InnoSetup"
}
