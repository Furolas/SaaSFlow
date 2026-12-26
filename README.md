# SaaSFlow

Multi-tenant SaaS CRM platform developed for Software
Verification and Validation.

## Technologies

- Java 25
- Spring Boot
- Maven
- PostgreSQL
- Vue.js
- JUnit 5
- Mockito
- Selenium
- JaCoCo

## Architecture

- server: Shared REST API
- web: Web administration panel
- docs: Requirements and development documentation

The REST API will also serve the separate Flutter
mobile application.

## Running the backend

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

In a second PowerShell window, register the company and its first OWNER. Enter a new email address and a password of 8–72 UTF-8 bytes. The command displays only the returned account profile.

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
