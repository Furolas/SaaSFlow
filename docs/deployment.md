# Manual backend deployment on Render and Neon

## Production results · 27 December 2026

| Component | Verified deployment |
|---|---|
| Backend | Java 25, Spring Boot and Docker on Render Free in Frankfurt (0.1 CPU, 512 MB RAM). Branch `java-rewrite`, commit `a69ada4`. First successful deploy 3 min 10 s, last successful deploy 2 min 32 s. Tomcat listened on port 10000. |
| API | Base URL `https://saasflow-api-jiz4.onrender.com/api/v1`. `GET /api/v1/health` returned `{"status":"UP"}`. |
| Database | Neon PostgreSQL 18.7 in Frankfurt, branch `production`, database `neondb`. Flyway successfully applied V1 and V2. The schema contained 15 application tables and one Flyway history table. A PostgreSQL version compatibility warning from Flyway appeared during startup; the application started successfully. |
| Web | Vue 3 and Vite on Render Static Site at https://saasflow-web.onrender.com. The production build succeeded and the first deploy took 18.7 s. The SPA rewrite routed `/*` to `/index.html`. `VITE_API_BASE_URL` pointed to the production API base above. |

**CORS incident.** The first login from the live web app encountered a CORS error. The backend's `APP_CORS_ORIGINS` was updated to include the localhost frontend origin and `https://saasflow-web.onrender.com`. The first manual redeploy was canceled because it was taking too long. The subsequent deployment triggered by the environment change succeeded, and login and dashboard access worked on the live site.

| Manual smoke check | Observed result |
|---|---|
| Localhost frontend using the remote API | Registration and login succeeded. Customer creation and editing, lead creation and customer deletion succeeded. An attempt to delete a customer with a linked lead was rejected. |
| Production frontend | Login and dashboard access succeeded. A customer and a lead were created. |
| Neon SQL Editor | User, customer and lead records were present in the production database. |

**Prior automated verification.** All 99 tests passed in the earlier run (74 Surefire, 15 integration and 10 Selenium). These counts come from pre-deployment verification. The production checks above were manual.

**Operating status.** Render Auto-Deploy is off. Jenkins CI is in place. Automated CD and AI-assisted test generation are planned for separate phases. Render Free cold starts can delay the first API request after inactivity.

## Neon

Create a PostgreSQL project in Frankfurt (AWS eu-central-1). Select the intended branch, an empty application database and its owner role. In **Connect**, select the direct connection with pooling disabled. Flyway and the application's small Hikari pool share this endpoint. The role needs schema creation and table ownership privileges in the target database. [Neon connection guide](https://neon.com/docs/connect/connect-from-any-app)

## Render Web Service

Use the repository revision containing the Dockerfile. Choose **Web Service**, **Docker**, **Frankfurt** and **Free**. Set **Root Directory** to `server`, **Dockerfile Path** to `./Dockerfile` and **Docker Build Context Directory** to `.` relative to that root. Leave the Docker command at its image default. Set **Health Check Path** to `/api/v1/health` and **Auto-Deploy** to **Off**. Creating the service starts its first deployment, so complete the configuration before submitting it. [Render Docker configuration](https://render.com/docs/docker) · [Render web services](https://render.com/docs/web-services)

Set these values in the service's **Environment** panel. Angle brackets denote placeholders.

| Variable | Value |
|---|---|
| `DB_URL` | `jdbc:postgresql://<direct-neon-host>:5432/<database>?sslmode=require` |
| `DB_USERNAME` | `<Neon database owner role>` |
| `DB_PASSWORD` | `<Neon role password>` |
| `JWT_SECRET_BASE64` | `<Base64 encoding of at least 32 cryptographically random bytes>`. Use a dedicated secret and retain it across restarts. |
| `APP_CORS_ORIGINS` | Exact browser origins, e.g. `https://crm.example.com`. Separate multiple origins with commas. Omit for same-origin or native-only access. |

The image sets `SPRING_PROFILES_ACTIVE=prod`. Render supplies `PORT`; the production profile binds to `0.0.0.0` and defaults to port 10000. The Java 25 runtime uses a 64–224 MiB heap and Serial GC. The 512 MB service budget also covers metaspace, code cache, stacks and native memory. Tomcat uses up to 24 request threads. Hikari opens up to four connections, permits zero idle connections and allows 30 seconds to acquire one. Free instances can spin down during inactivity, so the first request can take longer. [Render Free behavior](https://render.com/docs/free)

## Connect the web and mobile clients

For a Render Static Site hosting the Vue client, use `client` as the root directory, `npm ci && npm run build` as the build command and `dist` as the publish directory. Configure a rewrite from `/*` to `/index.html` so that a direct visit to `/login` or another Vue Router route loads the application. Set Auto-Deploy to Off for manual releases.

Set `VITE_API_BASE_URL=https://<backend-service>.onrender.com/api/v1` in the **frontend build environment**. Vite embeds this public URL in the bundle, so rebuild the frontend if it changes. Set `APP_CORS_ORIGINS=https://<frontend-site>.onrender.com` on the **backend**. Use the browser origin without a path or trailing slash. Keep Neon credentials and the JWT signing secret on the backend.

The future native Flutter client can use the same HTTPS base URL, login endpoint and `Authorization: Bearer <access-token>` header. Native Android requests do not need a browser origin entry. Both clients rely on the server to enforce roles and tenant access. [Shared REST API](api.md)

## Verify the first manual deployment

1. Check the startup log for successful Flyway V1 and V2 migrations and Hibernate schema validation. V1 creates 15 application tables; V2 seeds the catalog and plans. Flyway maintains its own history table.
2. In the Neon SQL Editor for the same branch and database, run the read-only queries below. Expect two successful migration rows and 15 application tables in a dedicated public schema.
3. Open `https://<service>.onrender.com/api/v1/health`. Expect HTTP 200 and `{"status":"UP"}`. The endpoint checks HTTP availability; the migration queries verify database initialization.

```sql
SELECT version, success FROM public.flyway_schema_history ORDER BY installed_rank;

SELECT count(*) AS application_tables
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
  AND table_name <> 'flyway_schema_history';
```
