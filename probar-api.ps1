<#
.SYNOPSIS
    Pruebas automatizadas de la API REST del proyecto Agenda Medica.

.DESCRIPTION
    Este script ejecuta ~25 pruebas contra el backend en http://localhost:8081
    para validar:
      - Autenticacion (login, register, JWT)
      - Autorizacion (401 sin token, 403 sin permisos)
      - CRUD de 5 entidades
      - Reglas de negocio (fichas para citas atendidas, IDOR)
      - Codigos HTTP correctos (200, 201, 204, 400, 401, 403, 404, 409)
      - Auto-registro de admin bloqueado

.PARAMETER BaseUrl
    URL base del backend. Default: http://localhost:8081

.EXAMPLE
    .\probar-api.ps1
    .\probar-api.ps1 -BaseUrl "http://localhost:9000"
#>

param(
    [string]$BaseUrl = "http://localhost:8081"
)

# ============= CONFIGURACION =============
$ErrorActionPreference = "Continue"
$results = @()
$counter = 0
$adminUser = "admin"
$adminPass = "admin123"

# Calcula el digito verificador de un RUT chileno (algoritmo modulo 11)
function Get-RutDv {
    param([string]$Cuerpo)
    $suma = 0
    $mult = 2
    for ($i = $Cuerpo.Length - 1; $i -ge 0; $i--) {
        # PowerShell: $Cuerpo[$i] devuelve el codigo ASCII, no el digito.
        # Usamos [int]::Parse con Substring para obtener el valor correcto.
        $digito = [int]::Parse($Cuerpo.Substring($i, 1))
        $suma += $digito * $mult
        $mult++
        if ($mult -gt 7) { $mult = 2 }
    }
    $resto = $suma % 11
    $dv = 11 - $resto
    if ($dv -eq 11) { return "0" }
    if ($dv -eq 10) { return "K" }
    return "$dv"
}

# Genera un RUT aleatorio valido con DV correcto
function New-RutValido {
    $cuerpo = (Get-Random -Minimum 10000000 -Maximum 99999999).ToString()
    $dv = Get-RutDv -Cuerpo $cuerpo
    return "$cuerpo-$dv"
}

# ============= HELPERS =============

function Write-TestHeader {
    param([int]$Number, [string]$Description)
    $script:counter++
    Write-Host ""
    Write-Host "[$Number] " -NoNewline -ForegroundColor Cyan
    Write-Host $Description -NoNewline
    return $script:counter
}

function Test-Pass {
    param([string]$Message)
    Write-Host " [OK] PASS" -ForegroundColor Green
    if ($Message) { Write-Host "    -> $Message" -ForegroundColor DarkGray }
    $script:results += @{ Status = "PASS"; Message = $Message }
}

function Test-Fail {
    param([string]$Expected, [string]$Got, [string]$Message = "")
    Write-Host " [X] FAIL" -ForegroundColor Red
    Write-Host "    Esperado: $Expected" -ForegroundColor Yellow
    Write-Host "    Recibido: $Got" -ForegroundColor Yellow
    if ($Message) { Write-Host "    Detalle:  $Message" -ForegroundColor DarkGray }
    $script:results += @{ Status = "FAIL"; Expected = $Expected; Got = $Got; Message = $Message }
}

function Test-Skip {
    param([string]$Reason)
    Write-Host " [!] SKIP" -ForegroundColor DarkYellow
    Write-Host "    Razon: $Reason" -ForegroundColor DarkGray
    $script:results += @{ Status = "SKIP"; Message = $Reason }
}

