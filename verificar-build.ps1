<#
.SYNOPSIS
    Verifica que backend y frontend compilan correctamente.

.DESCRIPTION
    Ejecuta `mvnw clean compile` en el backend y `npm run build` en el frontend.
    Reporta el resultado de cada uno y un resumen final.

.EXAMPLE
    .\verificar-build.ps1
#>

$ErrorActionPreference = "Continue"

# Detectar el directorio raíz del proyecto (donde está este script)
if ($PSScriptRoot) {
    $rootDir = $PSScriptRoot
} else {
    $rootDir = (Get-Location).Path
}

$backendDir = Join-Path $rootDir "Agenda_Medica_Backend"
$frontendDir = Join-Path $rootDir "Agenda_Medica_Frontend"

$line = "================================================"

Write-Host ""
Write-Host $line -ForegroundColor Cyan
Write-Host "  VERIFICACION DE COMPILACION" -ForegroundColor Cyan
Write-Host $line -ForegroundColor Cyan
Write-Host "  Backend:  $backendDir" -ForegroundColor White
Write-Host "  Frontend: $frontendDir" -ForegroundColor White
Write-Host $line -ForegroundColor Cyan

$backendOk = $false
$frontendOk = $false

# ============= BACKEND =============
Write-Host ""
Write-Host "[1/2] Compilando BACKEND (Spring Boot)..." -ForegroundColor Yellow
Write-Host "      Ejecutando: mvnw.cmd clean compile" -ForegroundColor DarkGray

if (-not (Test-Path $backendDir)) {
    Write-Host "  [X] ERROR: No existe el directorio $backendDir" -ForegroundColor Red
} else {
    Push-Location $backendDir
    try {
        $output = & cmd /c "mvnw.cmd clean compile" 2>&1
        $exitCode = $LASTEXITCODE
        if ($exitCode -eq 0) {
            Write-Host "  [OK] Backend compila correctamente" -ForegroundColor Green
            $backendOk = $true
            $compiled = $output | Select-String -Pattern "Compiling (\d+) source files" | Select-Object -First 1
            if ($compiled) { Write-Host "        $($compiled.Line.Trim())" -ForegroundColor DarkGray }
        } else {
            Write-Host "  [X] Backend FALLO al compilar (exit code: $exitCode)" -ForegroundColor Red
            Write-Host "        Ultimas lineas del log:" -ForegroundColor Yellow
            $output | Select-Object -Last 15 | ForEach-Object { Write-Host "        $_" -ForegroundColor DarkGray }
        }
    } finally {
        Pop-Location
    }
}

# ============= FRONTEND =============
Write-Host ""
Write-Host "[2/2] Compilando FRONTEND (React + Vite)..." -ForegroundColor Yellow
Write-Host "      Ejecutando: npm run build" -ForegroundColor DarkGray

if (-not (Test-Path $frontendDir)) {
    Write-Host "  [X] ERROR: No existe el directorio $frontendDir" -ForegroundColor Red
} else {
    Push-Location $frontendDir
    try {
        if (-not (Test-Path "node_modules")) {
            Write-Host "  [!] node_modules no existe. Ejecutando npm install primero..." -ForegroundColor Yellow
            $installOutput = & cmd /c "npm install --no-audit --no-fund" 2>&1
            if ($LASTEXITCODE -ne 0) {
                Write-Host "  [X] npm install fallo" -ForegroundColor Red
                $installOutput | Select-Object -Last 10 | ForEach-Object { Write-Host "        $_" -ForegroundColor DarkGray }
                Pop-Location
                Write-Host ""
                Write-Host $line -ForegroundColor Red
                Write-Host "  [X] INSTALACION DE DEPENDENCIAS FALLO" -ForegroundColor Red
                Write-Host $line -ForegroundColor Red
                exit 1
            }
        }

        $output = & cmd /c "npm run build" 2>&1
        $exitCode = $LASTEXITCODE
        if ($exitCode -eq 0) {
            Write-Host "  [OK] Frontend compila correctamente" -ForegroundColor Green
            $frontendOk = $true
            $bundle = $output | Select-String -Pattern "dist/assets/index-\S+\.js" | Select-Object -First 1
            if ($bundle) {
                Write-Host "        Bundle: $($bundle.Line.Trim())" -ForegroundColor DarkGray
            }
        } else {
            Write-Host "  [X] Frontend FALLO al compilar (exit code: $exitCode)" -ForegroundColor Red
            Write-Host "        Ultimas lineas del log:" -ForegroundColor Yellow
            $output | Select-Object -Last 15 | ForEach-Object { Write-Host "        $_" -ForegroundColor DarkGray }
        }
    } finally {
        Pop-Location
    }
}

# ============= RESUMEN =============
Write-Host ""
Write-Host $line -ForegroundColor Cyan
Write-Host "  RESUMEN" -ForegroundColor Cyan
Write-Host $line -ForegroundColor Cyan
if ($backendOk) {
    Write-Host "  Backend:  [OK]" -ForegroundColor Green
} else {
    Write-Host "  Backend:  [X] FALLO" -ForegroundColor Red
}
if ($frontendOk) {
    Write-Host "  Frontend: [OK]" -ForegroundColor Green
} else {
    Write-Host "  Frontend: [X] FALLO" -ForegroundColor Red
}
Write-Host $line -ForegroundColor Cyan

if ($backendOk -and $frontendOk) {
    Write-Host ""
    Write-Host "  [OK] TODO OK - puedes arrancar backend y frontend" -ForegroundColor Green
    Write-Host ""
    Write-Host "  Proximos pasos:" -ForegroundColor Cyan
    Write-Host "    1. cd Agenda_Medica_Backend ; .\mvnw.cmd spring-boot:run" -ForegroundColor White
    Write-Host "    2. (en otra terminal) cd Agenda_Medica_Frontend ; npm run dev" -ForegroundColor White
    Write-Host "    3. Abrir http://localhost:5173" -ForegroundColor White
    Write-Host "    4. Login: admin / admin123" -ForegroundColor White
    Write-Host ""
    exit 0
} else {
    Write-Host ""
    Write-Host "  [X] HAY ERRORES - revisa los logs arriba antes de continuar" -ForegroundColor Red
    Write-Host ""
    exit 1
}
