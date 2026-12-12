param(
    [string]$NodeVersion = "26.13.1",
    [string]$PostgresVersion = "18.7-4",
    [string]$PostgresSha256 = "876970DC052A2D519510D746AD71F48950257F9311EE7884B85B5002E890B714"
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

$pgExeName = "postgresql-18-windows-x64.exe"
$pgExePath = Join-Path $installDir $pgExeName
$pgDownloadUrl = "https://get.enterprisedb.com/postgresql/postgresql-$PostgresVersion-windows-x64.exe"

if (!(Test-Path $pgExePath)) {
    Write-Host "Downloading $pgExeName (PostgreSQL $PostgresVersion) from $pgDownloadUrl..."
    Invoke-WebRequest -Uri $pgDownloadUrl -OutFile $pgExePath -UseBasicParsing
}

if ($PostgresSha256) {
    $expectedPgHash = $PostgresSha256.Trim().ToUpperInvariant()
    $actualPgHash = (Get-FileHash -Path $pgExePath -Algorithm SHA256).Hash.ToUpperInvariant()
    if ($actualPgHash -ne $expectedPgHash) {
        Remove-Item -Force $pgExePath
        throw "Checksum mismatch for ${pgExeName}: expected $expectedPgHash, got $actualPgHash"
    }
    Write-Host "Verified $pgExeName (SHA-256: $actualPgHash)"
} else {
    Write-Host "Found $pgExeName (SHA-256 verification skipped)"
}

$isccCmd = Get-Command iscc -ErrorAction SilentlyContinue
$isccPath = if ($isccCmd) {
    $isccCmd.Source
} else {
    @(
        "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe",
        "$env:ProgramFiles\Inno Setup 6\ISCC.exe",
        "$env:LOCALAPPDATA\Programs\Inno Setup 6\ISCC.exe"
    ) | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
}

if ($isccPath) {
    Write-Host "Found Inno Setup 6 compiler: $isccPath"
} else {
    Write-Host "Inno Setup 6 compiler (ISCC.exe) not found in PATH or standard install directories."
    Write-Host "Install via: winget install JRSoftware.InnoSetup"
}
