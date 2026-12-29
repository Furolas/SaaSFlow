# Technical architecture

The backend runs Java 25 and Spring Boot 3.5.16. The Maven Wrapper pins Maven 3.9.16. Spring Web, Jakarta Validation, Data JPA, PostgreSQL, Flyway and the OAuth2 resource server implement the shared REST API. JUnit Jupiter, Mockito, H2 and Selenium verify it; JaCoCo 0.8.14 measures backend coverage. The planned Apache POI fixture is tracked in [testing](testing.md).

Backend source lives under server/src/main/java/com/saasflow. Flyway migrations are in server/src/main/resources/db/migration; tests and fixtures are in server/src/test. The Vue application lives in client/.

- Controllers handle HTTP/validation/DTOs, services enforce permissions/business rules and transaction boundaries, repositories query tenant-scoped records. Avoid circular dependencies. Constructor injection. Map entities to DTOs, no exposing password hashes.
- PostgreSQL actual runtime and remote deployment. Use environment variables DB_URL, DB_USERNAME, DB_PASSWORD, JWT_SECRET_BASE64 (random >=32 bytes), APP_CORS_ORIGINS; fail fast when required values missing in production. Provide .env.example or config examples with placeholders only. Spring itself does not read .env automatically; document shell/env injection. H2 test profile isolated in-memory, ddl-auto=create-drop with Flyway disabled only in tests; runtime Flyway validates schema and JPA ddl-auto=validate. Validate against real PostgreSQL as well (H2 is not equivalent).
- Java server may serve independent Vue dev server via configured CORS. Production HTTPS, explicit allowed web origins; no wildcard credentials. Remote backend address configured on both clients; mobile production requires HTTPS, Android network permission. Set up remote hosting early enough to demo. No provider choice or payment commitment assumed.
- API version /api/v1. Consistent DTOs and error schema; pagination. Time UTC, monetary BigDecimal with scale 2. UUIDs serialized as strings.
- Web Vue 3, Vite, Vue Router, reactive session store, fetch, lightweight CSS. Reuse original visual language if available but do not depend on old Node API. Use no fixed data in final app.
- Flutter for Android belongs in mobile/ in YMG-SaaS. Keep the mobile PDD in docs/mobile/ and reference the shared API contract and backend revision. Plan Dart models, API repositories, state providers, screens and secure token storage.

## Implemented package boundaries

```mermaid
flowchart LR
  Browser --> Router[Vue Router] --> Pages[Eight Vue pages]
  Pages --> Components[RecordList and QuotaUsage]
  Pages --> Services[Client module services]
  Components --> Services
  Services --> HTTP[Central fetch client]
  Router --> Session[Reactive session in memory]
  HTTP --> Session
  HTTP --> Security[Spring Security and JWT]
  Mobile[Android client in mobile/] --> Security
  Security --> Controller --> Service --> Repository --> PostgreSQL
  Controller --> DTO
  Repository --> Domain
  Flyway --> PostgreSQL
```

In client/src, main.js mounts App.vue; router/ owns route guards and navigation errors. App.vue provides the shell; the two guest pages share layouts/AuthLayout.vue. services/auth.service.js submits registration through the central HTTP client and discards the returned session. For protected screens, pages/ composes each screen, components/ shares record controls and quota display, assets/ holds CSS. services/ encapsulates account, CRM records, dashboard and subscription operations. api/http.js handles JSON, bearer headers, error messages and session expiry. stores/session.js keeps the token and permissions in memory. Reload requires a new login.

In server/src/main/java/com/saasflow, controller/ binds HTTP requests to validated DTOs; service/ owns transactions, pagination, quotas, tenant checks and audit writes; repository/ defines JPA queries; domain/ holds 15 entities. dto/ defines transport records and input normalization. security/ resolves the authenticated actor; config/ configures JWT, CORS and the filter chain; exception/ maps failures to the documented status and response body.

IdentityService still owns registration, token issuance, user administration and role grants. Registration creates a tenant and its owner, roles and subscription atomically. Splitting that transaction or changing permission persistence needs a separate review.