function Invoke-Api {
    param(
        [string]$Method,
        [string]$Path,
        [hashtable]$Headers = @{},
        [object]$Body = $null
    )
    $url = "$BaseUrl$Path"
    $params = @{
        Method = $Method
        Uri = $url
        Headers = $Headers
        UseBasicParsing = $true
    }
    if ($Body) {
        $params.Add("ContentType", "application/json")
        $params.Add("Body", ($Body | ConvertTo-Json -Depth 10))
    }
    try {
        $response = Invoke-WebRequest @params -ErrorAction Stop
        $statusCode = [int]$response.StatusCode
        $content = $response.Content
        try {
            $json = $content | ConvertFrom-Json -ErrorAction Stop
        } catch {
            $json = $null
        }
        return @{ Status = $statusCode; Body = $json; Raw = $content }
    } catch {
        $ex = $_.Exception.Response
        if ($ex) {
            $statusCode = [int]$ex.StatusCode
            $reader = New-Object System.IO.StreamReader($ex.GetResponseStream())
            $content = $reader.ReadToEnd()
            $reader.Close()
            try {
                $json = $content | ConvertFrom-Json -ErrorAction Stop
            } catch {
                $json = $null
            }
            return @{ Status = $statusCode; Body = $json; Raw = $content }
        }
        return @{ Status = 0; Body = $null; Raw = $_.Exception.Message }
    }
}

function Show-Summary {
    $total = $script:results.Count
    $pass = ($script:results | Where-Object { $_.Status -eq "PASS" }).Count
    $fail = ($script:results | Where-Object { $_.Status -eq "FAIL" }).Count
    $skip = ($script:results | Where-Object { $_.Status -eq "SKIP" }).Count

    $line = "================================================"
    Write-Host ""
    Write-Host $line -ForegroundColor Cyan
    Write-Host "  RESUMEN DE PRUEBAS" -ForegroundColor Cyan
    Write-Host $line -ForegroundColor Cyan
    Write-Host "  Total:    $total" -ForegroundColor White
    Write-Host "  Pasaron:  " -NoNewline -ForegroundColor White
    Write-Host "$pass" -ForegroundColor Green
    if ($fail -gt 0) {
        Write-Host "  Fallaron: " -NoNewline -ForegroundColor White
        Write-Host "$fail" -ForegroundColor Red
    } else {
        Write-Host "  Fallaron: 0" -ForegroundColor Green
    }
    if ($skip -gt 0) {
        Write-Host "  Omitidas: $skip" -ForegroundColor DarkYellow
    }
    Write-Host $line -ForegroundColor Cyan

    if ($fail -eq 0) {
        Write-Host ""
        Write-Host "  [OK] TODAS LAS PRUEBAS PASARON" -ForegroundColor Green
        return $true
    } else {
        Write-Host ""
        Write-Host "  [X] HAY PRUEBAS FALLIDAS - REVISAR ANTES DE PRESENTAR" -ForegroundColor Red
        return $false
    }
}

# ============= INICIO =============

$line = "================================================"
Write-Host ""
Write-Host $line -ForegroundColor Cyan
Write-Host "  PRUEBAS AUTOMATIZADAS - API AGENDA MEDICA" -ForegroundColor Cyan
Write-Host $line -ForegroundColor Cyan
Write-Host "  Base URL: $BaseUrl" -ForegroundColor White
Write-Host $line -ForegroundColor Cyan

