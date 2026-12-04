# EisenhowerMatrix Windows Installer

The EOL binaries (`node-v16.14.2-x64.msi`, `postgresql-14.2-2-windows-x64.exe`, `innosetup-6.2.0.exe`, and `EisenhowerMatrixInstaller.exe`) were removed from Git.

## Building the Installer

1. Build the production app from the repo root:
   ```powershell
   npm ci --ignore-scripts
   npm run build:prod
   ```
2. Fetch and verify the Node.js 26 x64 MSI and check prerequisites:
   ```powershell
   .\install\download-deps.ps1
   ```
3. Place the official PostgreSQL 18 Windows x64 installer at `install\postgresql-18-windows-x64.exe` (from [EnterpriseDB](https://www.enterprisedb.com/downloads/postgres-postgresql-downloads)) and install Inno Setup 6 (`winget install JRSoftware.InnoSetup`).
4. Compile `install\Eisenhowermatrix.iss` with Inno Setup (`iscc .\install\Eisenhowermatrix.iss`) to output `install\EisenhowerMatrixInstaller.exe` (or pass `/DNODE=... /DPG=...` to override filenames).
