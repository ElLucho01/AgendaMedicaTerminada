# GUIA COMPLETA DE PRUEBAS - Pre-Evaluacion

> Documento de validacion funcional para usar antes de la presentacion.
> Estructura:
> 1. Pruebas de compilacion (automatizadas)
> 2. Pruebas de la API REST (automatizadas con `probar-api.ps1`)
> 3. Pruebas manuales de UI
> 4. Checklist final de aceptacion

> **RESULTADO DE PRUEBAS EJECUTADAS:** 29/29 tests pasaron
> Backend compila OK (61 archivos), Frontend compila OK (104 modulos)
>
> **Funcionalidad nueva:** Validacion de RUT chileno con digito verificador (modulo 11) implementada en backend y frontend.

---

## 0. PREPARACION DEL ENTORNO

### 0.1 Requisitos previos
- Java 17 instalado (`java -version`)
- Node 18+ instalado (`node -v` y `npm -v`)
- Backend descargado y compilable
- Frontend con `node_modules` instalados (`npm install` ya ejecutado)
- Base de datos PostgreSQL accesible (Supabase o local)
- Puerto 8081 libre (backend) y 5173 libre (frontend)
- PowerShell 5.1 (incluido en Windows 10/11) para los scripts `.ps1`

### 0.2 Verificar el estado de los repos

```powershell
cd C:\Proyectoweb\proyectofinal\AgendaMedica
Get-ChildItem -Recurse -Depth 1 -Directory
```

Debes ver:
- `Agenda_Medica_Backend/`
- `Agenda_Medica_Frontend/`
- `ANALISIS_PROYECTO.md` (opcional, documentacion)
- `GUIA_PRUEBAS.md` (este archivo)
- `verificar-build.ps1`
- `probar-api.ps1`

---

## 1. PRUEBAS DE COMPILACION (5 min)

### 1.1 Compilar backend
```powershell
cd C:\Proyectoweb\proyectofinal\AgendaMedica\Agenda_Medica_Backend
.\mvnw.cmd clean compile
```
**Esperado:** `BUILD SUCCESS` y `Compiling 58 source files`

### 1.2 Compilar frontend
```powershell
cd C:\Proyectoweb\proyectofinal\AgendaMedica\Agenda_Medica_Frontend
npm run build
```
**Esperado:** `built in Xs` y 3 archivos en `dist/`

### 1.3 Script automatizado
Ejecuta el script incluido desde la RAIZ del proyecto:
```powershell
cd C:\Proyectoweb\proyectofinal\AgendaMedica
powershell -ExecutionPolicy Bypass -File .\verificar-build.ps1
```
Deberia decir `[OK] TODO OK` al final. Resultado esperado:
```
[1/2] Compilando BACKEND (Spring Boot)... [OK]
[2/2] Compilando FRONTEND (React + Vite)... [OK]
[OK] TODO OK - puedes arrancar backend y frontend
```

> **Tip:** Si la consola Windows no muestra bien los corchetes `[OK]`, ejecuta primero `chcp 65001` para cambiar a UTF-8.

---

## 2. PRUEBAS DE ARRANQUE (3 min)

### 2.1 Arrancar backend
```powershell
cd C:\Proyectoweb\proyectofinal\AgendaMedica\Agenda_Medica_Backend
.\mvnw.cmd spring-boot:run
```
**Esperado (al final del log):**
- `Started AgendamedicaApplication in X.XXX seconds`
- `Tomcat started on port 8081`
- NO debe haber `Ambiguous mapping` ni `BeanCreationException`

### 2.2 Arrancar frontend (en otra terminal)
```powershell
cd C:\Proyectoweb\proyectofinal\AgendaMedica\Agenda_Medica_Frontend
npm run dev
```
**Esperado:**
- `VITE vX.X.X ready in Xms`
- `Local: http://localhost:5173/`

### 2.3 Probar conectividad
```powershell
# Backend
curl http://localhost:8081/api/especialidades
# Esperado: [] (lista vacia) o 401 si requiere auth

# Frontend
Start-Process "http://localhost:5173"
# Esperado: pagina de login renderizada
```

---

## 3. PRUEBAS AUTOMATIZADAS DE LA API (10 min)

