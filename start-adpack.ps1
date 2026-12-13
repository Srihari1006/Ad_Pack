<#
.SYNOPSIS
    Starts the AdPack FastAPI backend and React Vite frontend in separate terminals.

.DESCRIPTION
    Performs preflight checks for Python, Node.js, backend dependencies, frontend
    dependencies, and port availability without overwriting existing .env files or user data.
    Launches both services in separate PowerShell terminal windows and verifies they respond.

.EXAMPLE
    .\start-adpack.ps1

.EXAMPLE
    .\start-adpack.ps1 -CheckOnly
#>
[CmdletBinding()]
param(
    [int]$BackendPort = 8000,
    [int]$FrontendPort = 5173,
    [switch]$CheckOnly
)

$ErrorActionPreference = 'Stop'

function Write-Step {
    param([string]$Message)
    Write-Host "[AdPack] $Message" -ForegroundColor Cyan
}

function Write-Success {
    param([string]$Message)
    Write-Host "[OK]     $Message" -ForegroundColor Green
}

function Write-Fail {
    param([string]$Message)
    Write-Host "[ERROR]  $Message" -ForegroundColor Red
}

function Test-TcpPortInUse {
    param([int]$Port)
    $listeners = [System.Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners()
    return ($listeners | Where-Object { $_.Port -eq $Port } | Measure-Object).Count -gt 0
}

function Ensure-EnvFileFromExample {
    param(
        [string]$EnvPath,
        [string]$ExamplePath,
        [string]$Label
    )
    if (Test-Path -LiteralPath $EnvPath) {
        Write-Success "Preserving existing $Label"
        return
    }
    if (Test-Path -LiteralPath $ExamplePath) {
        Copy-Item -LiteralPath $ExamplePath -Destination $EnvPath -ErrorAction Stop
        Write-Success "Created $Label from example template"
    }
}

$ProjectRoot = $PSScriptRoot
$BackendDir = Join-Path $ProjectRoot 'backend'
$FrontendDir = Join-Path $ProjectRoot 'frontend'

try {
    Write-Step "Running AdPack startup preflight checks in $ProjectRoot"

    if (-not (Test-Path -LiteralPath $BackendDir) -or -not (Test-Path -LiteralPath $FrontendDir)) {
        throw "Expected 'backend' and 'frontend' directories under '$ProjectRoot'."
    }

    # 1. Check Python installation
    $VenvPython = Join-Path $BackendDir '.venv\Scripts\python.exe'
    $GlobalPython = Get-Command python -ErrorAction SilentlyContinue
    if (Test-Path -LiteralPath $VenvPython) {
        $PythonExe = $VenvPython
        $pythonVersion = (& $PythonExe --version 2>&1) | Out-String
        Write-Success "Python virtual environment found ($($pythonVersion.Trim()))"
    } elseif ($GlobalPython) {
        $PythonExe = $GlobalPython.Source
        $pythonVersion = (& $PythonExe --version 2>&1) | Out-String
        Write-Success "System Python found ($($pythonVersion.Trim()))"
    } else {
        throw "Python is not installed or not on PATH. Install Python 3.11+ and create backend\.venv."
    }

    # 2. Check Node.js and npm installation
    $NodeCmd = Get-Command node -ErrorAction SilentlyContinue
    $NpmCmd = Get-Command npm -ErrorAction SilentlyContinue
    if (-not $NodeCmd -or -not $NpmCmd) {
        throw "Node.js / npm is not installed or not on PATH. Install Node.js LTS from https://nodejs.org/."
    }
    $nodeVersion = (& $NodeCmd.Source -v 2>&1) | Out-String
    $npmVersion = (& $NpmCmd.Source -v 2>&1) | Out-String
    Write-Success "Node.js $($nodeVersion.Trim()) and npm v$($npmVersion.Trim()) found"

    # 3. Check backend dependencies
    & $PythonExe -c "import fastapi, uvicorn, pydantic, pydantic_settings" 2>$null
    if ($LASTEXITCODE -ne 0) {
        throw "Backend Python dependencies are missing for '$PythonExe'. Run: cd backend; .\.venv\Scripts\python.exe -m pip install -r requirements.txt"
    }
    Write-Success "Backend dependencies verified (fastapi, uvicorn, pydantic, pydantic-settings)"

    # 4. Check frontend dependencies
    $NodeModulesDir = Join-Path $FrontendDir 'node_modules'
    if (-not (Test-Path -LiteralPath $NodeModulesDir)) {
        throw "Frontend dependencies are missing ('frontend\node_modules' not found). Run: cd frontend; npm install"
    }
    Write-Success "Frontend dependencies verified (node_modules present)"

    # 5. Preserve existing .env files and user data
    Ensure-EnvFileFromExample -EnvPath (Join-Path $BackendDir '.env') -ExamplePath (Join-Path $BackendDir '.env.example') -Label 'backend/.env'
    Ensure-EnvFileFromExample -EnvPath (Join-Path $FrontendDir '.env') -ExamplePath (Join-Path $FrontendDir '.env.example') -Label 'frontend/.env'

    # 6. Verify ports are free
    if (Test-TcpPortInUse -Port $BackendPort) {
        throw "Port $BackendPort is already in use. Stop the existing backend process or pass -BackendPort <port>."
    }
    if (Test-TcpPortInUse -Port $FrontendPort) {
        throw "Port $FrontendPort is already in use. Stop the existing frontend process or pass -FrontendPort <port>."
    }
    Write-Success "Ports $BackendPort (backend) and $FrontendPort (frontend) are available"

    if ($CheckOnly) {
        Write-Host ""
        Write-Success "CheckOnly complete. All prerequisites passed."
        exit 0
    }

    # 7. Launch backend and frontend in separate terminals
    $ShellExe = (Get-Process -Id $PID).Path
    if (-not $ShellExe) {
        $ShellExe = 'powershell.exe'
    }

    $BackendTitle = "AdPack Backend (FastAPI :$BackendPort)"
    $FrontendTitle = "AdPack Frontend (Vite :$FrontendPort)"

    $BackendCommand = "`$Host.UI.RawUI.WindowTitle = '$BackendTitle'; & '$PythonExe' -m uvicorn app.main:app --reload --host 127.0.0.1 --port $BackendPort"
    $FrontendCommand = "`$Host.UI.RawUI.WindowTitle = '$FrontendTitle'; npm run dev -- --port $FrontendPort"

    Write-Step "Starting FastAPI backend in a new terminal..."
    $BackendProc = Start-Process -FilePath $ShellExe -WorkingDirectory $BackendDir -ArgumentList @('-NoExit', '-Command', $BackendCommand) -PassThru

    Write-Step "Starting React Vite frontend in a new terminal..."
    $FrontendProc = Start-Process -FilePath $ShellExe -WorkingDirectory $FrontendDir -ArgumentList @('-NoExit', '-Command', $FrontendCommand) -PassThru

    # 8. Wait briefly and verify both services respond cleanly
    $BackendUrl = "http://127.0.0.1:$BackendPort"
    $HealthUrl = "$BackendUrl/api/v1/health"
    $DocsUrl = "$BackendUrl/docs"
    $FrontendUrl = "http://localhost:$FrontendPort"

    $backendReady = $false
    $frontendReady = $false
    $deadline = (Get-Date).AddSeconds(15)

    while ((Get-Date) -lt $deadline -and (-not $backendReady -or -not $frontendReady)) {
        if ($BackendProc.HasExited) {
            throw "Backend terminal exited unexpectedly (exit code $($BackendProc.ExitCode))."
        }
        if ($FrontendProc.HasExited) {
            throw "Frontend terminal exited unexpectedly (exit code $($FrontendProc.ExitCode))."
        }

        if (-not $backendReady) {
            try {
                $resp = Invoke-WebRequest -Uri $HealthUrl -UseBasicParsing -TimeoutSec 2
                if ($resp.StatusCode -eq 200) { $backendReady = $true }
            } catch {}
        }

        if (-not $frontendReady) {
            try {
                $resp = Invoke-WebRequest -Uri $FrontendUrl -UseBasicParsing -TimeoutSec 2
                if ($resp.StatusCode -eq 200) { $frontendReady = $true }
            } catch {}
        }

        if (-not $backendReady -or -not $frontendReady) {
            Start-Sleep -Milliseconds 500
        }
    }

    if (-not $backendReady) {
        throw "Backend did not respond at $HealthUrl within 15 seconds. Check the '$BackendTitle' terminal window."
    }
    if (-not $frontendReady) {
        throw "Frontend did not respond at $FrontendUrl within 15 seconds. Check the '$FrontendTitle' terminal window."
    }

    Write-Host ""
    Write-Host "==========================================================" -ForegroundColor Blue
    Write-Host "  AdPack Local Development Environment is Running" -ForegroundColor White
    Write-Host "==========================================================" -ForegroundColor Blue
    Write-Host "  Frontend App  : $FrontendUrl" -ForegroundColor Green
    Write-Host "  Backend API   : $BackendUrl" -ForegroundColor Green
    Write-Host "  Health Check  : $HealthUrl" -ForegroundColor Cyan
    Write-Host "  Swagger Docs  : $DocsUrl" -ForegroundColor Cyan
    Write-Host "  Backend PID   : $($BackendProc.Id)" -ForegroundColor Gray
    Write-Host "  Frontend PID  : $($FrontendProc.Id)" -ForegroundColor Gray
    Write-Host "----------------------------------------------------------" -ForegroundColor Blue
    Write-Host "  To stop: press Ctrl+C in each terminal window, or close them." -ForegroundColor Yellow
    Write-Host "==========================================================" -ForegroundColor Blue
}
catch {
    Write-Host ""
    Write-Fail $_.Exception.Message
    exit 1
}
