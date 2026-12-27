# SaaSFlow

SaaSFlow is a multi-tenant CRM developed for Software Verification and Validation. The Vue web panel uses the Spring REST API backed by Neon PostgreSQL. The December 2026 project plan places the future Flutter client in the same monorepo, using the same API.

## Live deployment · 27 December 2026

The first manual production release runs in Frankfurt. Render serves the Vue site and the Java 25 API from deployment revision `a69ada4` on `java-rewrite` for the backend. The health endpoint returned `{"status":"UP"}`, and the live web smoke test confirmed login, dashboard access, customer creation and lead creation. The free backend can take longer to respond to the first request after inactivity.

[Live web app](https://saasflow-web.onrender.com) · [API health](https://saasflow-api-jiz4.onrender.com/api/v1/health) · [Deployment results](docs/deployment.md#production-results--27-december-2026)

## Technology and layout

- **server/** ? Java 25, Spring Boot 3.5.16, Spring Security, JPA, Flyway and PostgreSQL. Under com.saasflow, controllers call transactional services, repositories persist domain entities and DTOs define the public API. Security, configuration and exceptions have dedicated packages.
- **client/** ? Vue 3, Vite and Vue Router. Eight pages cover registration, login, dashboard, customers, leads, users, subscription and profile. Module services share a fetch client and in-memory session.
- **docs/** ? [requirements](docs/requirements.md), [architecture and diagrams](docs/architecture.md), [database](docs/database.md), [API and permissions](docs/api.md), [testing](docs/testing.md), [CI/CD](docs/ci-cd.md) and [implementation history](docs/implementation-log.md).
- **reports/baseline/** ? archived JaCoCo and JUnit evidence from the initial 95-test run.

## Start the existing Windows development environment

From the repository root run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\start-dev.ps1
```

Open http://localhost:5173/login. The launcher reads the private root `.env`, starts the existing PostgreSQL cluster if stopped, verifies an authenticated connection to `127.0.0.1:55439/saasflow_dev`, and starts the API and Vite in the background. It reuses responding services. Startup logs for processes it launches are in `tmp/dev/`. JDK 25, Node/npm and the PostgreSQL client binaries are required.

Keep the root `.env` local. It uses literal, unquoted `KEY=value` lines for the five settings in `.env.example`, plus `PGDATA` (existing cluster directory) and `PG_BIN` (PostgreSQL binaries directory). The launcher supplies the Spring settings to the backend process. A bare Maven launch in another terminal requires its own environment as described below.

## Running the backend

For the hosted backend, configure a Docker Web Service in Frankfurt with `server` as its root and a direct Neon PostgreSQL connection. The image activates the production profile and reads Render's port. The [manual deployment guide](docs/deployment.md) lists the dashboard settings, environment variables and first-start checks.

Build the Vue client with `VITE_API_BASE_URL=https://<service>.onrender.com/api/v1`. Add the frontend's public HTTPS origin to the backend's `APP_CORS_ORIGINS`. The future native Flutter client will use the same HTTPS API base and bearer-token contract.

Use JDK 25 and run the Maven Wrapper from `server/`. Set `JAVA_HOME` to the JDK directory. For PostgreSQL, supply `DB_URL` (a PostgreSQL JDBC URL), `DB_USERNAME` and `DB_PASSWORD` in the process environment. The database account needs permission to create the application tables in the target schema.

Set `JWT_SECRET_BASE64` to the Base64 encoding of at least 32 random bytes, supplied through the runtime environment. Run `.\mvnw.cmd spring-boot:run` to apply Flyway migrations and start the API. Hibernate validates the migrated schema on startup.

Run `.\mvnw.cmd test` for the application tests and `.\mvnw.cmd verify` to include the repository integration tests. Both commands use the isolated H2 test profile. To check PostgreSQL constraints, run `src/test/resources/postgresql/phase02-smoke.sql` with `psql -v ON_ERROR_STOP=1 -f` against a dedicated migrated test database. The script rolls back its fixtures.

### Local PostgreSQL and first OWNER (Windows PowerShell)

Use a local PostgreSQL installation with its command-line tools on PATH. From an elevated PowerShell, list installed services with `Get-Service postgresql*` and start the development instance by its displayed name (for example `Start-Service postgresql-x64-14`). The following assumes that instance listens on loopback port 5432. Create a dedicated database once, using the local PostgreSQL administrator and a new role password when prompted:

```powershell
createuser -h 127.0.0.1 -U postgres --pwprompt saasflow_dev
createdb -h 127.0.0.1 -U postgres --owner=saasflow_dev saasflow_dev
```

From the repository root, set the process environment using the names in `.env.example`. Spring does not load that file automatically. Supply the role password chosen above. This example generates a temporary signing key for local development; restarting with a different key invalidates prior sessions.

```powershell
$env:DB_URL = 'jdbc:postgresql://127.0.0.1:5432/saasflow_dev'
$env:DB_USERNAME = 'saasflow_dev'
$env:DB_PASSWORD = [Net.NetworkCredential]::new('', (Read-Host 'Database password' -AsSecureString)).Password
$keyBytes = New-Object byte[] 32
$rng = [Security.Cryptography.RandomNumberGenerator]::Create()
try { $rng.GetBytes($keyBytes) } finally { $rng.Dispose() }
$env:JWT_SECRET_BASE64 = [Convert]::ToBase64String($keyBytes)
$env:APP_CORS_ORIGINS = 'http://localhost:5173'
Set-Location server
.\mvnw.cmd spring-boot:run
```

For multiple browser clients, separate exact origins (scheme, host and port) with commas. An empty list allows same-origin use only in browsers. The API uses bearer tokens and requires no cross-origin cookies.

Open http://localhost:5173/register to create a company and its first OWNER. After confirmation, sign in with the registered email and password. To register through the API instead, use a second PowerShell window. Enter a new email address and a password of 8–72 UTF-8 bytes. The command displays only the returned account profile.

```powershell
$registration = @{
    companyName = Read-Host 'Company name (3-100 characters)'
    fullName = Read-Host 'Owner name (3-150 characters)'
    email = Read-Host 'Owner email'
    password = [Net.NetworkCredential]::new('', (Read-Host 'New owner password' -AsSecureString)).Password
}
try {
    $profile = (Invoke-RestMethod -Method Post -Uri 'http://localhost:8080/api/v1/auth/register' -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes(($registration | ConvertTo-Json)))).user
    $profile | Select-Object companyName, fullName, email, role
} finally {
    $registration.Remove('password')
}
```

## Running the frontend

From the repository root, with Node 20.19+ on 20.x or Node 22.12+:

```powershell
Set-Location client
npm.cmd ci
npm.cmd run dev -- --port 5173 --strictPort
```

Open http://localhost:5173/login. Public routes are /login and /register. Authenticated routes are /dashboard, /customers, /leads, /users, /subscription and /profile. The API defaults to http://localhost:8080/api/v1. For another API origin, set VITE_API_BASE_URL before starting Vite or building. Use npm.cmd run build for the production bundle in client/dist. The static host must serve index.html for Vue Router history routes.

## Tests, coverage and Jenkins

From server, use the JDK 25 Maven Wrapper. JUnit 5 and Mockito tests run with Surefire. Spring integration tests use Failsafe and an isolated H2 profile. Install the client dependencies first and provide Chrome for the optional Selenium profile.

The full browser-enabled suite includes four company registration scenarios alongside the original 95 tests. It verifies owner sign-in after registration, invalid fields, password confirmation and duplicate email handling.

```powershell
.\mvnw.cmd test
.\mvnw.cmd verify
.\mvnw.cmd clean verify -Pe2e
```

The last command runs all three groups and writes JaCoCo HTML, XML and CSV under server/target/site/jacoco. Compare with the [immutable baseline](reports/baseline/README.md). The Windows Jenkins pipeline polls Git, builds client and server, runs each group once, then publishes coverage and JUnit results. The AI Test Agent and deployment gate are planned phases; see the [CI/CD guide](docs/ci-cd.md).

The [v1.0 pre-AI verification report](reports/pre-ai-baseline/README.md) records the 99-test run and backend coverage by class.