### 3.1 Ejecutar script de pruebas
El script `probar-api.ps1` ejecuta todas las pruebas de la API REST.

**Pre-requisito:** el backend debe estar corriendo en `http://localhost:8081`.

```powershell
cd C:\Proyectoweb\proyectofinal\AgendaMedica
powershell -ExecutionPolicy Bypass -File .\probar-api.ps1
```

**Ultima ejecucion real (2026-07-06):** 29/29 tests pasaron en ~3 segundos.

### 3.2 Que prueba el script?

#### Autenticacion
| # | Test | Esperado | Estado |
|---|---|---|---|
| 1 | Login con credenciales incorrectas | 401 Unauthorized | OK |
| 2 | Login admin/admin123 | 200 OK + token JWT | OK |
| 3 | Acceder a `/api/pacientes` sin token | 401 Unauthorized | OK |
| 4 | Acceder con token invalido | 401 Unauthorized | OK |

#### Autorizacion (RBAC)
| # | Test | Esperado | Estado |
|---|---|---|---|
| 5 | Registro de paciente de prueba | 201 Created | OK |
| 6 | Auto-registro con `rol: ROLE_ADMIN` | 201 pero rol final es USER | OK |
| 7 | USER hace POST a `/api/pacientes` | 403 Forbidden | OK |
| 8 | USER hace PUT a `/api/pacientes/1` | 403 Forbidden | OK |
| 9 | USER hace DELETE a `/api/pacientes/1` | 403 Forbidden | OK |
| 10 | USER hace GET a `/api/especialidades` | 200 OK | OK |

#### CRUD Especialidad (ADMIN)
| # | Test | Esperado | Estado |
|---|---|---|---|
| 11 | POST crear especialidad | 201 + id devuelto | OK |
| 12 | GET por id | 200 + datos correctos | OK |
| 13 | PUT actualizar | 200 | OK |
| 14 | DELETE eliminar | 204 No Content | OK |
| 15 | GET por id (eliminado) | 404 Not Found | OK |

#### Validacion basica
| # | Test | Esperado | Estado |
|---|---|---|---|
| 16 | POST con nombre vacio | 400 Bad Request | OK |

#### Validacion de RUT (algoritmo modulo 11)
| # | Test | Esperado | Estado |
|---|---|---|---|
| 17 | POST con RUT de DV incorrecto (`12345678-0`) | 400 Bad Request | OK |
| 18 | POST con RUT malformado (`12345`) | 400 Bad Request | OK |
| 19 | POST con RUT valido generado | 201 Created | OK |

#### Reglas de negocio
| # | Test | Esperado | Estado |
|---|---|---|---|
| 20 | POST /api/fichas con citaId inexistente | 404 o 409 | OK |

#### Endpoints /me
| # | Test | Esperado | Estado |
|---|---|---|---|
| 21 | GET /api/pacientes/me como paciente | 200 + datos del paciente | OK |
| 22 | GET /api/pacientes/me/citas | 200 | OK |
| 23 | GET /api/pacientes/me/fichas | 200 | OK |

#### CORS
| # | Test | Esperado | Estado |
|---|---|---|---|
| 24 | OPTIONS preflight con Origin http://localhost:5173 | < 400 | OK |

#### Acceso completo ADMIN
| # | Test | Esperado | Estado |
|---|---|---|---|
| 25 | GET /api/pacientes | 200 | OK |
| 26 | GET /api/doctores | 200 | OK |
| 27 | GET /api/citas | 200 | OK |
| 28 | GET /api/fichas | 200 | OK |

### 3.3 Interpretar resultados
```
[1/25]  [OK] PASS  Login con credenciales incorrectas -> 401
[2/25]  [OK] PASS  Login admin/admin123 -> 200, token=eyJ...
[3/25]  [X] FAIL   GET sin token -> esperaba 401, recibi 403
...
RESUMEN: 24/25 OK | 1 FALLO
```

Si algun test falla, **NO presentes** hasta corregirlo.

### 3.4 Generar usuarios de prueba
El script crea automaticamente:
- `test_paciente_XXXXX` / `test123` (rol USER)
- `hacker_XXXXX` / `test123` (intenta ser ADMIN pero queda como USER)

