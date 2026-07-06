$process = Start-Process -FilePath "cmd.exe" -ArgumentList "/c", "mvnw.cmd spring-boot:run > C:\Proyectoweb\proyectofinal\AgendaMedica\backend.log 2>&1" -WorkingDirectory "C:\Proyectoweb\proyectofinal\AgendaMedica\Agenda_Medica_Backend" -PassThru -WindowStyle Hidden
Start-Sleep -Seconds 60

# Login admin
$body = @{ username = "admin"; password = "admin123" } | ConvertTo-Json
$r = Invoke-WebRequest -Uri "http://localhost:8081/auth/login" -Method Post -UseBasicParsing -ContentType "application/json" -Body $body -ErrorAction Stop
$token = ($r.Content | ConvertFrom-Json).token

# Obtener un paciente y un doctor
Write-Host "=== Listar pacientes ==="
try {
    $r = Invoke-WebRequest -Uri "http://localhost:8081/api/pacientes" -Method Get -UseBasicParsing -Headers @{Authorization="Bearer $token"} -ErrorAction Stop
    $pacs = $r.Content | ConvertFrom-Json
    Write-Host "Hay $($pacs.Count) pacientes"
    if ($pacs.Count -gt 0) {
        Write-Host "Primer paciente: id=$($pacs[0].id), nombre=$($pacs[0].nombreCompleto)"
    }
} catch {
    $ex = $_.Exception.Response
    $reader = New-Object System.IO.StreamReader($ex.GetResponseStream())
    Write-Host "GET /api/pacientes FAIL: $($ex.StatusCode) -> $($reader.ReadToEnd())"
    $reader.Close()
}

Write-Host "`n=== Listar doctores ==="
try {
    $r = Invoke-WebRequest -Uri "http://localhost:8081/api/doctores" -Method Get -UseBasicParsing -Headers @{Authorization="Bearer $token"} -ErrorAction Stop
    $docs = $r.Content | ConvertFrom-Json
    Write-Host "Hay $($docs.Count) doctores"
    if ($docs.Count -gt 0) {
        Write-Host "Primer doctor: id=$($docs[0].id), nombre=$($docs[0].nombreCompleto)"
    }
} catch {
    $ex = $_.Exception.Response
    $reader = New-Object System.IO.StreamReader($ex.GetResponseStream())
    Write-Host "GET /api/doctores FAIL: $($ex.StatusCode) -> $($reader.ReadToEnd())"
    $reader.Close()
}

# Test 1: Crear cita con pacienteId y doctorId como INT (lo que envia el frontend)
Write-Host "`n=== Test 1: Crear cita con INT ==="
$body = @{
    pacienteId = 1
    doctorId = 7
    fecha = "2026-12-15"
    hora = "10:00"
    notas = "Test 1"
} | ConvertTo-Json
try {
    $r = Invoke-WebRequest -Uri "http://localhost:8081/api/citas" -Method Post -UseBasicParsing -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body $body -ErrorAction Stop
    Write-Host "OK: $($r.StatusCode) -> $($r.Content)"
} catch {
    $ex = $_.Exception.Response
    $reader = New-Object System.IO.StreamReader($ex.GetResponseStream())
    Write-Host "FAIL: $($ex.StatusCode) -> $($reader.ReadToEnd())"
    $reader.Close()
}

# Test 2: Sin notas
Write-Host "`n=== Test 2: Crear cita sin notas ==="
$body = @{
    pacienteId = 1
    doctorId = 7
    fecha = "2026-12-15"
    hora = "11:00"
} | ConvertTo-Json
try {
    $r = Invoke-WebRequest -Uri "http://localhost:8081/api/citas" -Method Post -UseBasicParsing -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body $body -ErrorAction Stop
    Write-Host "OK: $($r.StatusCode)"
} catch {
    $ex = $_.Exception.Response
    $reader = New-Object System.IO.StreamReader($ex.GetResponseStream())
    Write-Host "FAIL: $($ex.StatusCode) -> $($reader.ReadToEnd())"
    $reader.Close()
}

# Test 3: Paciente inexistente
Write-Host "`n=== Test 3: pacienteId que no existe ==="
$body = @{
    pacienteId = 99999
    doctorId = 7
    fecha = "2026-12-15"
    hora = "12:00"
} | ConvertTo-Json
try {
    $r = Invoke-WebRequest -Uri "http://localhost:8081/api/citas" -Method Post -UseBasicParsing -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body $body -ErrorAction Stop
    Write-Host "OK: $($r.StatusCode)"
} catch {
    $ex = $_.Exception.Response
    $reader = New-Object System.IO.StreamReader($ex.GetResponseStream())
    Write-Host "FAIL: $($ex.StatusCode) -> $($reader.ReadToEnd())"
    $reader.Close()
}

# Test 4: Doctor inexistente
Write-Host "`n=== Test 4: doctorId que no existe ==="
$body = @{
    pacienteId = 1
    doctorId = 99999
    fecha = "2026-12-15"
    hora = "13:00"
} | ConvertTo-Json
try {
    $r = Invoke-WebRequest -Uri "http://localhost:8081/api/citas" -Method Post -UseBasicParsing -ContentType "application/json" -Headers @{Authorization="Bearer $token"} -Body $body -ErrorAction Stop
    Write-Host "OK: $($r.StatusCode)"
} catch {
    $ex = $_.Exception.Response
    $reader = New-Object System.IO.StreamReader($ex.GetResponseStream())
    Write-Host "FAIL: $($ex.StatusCode) -> $($reader.ReadToEnd())"
    $reader.Close()
}

# Test 5: Sin Content-Type (probar lo que pasa si el navegador no lo envia)
Write-Host "`n=== Test 5: Sin Content-Type ==="
$body = '{"pacienteId":1,"doctorId":7,"fecha":"2026-12-15","hora":"14:00","notas":"test"}'
try {
    $r = Invoke-WebRequest -Uri "http://localhost:8081/api/citas" -Method Post -UseBasicParsing -Headers @{Authorization="Bearer $token"} -Body $body -ErrorAction Stop
    Write-Host "OK: $($r.StatusCode)"
} catch {
    $ex = $_.Exception.Response
    $reader = New-Object System.IO.StreamReader($ex.GetResponseStream())
    Write-Host "FAIL: $($ex.StatusCode) -> $($reader.ReadToEnd())"
    $reader.Close()
}

Get-Process -Id $process.Id -ErrorAction SilentlyContinue | Stop-Process -Force
Get-Process -Name "java" -ErrorAction SilentlyContinue | Stop-Process -Force
Remove-Item "C:\Proyectoweb\proyectofinal\AgendaMedica\backend.log" -ErrorAction SilentlyContinue
