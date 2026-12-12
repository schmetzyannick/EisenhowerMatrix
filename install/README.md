# EisenhowerMatrix Windows Installer

The EOL binaries (`node-v16.14.2-x64.msi`, `postgresql-14.2-2-windows-x64.exe`, `innosetup-6.2.0.exe`, and `EisenhowerMatrixInstaller.exe`) were removed from Git.

## Building the Installer

1. Build the production app from the repo root:
   ```powershell
   npm ci --ignore-scripts
   npm run build:prod
   ```
2. Fetch and verify the Node.js 26 x64 MSI and PostgreSQL 18 x64 installer, and check for Inno Setup 6:
   ```powershell
   .\install\download-deps.ps1
   ```
3. If Inno Setup 6 is not installed yet, install it (`winget install JRSoftware.InnoSetup`).
4. Compile `install\Eisenhowermatrix.iss` with Inno Setup (`iscc .\install\Eisenhowermatrix.iss`, or `& "C:\Program Files (x86)\Inno Setup 6\ISCC.exe" .\install\Eisenhowermatrix.iss` if not in `PATH`) to output `install\EisenhowerMatrixInstaller.exe` (or pass `/DNODE=... /DPG=...` to override filenames).