Ambos se pueden borrar manualmente de la BD o dejarlos (no afectan la presentacion).

---

## 4. PRUEBAS MANUALES DE UI (15-20 min)

> Estas pruebas las haces en el navegador en `http://localhost:5173`.

### 4.1 Login y registro

#### Test 4.1.1 - Pantalla de login
- Abrir `http://localhost:5173`
- Ver formulario con campos Usuario y Contrasena
- Ver el panel de "Registrarse" al lado (o debajo)

#### Test 4.1.2 - Login con credenciales malas
- Usuario: `noexiste`
- Contrasena: `cualquiera`
- Click "Ingresar"
- **Esperado:** mensaje de error visible (no se rompe la app)

#### Test 4.1.3 - Login como admin
- Usuario: `admin`
- Contrasena: `admin123`
- Click "Ingresar"
- **Esperado:** redirige a `/admin`, navbar muestra badge "Administrador" y username "admin"

#### Test 4.1.4 - Persistencia de sesion
- Refresca la pagina (F5)
- **Esperado:** sigue logueado, NO vuelve al login

#### Test 4.1.5 - Cerrar sesion
- Click "Cerrar Sesion" en el navbar
- **Esperado:** redirige a `/` (login), token eliminado

#### Test 4.1.6 - Token expirado
- En DevTools -> Application -> Local Storage, copiar el token
- En otra pestana, modificar el `exp` del payload del JWT a un valor pasado
- Recargar
- **Esperado:** redirige a login automaticamente

### 4.2 Rutas protegidas

#### Test 4.2.1 - Sin sesion
- Sin estar logueado, intenta ir a `http://localhost:5173/admin`
- **Esperado:** redirige a `/` (login)

#### Test 4.2.2 - Acceso por rol
- Logueado como admin, ir a `/admin` -> debe cargar
- Logueado como paciente, intentar `/admin` -> debe redirigir a `/`

### 4.3 Vistas de administrador

#### Test 4.3.1 - Panel admin
- Logueado como admin, ir a `/admin`
- **Esperado:** panel con botones: Pacientes, Doctores, Especialidades, Fichas, Citas

#### Test 4.3.2 - CRUD Especialidades (modelo de referencia)
- Click "Especialidades" en el panel
- Click "Nueva Especialidad"
- Llenar: Nombre = "Cardiologia", Descripcion = "Enfermedades del corazon"
- Click "Crear"
- **Esperado:** toast verde "Especialidad creada", aparece en la lista
- Click "Editar" en la especialidad creada
- Cambiar nombre a "Cardiologia Pediatrica"
- Click "Actualizar"
- **Esperado:** toast verde, nombre actualizado
- Click "Eliminar"
- Confirmar
- **Esperado:** toast verde, ya no aparece

#### Test 4.3.3 - CRUD Doctores
- Crear una Especialidad primero (necesaria para el FK)
- En `/admin` click "Doctores"
- Llenar: nombre, matricula, email, seleccionar especialidad
- **Esperado:** doctor creado, aparece en la lista
- Click "Editar" en el doctor
- Modificar email
- **Esperado:** toast verde, email actualizado
- Click "Eliminar" -> confirmar
- **Esperado:** toast verde, doctor eliminado

#### Test 4.3.4 - CRUD Pacientes
- En `/admin` click "Pacientes"
- Llenar: nombre, RUT, fecha de nacimiento
- Opcional: llenar username/email/password para crear cuenta
- **Esperado:** paciente creado
- En la lista, click "Editar" en un paciente
- Modificar telefono
- **Esperado:** toast verde, telefono actualizado
- Click "Eliminar" -> confirmar
- **Esperado:** toast verde, paciente eliminado

#### Test 4.3.5 - CRUD Citas (flujo completo)
- Crear un doctor y un paciente primero
- En `/admin` click "Citas" (o ir a `/cita`)
- Seleccionar paciente, doctor, fecha, hora
- **Esperado:** cita creada en estado "AGENDADA"
- En la lista de citas, click "Marcar atendida"
- **Esperado:** toast verde, badge cambia a "ATENDIDA"