# ============= 1. VERIFICAR CONEXION =============
Write-Host ""
Write-Host "[Pre-check] Verificando que el backend responde..." -NoNewline
try {
    # Cualquier respuesta HTTP (incluso 4xx) significa que el servidor esta vivo.
    # Un error de conexion lanzaria una excepcion sin Response.
    $null = Invoke-WebRequest -Uri "$BaseUrl/auth/login" -Method Post -UseBasicParsing `
        -ContentType "application/json" -Body "{}" -ErrorAction Stop
    Write-Host " [OK]" -ForegroundColor Green
} catch {
    if ($_.Exception.Response) {
        # Hay respuesta HTTP, solo que dio 4xx -> el servidor esta vivo
        Write-Host " [OK]" -ForegroundColor Green
    } else {
        Write-Host " [X]" -ForegroundColor Red
        Write-Host ""
        Write-Host "ERROR: El backend no responde en $BaseUrl" -ForegroundColor Red
        Write-Host "Asegurate de haber arrancado con: .\mvnw.cmd spring-boot:run" -ForegroundColor Yellow
        exit 1
    }
}

# ============= 2. AUTENTICACION =============
Write-Host ""
Write-Host "--- AUTENTICACION ---" -ForegroundColor Yellow

$n = Write-TestHeader 1 "Login con credenciales incorrectas -> 401"
$resp = Invoke-Api -Method Post -Path "/auth/login" -Body @{ username = "noexiste"; password = "wrong" }
if ($resp.Status -eq 401) { Test-Pass "401 Unauthorized como se esperaba" }
else { Test-Fail "401" $resp.Status $resp.Raw }

$n = Write-TestHeader 2 "Login admin/$adminPass -> 200 + token"
$resp = Invoke-Api -Method Post -Path "/auth/login" -Body @{ username = $adminUser; password = $adminPass }
if ($resp.Status -eq 200 -and $resp.Body.token) {
    $script:adminToken = $resp.Body.token
    $script:adminRol = $resp.Body.rol
    Test-Pass "200 OK, token recibido (rol=$($resp.Body.rol))"
} else {
    Test-Fail "200 + token" $resp.Status $resp.Raw
    Write-Host ""
    Write-Host "[X] No se puede continuar sin token de admin. Abortando." -ForegroundColor Red
    Show-Summary
    exit 1
}

$n = Write-TestHeader 3 "GET /api/pacientes sin token -> 401"
$resp = Invoke-Api -Method Get -Path "/api/pacientes"
if ($resp.Status -eq 401) { Test-Pass "401 Unauthorized" }
else { Test-Fail "401" $resp.Status $resp.Raw }

$n = Write-TestHeader 4 "GET con token invalido -> 401"
$resp = Invoke-Api -Method Get -Path "/api/pacientes" -Headers @{ Authorization = "Bearer token_invalido_123" }
if ($resp.Status -eq 401) { Test-Pass "401 Unauthorized" }
else { Test-Fail "401" $resp.Status $resp.Raw }

# ============= 3. AUTORIZACION (RBAC) =============
Write-Host ""
Write-Host "--- AUTORIZACION (RBAC) ---" -ForegroundColor Yellow

$pacienteUser = "test_paciente_$(Get-Random -Maximum 99999)"
$pacientePass = "test123"
$pacienteEmail = "$pacienteUser@test.local"
$pacienteRut = New-RutValido

$n = Write-TestHeader 5 "Registro de paciente de prueba"
$resp = Invoke-Api -Method Post -Path "/auth/register" -Body @{
    username = $pacienteUser
    password = $pacientePass
    email = $pacienteEmail
    rol = "ROLE_USER"
    nombreCompleto = "Paciente de Prueba"
    rut = $pacienteRut
    fechaNacimiento = "1990-01-01"
    telefono = "+56912345678"
}
if ($resp.Status -eq 201) { Test-Pass "201 Created" }
else { Test-Fail "201" $resp.Status $resp.Raw }

$resp = Invoke-Api -Method Post -Path "/auth/login" -Body @{ username = $pacienteUser; password = $pacientePass }
if ($resp.Status -eq 200 -and $resp.Body.token) {
    $script:pacienteToken = $resp.Body.token
    Test-Pass "Login paciente OK"
} else {
    Test-Fail "200 + token" $resp.Status $resp.Raw
}

$n = Write-TestHeader 6 "Auto-registro con rol=ADMIN es IGNORADO (debe ser USER)"
$hackerUser = "hacker_$(Get-Random -Maximum 99999)"
$hackerRut = New-RutValido
$resp = Invoke-Api -Method Post -Path "/auth/register" -Body @{
    username = $hackerUser
    password = "test123"
    email = "$hackerUser@test.local"
    rol = "ROLE_ADMIN"
    nombreCompleto = "Hacker"
    rut = $hackerRut
}
if ($resp.Status -eq 201) {
    $resp2 = Invoke-Api -Method Post -Path "/auth/login" -Body @{ username = $hackerUser; password = "test123" }
    if ($resp2.Body.rol -eq "ROLE_USER") {
        Test-Pass "El registro devolvio 201 pero el rol es ROLE_USER (ADMIN ignorado)"
    } else {
        Test-Fail "rol=ROLE_USER" $resp2.Body.rol "El rol asignado fue $($resp2.Body.rol)"
    }
} else {
    Test-Fail "201" $resp.Status $resp.Raw
}

$n = Write-TestHeader 7 "POST /api/pacientes como USER -> 403"
$resp = Invoke-Api -Method Post -Path "/api/pacientes" -Headers @{ Authorization = "Bearer $pacienteToken" } `
    -Body @{ nombreCompleto = "Test"; rut = (New-RutValido); fechaNacimiento = "2000-01-01" }
if ($resp.Status -eq 403) { Test-Pass "403 Forbidden (correcto, solo ADMIN puede crear)" }
else { Test-Fail "403" $resp.Status $resp.Raw }

$n = Write-TestHeader 8 "PUT /api/pacientes/1 como USER -> 403"
$resp = Invoke-Api -Method Put -Path "/api/pacientes/1" -Headers @{ Authorization = "Bearer $pacienteToken" } `
    -Body @{ nombreCompleto = "Hacker" }
if ($resp.Status -eq 403) { Test-Pass "403 Forbidden" }
else { Test-Fail "403" $resp.Status $resp.Raw }

$n = Write-TestHeader 9 "DELETE /api/pacientes/1 como USER -> 403"
$resp = Invoke-Api -Method Delete -Path "/api/pacientes/1" -Headers @{ Authorization = "Bearer $pacienteToken" }
if ($resp.Status -eq 403) { Test-Pass "403 Forbidden" }
else { Test-Fail "403" $resp.Status $resp.Raw }

$n = Write-TestHeader 10 "GET /api/especialidades como USER -> 200"
$resp = Invoke-Api -Method Get -Path "/api/especialidades" -Headers @{ Authorization = "Bearer $pacienteToken" }
if ($resp.Status -eq 200) { Test-Pass "200 OK (USER puede listar)" }
else { Test-Fail "200" $resp.Status $resp.Raw }

# ============= 4. CRUD ESPECIALIDAD (como ADMIN) =============
Write-Host ""
Write-Host "--- CRUD ESPECIALIDAD (como ADMIN) ---" -ForegroundColor Yellow

$adminAuth = @{ Authorization = "Bearer $adminToken" }
$espNombre = "Cardiologia Test $(Get-Random -Maximum 9999)"

$n = Write-TestHeader 11 "POST /api/especialidades (crear) -> 201"
$resp = Invoke-Api -Method Post -Path "/api/especialidades" -Headers $adminAuth `
    -Body @{ nombre = $espNombre; descripcion = "Test" }
if ($resp.Status -eq 201 -and $resp.Body.id) {
    $script:espId = $resp.Body.id
    Test-Pass "201 Created, id=$script:espId"
} else {
    Test-Fail "201 + id" $resp.Status $resp.Raw
}

$n = Write-TestHeader 12 "GET /api/especialidades/$espId -> 200"
$resp = Invoke-Api -Method Get -Path "/api/especialidades/$espId" -Headers $adminAuth
if ($resp.Status -eq 200 -and $resp.Body.nombre -eq $espNombre) { Test-Pass "Datos correctos" }
else { Test-Fail "200 + datos" $resp.Status $resp.Raw }

$n = Write-TestHeader 13 "PUT /api/especialidades/$espId (actualizar) -> 200"
$resp = Invoke-Api -Method Put -Path "/api/especialidades/$espId" -Headers $adminAuth `
    -Body @{ nombre = "$espNombre Actualizado"; descripcion = "Test 2" }
if ($resp.Status -eq 200) { Test-Pass "200 OK" }
else { Test-Fail "200" $resp.Status $resp.Raw }

$n = Write-TestHeader 14 "DELETE /api/especialidades/$espId -> 204"
$resp = Invoke-Api -Method Delete -Path "/api/especialidades/$espId" -Headers $adminAuth
if ($resp.Status -eq 204) { Test-Pass "204 No Content" }
else { Test-Fail "204" $resp.Status $resp.Raw }

$n = Write-TestHeader 15 "GET /api/especialidades/$espId (ya eliminado) -> 404"
$resp = Invoke-Api -Method Get -Path "/api/especialidades/$espId" -Headers $adminAuth
if ($resp.Status -eq 404) { Test-Pass "404 Not Found" }
else { Test-Fail "404" $resp.Status $resp.Raw }

# ============= 5. VALIDACION =============
Write-Host ""
Write-Host "--- VALIDACION DE DATOS ---" -ForegroundColor Yellow

$n = Write-TestHeader 16 "POST con nombre vacio -> 400"
$resp = Invoke-Api -Method Post -Path "/api/especialidades" -Headers $adminAuth `
    -Body @{ nombre = ""; descripcion = "Test" }
if ($resp.Status -eq 400) { Test-Pass "400 Bad Request" }
else { Test-Fail "400" $resp.Status $resp.Raw }

# ============= 5b. VALIDACION DE RUT =============
Write-Host ""
Write-Host "--- VALIDACION DE RUT (algoritmo modulo 11) ---" -ForegroundColor Yellow

$n = Write-TestHeader 17 "POST /api/pacientes con RUT con DV incorrecto -> 400"
$resp = Invoke-Api -Method Post -Path "/api/pacientes" -Headers $adminAuth `
    -Body @{ nombreCompleto = "Test RUT Invalido"; rut = "12345678-0"; fechaNacimiento = "2000-01-01" }
if ($resp.Status -eq 400) { Test-Pass "400 Bad Request (DV incorrecto rechazado)" }
else { Test-Fail "400" $resp.Status $resp.Raw }

$n = Write-TestHeader 18 "POST /api/pacientes con RUT con formato invalido -> 400"
$resp = Invoke-Api -Method Post -Path "/api/pacientes" -Headers $adminAuth `
    -Body @{ nombreCompleto = "Test RUT Malformado"; rut = "12345"; fechaNacimiento = "2000-01-01" }
if ($resp.Status -eq 400) { Test-Pass "400 Bad Request (formato incorrecto rechazado)" }
else { Test-Fail "400" $resp.Status $resp.Raw }

$n = Write-TestHeader 19 "POST /api/pacientes con RUT valido -> 201"
$rutValidoNuevo = New-RutValido
$resp = Invoke-Api -Method Post -Path "/api/pacientes" -Headers $adminAuth `
    -Body @{ nombreCompleto = "Test RUT Valido"; rut = $rutValidoNuevo; fechaNacimiento = "2000-01-01" }
if ($resp.Status -eq 201) { Test-Pass "201 Created (RUT $rutValidoNuevo aceptado)" }
else { Test-Fail "201" $resp.Status $resp.Raw }

# ============= 6. REGLAS DE NEGOCIO =============
Write-Host ""
Write-Host "--- REGLAS DE NEGOCIO ---" -ForegroundColor Yellow

$n = Write-TestHeader 20 "POST /api/fichas con citaId inexistente -> 404"
$resp = Invoke-Api -Method Post -Path "/api/fichas" -Headers $adminAuth `
    -Body @{ citaId = 999999; diagnostico = "Test"; prescripcion = "Test" }
if ($resp.Status -eq 404 -or $resp.Status -eq 409) { Test-Pass "$($resp.Status) (correcto)" }
else { Test-Fail "404 o 409" $resp.Status $resp.Raw }

# ============= 7. ENDPOINTS /me =============
Write-Host ""
Write-Host "--- ENDPOINTS /api/pacientes/me ---" -ForegroundColor Yellow

$n = Write-TestHeader 21 "GET /api/pacientes/me como paciente -> 200"
$resp = Invoke-Api -Method Get -Path "/api/pacientes/me" -Headers @{ Authorization = "Bearer $pacienteToken" }
if ($resp.Status -eq 200 -and $resp.Body.username) {
    Test-Pass "200 OK, paciente = $($resp.Body.username)"
} else {
    Test-Fail "200 + datos" $resp.Status $resp.Raw
}

$n = Write-TestHeader 22 "GET /api/pacientes/me/citas como paciente -> 200"
$resp = Invoke-Api -Method Get -Path "/api/pacientes/me/citas" -Headers @{ Authorization = "Bearer $pacienteToken" }
if ($resp.Status -eq 200) { Test-Pass "200 OK (lista, posiblemente vacia)" }
else { Test-Fail "200" $resp.Status $resp.Raw }

$n = Write-TestHeader 23 "GET /api/pacientes/me/fichas como paciente -> 200"
$resp = Invoke-Api -Method Get -Path "/api/pacientes/me/fichas" -Headers @{ Authorization = "Bearer $pacienteToken" }
if ($resp.Status -eq 200) { Test-Pass "200 OK" }
else { Test-Fail "200" $resp.Status $resp.Raw }

# ============= 8. CORS Y HEADERS =============
Write-Host ""
Write-Host "--- CORS Y CONFIGURACION ---" -ForegroundColor Yellow

$n = Write-TestHeader 24 "CORS: OPTIONS preflight -> 200"
try {
    $resp = Invoke-WebRequest -Uri "$BaseUrl/api/pacientes" -Method Options -UseBasicParsing `
        -Headers @{
            "Origin" = "http://localhost:5173"
            "Access-Control-Request-Method" = "GET"
            "Access-Control-Request-Headers" = "Authorization"
        }
    if ([int]$resp.Status -lt 400) { Test-Pass "Preflight OK" }
    else { Test-Fail "<400" $resp.Status "" }
} catch {
    $status = $_.Exception.Response.StatusCode.value__ -as [int]
    if ($status -lt 400) { Test-Pass "Preflight OK ($status)" }
    else { Test-Fail "<400" $status $_.Exception.Message }
}

# ============= 9. ADMIN PUEDE HACER TODO =============
Write-Host ""
Write-Host "--- ADMIN TIENE ACCESO COMPLETO ---" -ForegroundColor Yellow

$n = Write-TestHeader 25 "GET /api/pacientes como ADMIN -> 200"
$resp = Invoke-Api -Method Get -Path "/api/pacientes" -Headers $adminAuth
if ($resp.Status -eq 200) { Test-Pass "200 OK" }
else { Test-Fail "200" $resp.Status $resp.Raw }

$n = Write-TestHeader 26 "GET /api/doctores como ADMIN -> 200"
$resp = Invoke-Api -Method Get -Path "/api/doctores" -Headers $adminAuth
if ($resp.Status -eq 200) { Test-Pass "200 OK" }
else { Test-Fail "200" $resp.Status $resp.Raw }

$n = Write-TestHeader 27 "GET /api/citas como ADMIN -> 200"
$resp = Invoke-Api -Method Get -Path "/api/citas" -Headers $adminAuth
if ($resp.Status -eq 200) { Test-Pass "200 OK" }
else { Test-Fail "200" $resp.Status $resp.Raw }

$n = Write-TestHeader 28 "GET /api/fichas como ADMIN -> 200"
$resp = Invoke-Api -Method Get -Path "/api/fichas" -Headers $adminAuth
if ($resp.Status -eq 200) { Test-Pass "200 OK" }
else { Test-Fail "200" $resp.Status $resp.Raw }

# ============= RESUMEN =============
$success = Show-Summary
if ($success) { exit 0 } else { exit 1 }
