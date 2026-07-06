# Agenda Médica — Full Stack

Aplicación web full stack para gestión de citas, doctores, pacientes y fichas clínicas de una clínica médica.

## Stack

- **Backend**: Java 17, Spring Boot 4.1, Spring Security, JPA/Hibernate, JWT (jjwt 0.12.5), PostgreSQL (Supabase), Lombok, Maven.
- **Frontend**: React 19, Vite 8, React Router 7, Axios, Bootstrap 5, Material UI.

## Estructura

```
AgendaMedica/
├── Agenda_Medica_Backend/    # Spring Boot
└── Agenda_Medica_Frontend/   # React + Vite
```

## Requisitos

- Java 17+
- Node.js 18+
- Maven 3.8+
- PostgreSQL (o Supabase)

## Configuración Backend

1. Editar `Agenda_Medica_Backend/src/main/resources/application.properties` con la URL/credenciales de tu base de datos PostgreSQL.
2. Compilar y arrancar:
   ```bash
   cd Agenda_Medica_Backend
   mvn spring-boot:run
   ```
3. El servidor escuchará en `http://localhost:8081`.
4. **Seeder automático**: al arrancar se crean los roles `ROLE_USER` y `ROLE_ADMIN`, y un usuario administrador por defecto:
   - **Usuario**: `admin`
   - **Contraseña**: `admin123`

## Configuración Frontend

1. Instalar dependencias:
   ```bash
   cd Agenda_Medica_Frontend
   npm install
   ```
2. (Opcional) Crear `.env` con la URL del backend:
   ```
   VITE_API_URL=http://localhost:8081/api
   ```
3. Arrancar en modo desarrollo:
   ```bash
   npm run dev
   ```
4. Abrir `http://localhost:5173`.

## Endpoints principales

### Autenticación (públicos)
- `POST /auth/register` — Registro (crea Usuario + Paciente si es `ROLE_USER`).
- `POST /auth/login` — Login (retorna JWT).

### Recursos del dominio (protegidos con JWT)
- `GET /api/especialidades` — Listar/ver (USER/ADMIN).
- `POST/PUT/DELETE /api/especialidades` — Solo ADMIN.
- `GET /api/doctores` — Listar/ver.
- `POST/PUT/DELETE /api/doctores` — Solo ADMIN.
- `GET /api/pacientes` — Listar/ver.
- `GET /api/pacientes/me` — Perfil del paciente autenticado.
- `POST/PUT/DELETE /api/pacientes` — Solo ADMIN.
- `GET /api/citas` — Listar (USER ve solo las suyas, ADMIN todas).
- `POST /api/citas` — Crear (USER crea solo para sí mismo, ADMIN para cualquiera).
- `PUT /api/citas/{id}` — Actualizar estado (USER solo cancela, ADMIN puede marcar atendida).
- `GET /api/fichas` — Listar (USER solo las suyas).
- `POST /api/fichas` — Solo ADMIN (la cita debe estar en estado ATENDIDA).

## Roles

- **ROLE_USER (Paciente)**: puede ver especialidades, doctores, sus citas y sus fichas.
- **ROLE_ADMIN (Administrador)**: CRUD completo sobre todas las entidades.

## Notas de seguridad

- Las contraseñas se almacenan con **BCrypt**.
- Los tokens JWT se firman con **HMAC-SHA256** y caducan a las 24h.
- Las reglas de acceso en `SecurityConfig` separan GET (USER/ADMIN) de CUD (solo ADMIN).
- `ErrorInfo` se devuelve en respuestas de error con código, mensaje, timestamp y path.