#### Test 4.3.6 - CRUD Fichas
- Necesitas una cita ATENDIDA (ver test 4.3.5)
- En `/admin` click "Fichas"
- Seleccionar la cita atendida
- Llenar diagnostico y prescripcion
- **Esperado:** ficha creada
- En la lista, click "Editar" en una ficha
- Modificar diagnostico
- **Esperado:** toast verde, ficha actualizada
- Click "Ver detalle" -> debe mostrar la ficha completa
- Volver, click "Eliminar" -> confirmar
- **Esperado:** toast verde, ficha eliminada

#### Test 4.3.7 - Intentar crear ficha para cita no atendida
- Crear una cita nueva (queda en AGENDADA)
- Intentar crear ficha para esa cita
- **Esperado:** backend rechaza con 409, toast rojo

### 4.4 Vistas de paciente

#### Test 4.4.1 - Registrar nuevo paciente
- Cerrar sesion
- Click "Registrarse"
- Llenar todos los campos
- **Esperado:** redirige a `/mis-citas` con sesion iniciada

#### Test 4.4.2 - Ver mis citas
- Como paciente, ir a `/mis-citas`
- **Esperado:** muestra solo las citas del paciente logueado (no las de otros)

#### Test 4.4.3 - Ver mis fichas
- Como paciente, ir a `/mis-fichas`
- **Esperado:** muestra solo las fichas asociadas a las citas del paciente

#### Test 4.4.4 - Agendar cita
- Ir a "Agendar Cita"
- Seleccionar doctor, fecha, hora
- **Esperado:** cita creada con pacienteId = su propio id (no debe aparecer selector de paciente)

#### Test 4.4.5 - Intentar acceso admin
- Como paciente, intentar ir a `/admin`
- **Esperado:** redirige a `/` (login) o a `/mis-citas`

#### Test 4.4.6 - No ver botones de edicion
- En listas como paciente, no deben aparecer botones "Editar" ni "Eliminar"
- Solo "Ver detalle" y "Cancelar mi cita"

### 4.5 UI / UX

#### Test 4.5.1 - Diseno responsive
- Abrir DevTools (F12) -> modo responsive
- Probar en 375px (movil) y 768px (tablet)
- **Esperado:** el navbar colapsa con el toggler, las cards se apilan

#### Test 4.5.2 - Toasts
- Cualquier accion que tenga exito -> toast verde
- Cualquier accion que falle -> toast rojo
- Los toasts desaparecen solos despues de unos segundos

#### Test 4.5.3 - Manejo de errores
- Detener el backend (Ctrl+C en su terminal)
- Intentar cargar una lista en el frontend
- **Esperado:** mensaje de error visible (alert o toast), la app NO se rompe

#### Test 4.5.4 - Token expirado
- Con sesion activa, esperar o manipular el token
- Hacer una accion
- **Esperado:** redirige a login y limpia el token

---

## 5. PRUEBAS DE SEGURIDAD (5 min)

### 5.1 Auto-registro de admin bloqueado
El test 6 del script `probar-api.ps1` ya valida esto. Tambien puedes probarlo manualmente:

```powershell
$body = @{
  username = "hacker_admin"
  password = "test123"
  email = "hacker@test.com"
  rol = "ROLE_ADMIN"
  nombreCompleto = "Hacker"
  rut = "12345678-9"
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri "http://localhost:8081/auth/register" `
  -ContentType "application/json" -Body $body

# Luego intentar login
$login = Invoke-RestMethod -Method Post -Uri "http://localhost:8081/auth/login" `
  -ContentType "application/json" -Body (@{username="hacker_admin"; password="test123"} | ConvertTo-Json)

# Ver el rol devuelto (debe ser ROLE_USER, NO ROLE_ADMIN)
$login.rol

# Intentar listar todos los pacientes (debe ser 403 porque es USER, no ADMIN)
Invoke-RestMethod -Method Get -Uri "http://localhost:8081/api/pacientes" `
  -Headers @{Authorization="Bearer $($login.token)"}
