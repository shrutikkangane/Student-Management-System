# Acadentra Campus Management Platform

Acadentra is a React + Vite campus management platform. It supports a complete local presentation mode using sample records and demo-only account registration/login, plus the existing Express/MySQL REST API mode.

## Requirements

- Node.js **22 LTS, version 22.12 or newer**. Vite 8 can also run on Node 20.19+, but this project intentionally pins Node 22 and does not support Node 20.14.
- npm 10 or newer
- MySQL 8 only when using the live backend mode

Check the active terminal runtime before installing or starting:

```powershell
node --version
npm --version
```

## Run the local demo

Copy `.env.example` to `.env.local` if it does not already exist. Keep:

```dotenv
VITE_ENABLE_SEED_DATA=true
VITE_DEMO_AUTH=true
VITE_API_BASE_URL=http://localhost:5000/api
VITE_API_TIMEOUT_MS=10000
```

Then, at the project root:

```powershell
npm ci
npm run dev
```

Open `http://localhost:5173`. In demo mode, create an account on the Register page, then log in with that email/password. Demo accounts and password hashes are saved in browser LocalStorage; session state also persists across refreshes. This is presentation-only authentication and must not be used for real accounts or production data.

## Resolve a busy Vite port safely

The Vite server uses port 5173 with `strictPort`, so it exits clearly rather than silently starting a second server on another port. Inspect the listener first:

```powershell
netstat -ano | Select-String ':5173'
$vitePid = 10468 # replace with the LISTENING PID shown above
Get-Process -Id $vitePid | Select-Object Id, ProcessName, Path
Get-CimInstance Win32_Process -Filter "ProcessId = $vitePid" | Select-Object ProcessId, ExecutablePath, CommandLine
```

Check its command line before stopping it. Stop only a Node process you recognize as this project's Vite process:

```powershell
# After confirming it is this project's Vite process:
Stop-Process -Id $vitePid
```

If the process has already exited but Vite still reports a project lock conflict, inspect `node_modules/.vite/lock/*`. This project lock records the owning PID and project root. Remove that lock directory only after confirming the recorded PID is no longer running and the root matches this checkout:

```powershell
$lock = Get-ChildItem node_modules/.vite/lock -Filter '*.json' -ErrorAction SilentlyContinue | Select-Object -First 1
if ($lock) {
  $owner = Get-Content $lock.FullName | ConvertFrom-Json
  $projectRoot = [System.IO.Path]::GetFullPath((Get-Location).Path).TrimEnd('\')
  $lockPath = [System.IO.Path]::GetFullPath((Resolve-Path node_modules/.vite/lock).Path)
  $expectedLockPath = [System.IO.Path]::GetFullPath((Join-Path $projectRoot 'node_modules/.vite/lock'))
  $ownerRoot = [System.IO.Path]::GetFullPath($owner.root)
  $ownerStillRunning = Get-Process -Id $owner.pid -ErrorAction SilentlyContinue
  $lockIsForThisProject = $ownerRoot -eq $projectRoot -and $lockPath -eq $expectedLockPath
  if ($lockIsForThisProject -and !$ownerStillRunning) {
    # Vite normally recovers this itself. Only remove this exact verified project lock if restart still fails.
    Remove-Item -LiteralPath $lockPath -Recurse
  } else {
    'Lock owner is active or the lock belongs to another project; leave it alone.'
  }
}
```

## Use the REST backend

Set `VITE_ENABLE_SEED_DATA=false` and `VITE_DEMO_AUTH=false` in `.env.local`, configure `backend/.env`, then run the API and frontend in separate terminals. Follow [docs/AUTHENTICATION_API.md](docs/AUTHENTICATION_API.md) and [deployment.md](deployment.md). The backend mode does not use demo credentials or fall back to sample records.

The backend hashes real account passwords and uses server-issued HttpOnly sessions. Demo passwords/hashes in browser storage are not server authentication. Never use demo mode for real student data.