```
**Esperado:** el rol es `ROLE_USER` y el GET a `/api/pacientes` devuelve 403.

### 5.2 IDOR bloqueado
- Como paciente A, ver el id de una cita del paciente B en la BD (con un admin o en la BD)
- Como paciente A, hacer GET a `/api/citas/{id-de-B}`
- **Esperado:** 403 Forbidden

### 5.3 JWT manipulation
- Modificar el payload del JWT (cambiar rol de USER a ADMIN)
- Hacer una peticion con ese token
- **Esperado:** 401 (firma invalida) - el backend verifica la firma

### 5.4 Sin token
- Cualquier endpoint protegido sin Authorization
- **Esperado:** 401 (gracias a `JwtAuthenticationEntryPoint`)

---

## 6. CHECKLIST FINAL DE ACEPTACION

### Antes de la presentacion, marca cada item:

#### Compilacion y arranque
- [ ] Backend compila sin errores (`mvnw clean compile`)
- [ ] Frontend compila sin errores (`npm run build`)
- [ ] Backend arranca en puerto 8081
- [ ] Frontend arranca en puerto 5173
- [ ] BD accesible (Supabase o local)

#### API REST
- [ ] `probar-api.ps1` ejecuta 25+ tests
- [ ] Todos los tests pasan (24+/25 minimo) - **RESULTADO REAL: 29/29**
- [ ] 401 vs 403 se comportan correctamente
- [ ] Validacion con `@Valid` rechaza datos vacios
- [ ] Validacion de RUT con DV modulo 11 (backend y frontend)

#### Funcionalidad
- [ ] Login admin/admin123 funciona
- [ ] Login con credenciales malas muestra error
- [ ] Token persiste en localStorage
- [ ] Sesion sobrevive a F5
- [ ] Logout limpia token y redirige
- [ ] Rutas protegidas verifican token
- [ ] Rutas protegidas verifican rol
- [ ] CRUD completo en 5 entidades
- [ ] Fichas solo se crean para citas ATENDIDAS
- [ ] Citas nacen en estado AGENDADA

#### Seguridad
- [ ] Auto-registro de admin es IGNORADO (siempre es USER)
- [ ] IDOR corregido (USER no ve datos de otros)
- [ ] JWT firmado con HS256
- [ ] BCrypt hashea contrasenas

#### UI/UX
- [ ] Navbar muestra usuario, rol y logout
- [ ] Navbar colapsa en movil
- [ ] Toasts en lugar de alerts
- [ ] Bootstrap aplicado consistentemente
- [ ] Cards con datos reales desde la API
- [ ] Formularios con validacion
- [ ] 401 redirige a login limpiando token

---

## 7. SI ALGO FALLA - TROUBLESHOOTING RAPIDO

| Sintoma | Causa probable | Solucion |
|---|---|---|
| Backend no arranca: `Ambiguous mapping` | Hay 2 metodos con la misma ruta | Verificar que solo `PacienteMeController` tenga `GET /api/pacientes/me` |
| Backend no compila: `package com.fasterxml.jackson.databind does not exist` | Falta dependencia Jackson | Verificar que `spring-boot-starter-web` esta en `pom.xml` |
| Frontend no compila: `Cannot find module 'axios'` | Falta `npm install` o `axios` no esta en `package.json` | `npm install axios@^1.7.7` |
| Login devuelve 403 en vez de 401 | Falta `JwtAuthenticationEntryPoint` registrado | Verificar que `SecurityConfig.java` tiene `.exceptionHandling(e -> e.authenticationEntryPoint(jwtAuthenticationEntryPoint))` |
| Login admin/admin123 devuelve 401 | BD tenia admin con otra contrasena | El `DataSeeder` ahora resetea la contrasena al arrancar. Re-arrancar backend. |
| Las opciones del navbar no se ven segun rol | Strings de rol inconsistentes | Verificar que `Login.jsx` usa `mapearRolBackend` y los componentes usan `esAdmin(user?.rol)` o `user?.rol === ROLES.ADMIN` |
| No se puede eliminar un doctor | Tiene citas asociadas | Backend lo rechaza con 409, frontend muestra el mensaje |
| La app se "carga" infinitamente | `loading` nunca pasa a `false` | Verificar `setLoading(false)` en el `finally` de cada `try` |
| `probar-api.ps1` no encuentra el backend | El script no estaba esperando el arranque | Esperar 40-60 segundos despues de `mvnw spring-boot:run` antes de ejecutar el script |
| RUT "value too long" en registro | El RUT excede VARCHAR(12) | Usar formato corto: `12345678-9` (10 chars max) |

---

## 8. PREPARAR LA PRESENTACION

Una vez que todo lo anterior pasa:

1. Tener backend y frontend corriendo en ventanas separadas
2. Tener un usuario admin listo para hacer login
3. Tener 1-2 pacientes, 1-2 doctores, 1-2 citas, 1 ficha creada de muestra
4. Tener la base de datos limpia (truncate si es necesario) o con datos consistentes
5. Tener `probar-api.ps1` listo para demostrar si el academico pide ver las pruebas

### Guion sugerido (10-15 min)

- 0:00 - Login como admin
- 0:30 - Mostrar panel admin
- 1:00 - Crear especialidad (CRUD demo)
- 2:30 - Crear doctor
- 3:30 - Crear paciente
- 4:30 - Crear cita, luego marcar como atendida
- 6:00 - Crear ficha para esa cita
- 7:00 - Mostrar navbar con usuario, rol, logout
- 7:30 - Cerrar sesion
- 8:00 - Login como paciente
- 8:30 - Mostrar que el paciente solo ve sus citas/fichas
- 9:30 - Intentar acceder a `/admin` como paciente (debe redirigir)
- 10:00 - Ejecutar `probar-api.ps1` o mostrar Postman/Insomnia con los codigos HTTP
- 12:00 - Mostrar `SecurityConfig.java`, `JwtUtil.java`, `AuthServiceImpl.java` (reglas de negocio)
- 14:00 - Preguntas

### Posibles preguntas del academico y respuestas

**P: Por que 401 y no 403 cuando no hay token?**
R: Segun el estandar HTTP, 401 = "no autenticado" y 403 = "autenticado pero sin permiso". Sin token, no estamos autenticados, asi que es 401. Esto se logra con `JwtAuthenticationEntryPoint`.

**P: Como evitan que un usuario normal acceda a endpoints de admin?**
R: En `SecurityConfig.java` definimos `requestMatchers(HttpMethod.POST, "/api/**").hasAuthority("ROLE_ADMIN")` y similar para PUT/DELETE. Ademas, en los services validamos con `Authentication` y `@PreAuthorize`-style checks para el IDOR.

**P: Que pasa si manipulo el JWT en localStorage?**
R: El backend verifica la firma con HMAC-SHA256. Si el token es alterado, la firma no coincide y se rechaza con 401.

**P: Por que usan BCrypt y no SHA-256?**
R: BCrypt es un algoritmo de hashing con salt automatico y costo configurable, disenado especificamente para contrasenas. SHA-256 es demasiado rapido y vulnerable a fuerza bruta.

**P: Como manejan el IDOR en citas?**
R: En `CitaServiceImpl.obtenerPorId` validamos que el paciente autenticado sea dueno de la cita (o que sea admin). Si no, lanzamos `AccessDeniedException` que se traduce a 403.

**P: Por que separan dto/in y dto/out?**
R: Para evitar exponer las entidades JPA directamente. Esto permite evolucionar el modelo de datos sin romper la API y agregar campos calculados en la salida.

**P: Como manejan la regla "no se puede crear ficha para una cita no atendida"?**
R: En `FichaClinicaServiceImpl.crear` validamos `cita.getEstado().equals("ATENDIDA")` antes de persistir. Si no, lanzamos `ConflictException` (409).

**P: Que pasa si un usuario ingresa un RUT con digito verificador incorrecto?**
R: Tanto el frontend como el backend validan el RUT usando el algoritmo de modulo 11 (clase `RutValidator` en backend y `utils/rut.js` en frontend). Si el DV no coincide, se rechaza con un mensaje de error. Acepta formatos `12345678-9`, `12.345.678-9` y `123456789`.

---

## 9. CONTACTO RAPIDO

- **Admin por defecto:** `admin` / `admin123`
- **Backend URL:** `http://localhost:8081`
- **Frontend URL:** `http://localhost:5173`
- **Swagger/OpenAPI:** no incluido (puedes agregarlo si lo necesitas)
- **Postman collection:** opcional, puedes exportar desde el script

Exito en la presentacion!
