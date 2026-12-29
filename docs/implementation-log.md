# Implementation log
This is a template. Append factual entries after work. Do not invent completed results.
| Date | Phase / exact prompt file | Files changed / decision | Commands and actual results | Blockers / next |
|---|---|---|---|---|
| 2026-12-24 | Phase 01, `docs/prompts/01-project-setup.md` | Java 25 backend with Spring Web and Validation | Both tests passed and the executable JAR was built | Phase 01 complete |

### Phase 01 setup

Restored the root `AGENTS.md` and `docs/` from the supplied PDD. Added private key and keystore patterns to `.gitignore`. Created `server/pom.xml`, `SaasflowApplication.java`, `HealthController.java` and `ApplicationTest.java`. The context test checks controller registration. The MockMvc test calls the public health endpoint and checks HTTP 200, JSON content type and the exact response body.

The initial metadata requests failed with `Failed to connect to start.spring.io:443` and `Could not resolve host: repo.maven.apache.org`. A later Maven Central metadata request succeeded and listed Spring Boot 3.5.16. Used its Maven parent and copied the standard Apache Maven Wrapper 3.3.4 scripts (`mvnw`, `mvnw.cmd`, `.mvn/wrapper/maven-wrapper.properties`) from a local project.

Ran these commands from `server/` with the process-level `JAVA_HOME` set to `C:\Program Files\Java\jdk-25.0.2`.

| Command | Observed result |
|---|---|
| `.\mvnw.cmd -version` | Apache Maven 3.9.16, Oracle Java 25.0.2, Windows 11 amd64 |
| `.\mvnw.cmd -B -ntp test '-Dincludes=org.junit.jupiter:*'` | BUILD SUCCESS. Tests run: 2, Failures: 0, Errors: 0, Skipped: 0 |
| `.\mvnw.cmd -B -ntp package '-Dincludes=org.junit.jupiter:*'` | BUILD SUCCESS. Both tests passed again. Boot repackaged `target/saasflow-0.0.1-SNAPSHOT.jar`. |
| `.\mvnw.cmd -B -ntp dependency:tree '-Dincludes=org.junit.jupiter:*'` | BUILD SUCCESS. Jupiter API, Params and Engine all resolved to 5.12.2. |

### Phase 02 persistence — 2026-12-24

Applied `docs/prompts/02-database.md` after rechecking Phase 01. From `server/`, the wrapper reported Maven 3.9.16 on Java 25.0.2. The command `.\mvnw.cmd -B -ntp clean package dependency:tree '-Dincludes=org.junit.jupiter:*'` succeeded with both context and health tests passing and Jupiter 5.12.2 resolved.

Implemented the 15 tables from `docs/04-database-design.md` in `V1__schema.sql`, with corresponding entities under `domain/` and interfaces under `repository/`. Composite keys represent role permissions and team membership. Composite foreign keys enforce company consistency for user roles, lead customers and assignees, and audit actors. Derived-tenant relationships also require service checks when write operations are implemented. The V2 migration seeds the global permission catalog and the two plans.

Updated `pom.xml`, runtime and test properties, `ApplicationTest.java` and the README. Runtime connections use process environment variables. Tests activate an isolated H2 database with Hibernate create-drop. The PostgreSQL run used SCRAM authentication, a generated temporary password and a new loopback-only cluster on an available port.

| Verification | Observed result |
|---|---|
| `.\mvnw.cmd -B -ntp test` | BUILD SUCCESS. Surefire ran 2 tests, both passed. |
| `.\mvnw.cmd -B -ntp verify` | BUILD SUCCESS. Surefire ran 2 application tests and Failsafe ran 3 H2 tests in CustomerRepositoryIT. Zero failures, errors or skips. The repository tests cover scoped reads, within-company email uniqueness and multiple null emails. |
| PostgreSQL 14.20: `initdb`, `pg_ctl start`, then `java -jar server/target/saasflow-0.0.1-SNAPSHOT.jar --spring.main.web-application-type=none` | Flyway applied V1 and V2 to an empty database. Hibernate validated the schema and the application started. |
| `psql -v ON_ERROR_STOP=1 -f server/src/test/resources/postgresql/phase02-smoke.sql` | Exit 0. Verified 15 application tables, 35 permissions, both plans and quota values, scoped email uniqueness, and rejection of foreign-company roles and customers. Fixtures rolled back and pg_ctl stopped the temporary server. |

Phase 02 complete.

### Phase 03 identity — 2026-12-24

Applied `docs/prompts/03-authentication.md` against FR-01/02/03/08/09, the management checkpoints and the v1 API contract. Before changing the backend, reviewed the Phase 01/02 acceptance records and ran a clean wrapper build on JDK 25.0.2. The existing health/context tests and repository tests passed. The final PostgreSQL run also rechecked both existing migrations and the Phase 02 schema/constraint smoke script.

Added Spring Security Resource Server and JWT configuration, request/response DTOs, the authentication, company, user and role controllers, centralized identity authorization, role ceilings, user quota checks and API error mapping. Extended the identity repositories and documented the environment-provided signing key. The migrations are unchanged. Registration, grants, subscription, owner and audit are written in one transaction. Tenant identity and current permissions come from the database. Identity mutations for existing companies take the company row lock before checking or updating state. Logout, deactivation and role changes revoke the user's sessions through the stored token version.

| Command or check | Actual result |
|---|---|
| Baseline from server: `.\mvnw.cmd -B -ntp clean verify` | BUILD SUCCESS, 2 Surefire tests and 3 Failsafe tests. |
| Final from server: `.\mvnw.cmd -B -ntp clean verify` | BUILD SUCCESS, 17 Surefire tests and 7 Failsafe tests. All 24 passed with zero failures, errors or skips. |
| RolePolicyTest and UserQuotaTest | 12 parameterized role-ceiling/password-byte cases and 3 Mockito quota cases. |
| IdentityIT | 4 full-context MockMvc scenarios using signed JWTs. Covered registration rollback on duplicate email, current permissions, invalid login, expiry, issuer, multi-session logout, profile updates, unknown fields, hierarchy, tenant isolation, grant ceilings, quota, deactivation and reactivation. |
| Packaged JAR on loopback against a dedicated PostgreSQL 14.20 cluster | First launch encountered a test port collision. Retried using an OS-assigned HTTP port. Flyway migrated the empty schema, health returned 200, and registration and user creation succeeded. Two concurrent HTTP requests for the final FREE user slot returned 201 and 409 QUOTA_EXCEEDED. The tenant had exactly 3 accounts afterward. |
| psql with ON_ERROR_STOP and src/test/resources/postgresql/phase02-smoke.sql | Exit 0. The schema, catalog, plan quotas and tenant constraints passed. Test fixtures rolled back and the temporary servers stopped. |

Phase 03 complete.

### Phase 04 CRM — 2026-12-24

Applied `docs/prompts/04-crm-modules.md` and the CRM, management and observability checkpoints. Reviewed Phase 01–03 acceptance evidence, including the recorded PostgreSQL migration and concurrent quota checks. Re-ran `.\mvnw.cmd -B -ntp clean verify` on Java 25.0.2 before edits. All 17 Surefire and 7 Failsafe tests passed.

- SubscriptionService, SubscriptionController, CrmDtos and the count queries share the existing company write lock for capacity checks and plan changes. Focused wrapper command `test -Dtest=SubscriptionIT` passed 1 integration test.
- CustomerService, CustomerController and scoped customer/note repository queries passed `test -Dtest=CustomerApiIT` (2 integration tests). Covered tenant-scoped CRUD/search, normalized duplicates, boundaries and nested note deletion rights.
- LeadService, LeadController and lead/activity repository queries passed `test -Dtest=LeadApiIT` (1 integration scenario). Exercised all six statuses, unchanged-status suppression, scoped relationships, assignment permissions, negative/zero values, activity append/list, linked-customer conflict and deletion.
- TeamService, TeamController and team/member queries passed `test -Dtest=TeamApiIT` (1 integration scenario). The test exercised normalized duplicates, FREE capacity, PRO upgrade, blocked downgrade, downgrade at the limit, foreign/inactive members, duplicate membership, removal and cascade.
- ObservabilityService, ObservabilityController and notification, audit and grouped lead queries passed `test -Dtest=ObservabilityIT` (1 integration scenario). Verified recipient isolation, mark-one/all, failed mutation audit count, retained deletion history, dashboard quotas and zero-valued statuses. `test -Dtest=CrmServiceTest` passed 29 Mockito and parameterized cases.

Shared TenantOperations now performs authorization, company locking and audit persistence within the caller's transaction for identity and CRM services. Resource creation and plan downgrade checks use current tenant counts. Customer, lead and team deletes remove only their dependent notes, activities or memberships. Status updates generate activities and notify the active assignee when the status actually changes.

| Final verification | Actual result |
|---|---|
| `.\mvnw.cmd -B -ntp clean verify` in server | BUILD SUCCESS. Surefire 74, Failsafe 14. All 88 passed, zero failures, errors or skips. |
| CrmServiceTest / CrmValidationTest | 32 service cases and 25 Jakarta validation cases. Covered FREE/PRO quota boundaries, capture of normalized customer input, denied writes, scoped child queries, name/phone/text limits and monetary precision. |
| CrmQuotaIT and full-context module tests | The FREE customer and lead limits blocked further creation and preserved audit counts. The final run also exercised viewer denial, unknown tenant input, inactive assignee rejection, note author deletion, cascades and unchanged-status notification suppression. |
| Packaged JAR on a new loopback PostgreSQL 14.20 cluster | Flyway migrated the empty database. HTTP tests confirmed customer search, assignment and status activities, recipient notifications, bulk read, tenant audit and dashboard aggregates. Concurrent creations for the final FREE team slot returned 201 and 409 QUOTA_EXCEEDED, leaving two teams. The user last-slot concurrency check also passed. |
| `psql -v ON_ERROR_STOP=1 -f server/src/test/resources/postgresql/phase02-smoke.sql` against that cluster | Exit 0. Catalog, schema, uniqueness and cross-company constraints passed. Fixtures rolled back and the temporary services stopped. |

Phase 04 complete.

### Phase 04 verification and rollback regression — 2026-12-25

Reviewed AGENTS.md, numbered requirements 01–09, phase prompts 01–04 and all three module checkpoints. The endpoints, services, repositories and tests for `docs/prompts/04-crm-modules.md` were already present. Reused them. Changed `server/src/test/java/com/saasflow/integration/CustomerApiIT.java` and this log. Added a full HTTP regression for conflicting normalized customer email on PUT. It checks 409, the entire original customer DTO (including timestamps) and unchanged tenant audit count after rollback.

Executed from server with JAVA_HOME set to the installed JDK 25.0.2 for the wrapper process.

| Command | Actual result |
|---|---|
| `.\mvnw.cmd -B -ntp clean verify -Dtest=ApplicationTest,RolePolicyTest,UserQuotaTest -Dit.test=IdentityIT,CustomerRepositoryIT` | 17 Surefire + 7 Failsafe passed, including health, persistence, identity, role and tenant checks. |
| `.\mvnw.cmd -B -ntp test -Dtest=CustomerApiIT,LeadApiIT,TeamApiIT,SubscriptionIT,CrmQuotaIT,ObservabilityIT,CrmServiceTest,CrmValidationTest` | All 65 focused CRM tests passed, including Mockito, parameterized boundary and H2/MockMvc integration cases. |
| `.\mvnw.cmd -B -ntp clean verify` | BUILD SUCCESS in 44.299 s. All 74 Surefire and 15 Failsafe tests passed, zero failures, errors or skips. |
| Dedicated PostgreSQL 14 cluster on loopback, packaged JAR, `psql -X -v ON_ERROR_STOP=1 -f server/src/test/resources/postgresql/phase02-smoke.sql` | First launch attempt overlapped Maven clean and found no JAR. Retried after packaging. Flyway startup and schema/seed/constraint smoke passed. Health 200 and registration 201. Two concurrent HTTP creates for the last FREE team slot returned 201 and 409 QUOTA_EXCEEDED. Dashboard reported exactly two teams. Application and test cluster stopped. |

No outstanding verification blocker. Stopped at Phase 04.

### Pre-frontend backend readiness — 2026-12-25

Requested directly before docs/prompts/05-web.md. Added an explicit environment-driven API origin allowlist to SecurityConfig.java and application.properties. Added root .env.example and README PowerShell instructions for local PostgreSQL and registration. Updated AGENTS.md, docs/08, docs/09 and prompts 07/08 plus their SaaSFlow-PDD copies with the Jenkins, JaCoCo, AI experiment and conditional automatic deployment plan. Approximately 80% baseline and at least 90% post-AI line coverage are experiment targets. No coverage run or deployment in this check.

- Counted 15 CREATE TABLE statements in V1 and 47 HTTP method mappings in the controllers. No migrations, controllers, business services or test files changed.
- From server with JDK 25.0.2, ran `.\mvnw.cmd -B -ntp clean verify`. BUILD SUCCESS in 41.943 s. Surefire 74 and Failsafe 15 passed; zero failures, errors or skips.
- Started the packaged JAR against a temporary loopback PostgreSQL 14 cluster with two configured origins. OPTIONS /api/v1/customers for POST with Authorization and Content-Type returned 200 and the matching allow-origin header for both origins. An unlisted origin returned 403 without that header. A tokenless GET from an allowed origin returned 401. POST /api/v1/auth/register returned 201 and OWNER. Shut down the application and test cluster. No outstanding blocker.

### Phase 05 web panel — 2026-12-25

Applied `docs/prompts/05-web.md` after reviewing AGENTS.md, the numbered PDD and backend readiness evidence (15 tables, 47 HTTP mappings, prior CORS/registration smoke). Added web/package.json, package-lock.json, index.html, vite.config.js, .env.example, README.md and src/{main.js,api.js,App.vue,Account.vue,Overview.vue,Records.vue,style.css}. Seven routed Vue 3 screens use the v1 API. Navigation refreshes /auth/me and uses effective permissions. JWT stays in memory, 401 clears the session. Shared record dialogs and tables expose stable data-testid attributes. Customer search and lead status filter use API query parameters. The users role filter is labeled as page-local because the API supports pagination only. Production hosting instructions cover the API URL, allowed origin and history fallback.

- Backend: JDK 25.0.2, `.\mvnw.cmd -B -ntp clean verify` from server, BUILD SUCCESS in 46.224 s. 74 Surefire plus 15 Failsafe passed with zero failures/errors/skips. No backend sources or tests changed.
- Web: Node 26.5.0, npm 12.0.2, `npm install --no-audit --no-fund` succeeded (37 packages; npm reported blocked esbuild postinstall). An intermediate build after source formatting exposed invalid inline pagination event syntax. Moved pagination to a named handler. Final `npm run build` succeeded with Vite 7.3.8, 29 modules transformed.
- Browser: launched the packaged Spring Boot JAR with a new isolated PostgreSQL cluster, registered a synthetic OWNER via the API, and served dist using Vite preview. Ran a temporary Playwright-driven headless Chrome smoke outside the repository against the real API. Verified failed and successful login, dashboard, customer create/read/edit/delete, lead create/edit/status PATCH/delete, user create/edit/deactivate, FREE-to-PRO switch, profile rename and logout. Signed in as VIEWER and verified hidden user navigation and customer write action. At 390 px the customer page fit horizontally; reload returned to login. The final run exited 0 without browser page errors. Temporary database, browser, API and preview stopped.
- Phase 05 complete. Remote hosting/deployment and the later AI test experiment were not executed.

### Phase 07 — browser E2E subset, 2026-12-26

Prompt: `docs/prompts/07-testing.md`, limited by the user's request to browser verification before the AI experiment. Reviewed AGENTS.md, docs/01 through docs/09, the phase prompt and the Phase 05 verification record.

Files: `server/pom.xml`, `server/src/test/java/com/saasflow/e2e/CrmBrowserE2E.java`, `web/e2e-preview.mjs`, `web/src/Account.vue`, `web/src/Records.vue`, `web/README.md`, `docs/implementation-log.md`.

The opt-in Failsafe profile adds six JUnit Jupiter tests using Selenium 4.31.0, Chrome, per-test browser setup/teardown, explicit waits and data-testid selectors. Each case registers a synthetic tenant over HTTP. A real production-mode Vue build calls a loopback Spring Boot 3.5.16 server on a random port, with the real security filter chain and an isolated H2 create-drop database. No backend application code or existing tests changed. Browser coverage includes successful and unsuccessful sign-in, customer CRUD, lead creation and status change, VIEWER read access and hidden writes plus a server-side 403, and logout with server-side token revocation. Jenkins agent prerequisites, headless execution and report patterns are in web/README.md.

Execution on Windows with JDK 25.0.2 and Chrome 159.0.8154.113:

- Initial incremental `.\mvnw.cmd -B -ntp test` exited 1 before running cases: Surefire reported `Unable to create test class 'com.saasflow.service.CrmServiceTest'`. Subsequent clean builds executed the class successfully.
- First `.\mvnw.cmd -B -ntp clean verify -Pe2e`: 74 Surefire and 15 existing ITs passed. All six browser cases errored. A POST through the preview proxy returned `Invalid CORS request`. Changed the test build to call Spring directly and configured its exact frontend origin. Redirected Vite output to target/e2e-preview.log to keep output out of Failsafe's fork protocol.
- `npm.cmd ci --no-audit --no-fund` initially returned `EPERM: operation not permitted, unlink '...\@esbuild\win32-x64\esbuild.exe'` while Vite was running. Retried after shutdown: 37 packages installed, exit 0. npm reported blocked esbuild postinstall. Vite subsequently built 29 modules.
- Second clean profile run: 74 Surefire, 15 existing ITs and five browser tests passed. The lead test failed with `NoSuchElement: Cannot locate option with value: QUALIFIED`. The status option supplies visible text and has no explicit value attribute. Updated Selenium to select its visible text and retained the persisted status assertion.
- Third clean profile run: Maven reported BUILD SUCCESS in 1 min 5 s, 74 Surefire + 21 Failsafe, zero failures/errors/skips, but the PowerShell invocation reported exit 1. Repeated the same clean build with native cmd.exe redirection to verify the process exit status.
- Final `mvnw.cmd -B -ntp clean verify -Pe2e`: BUILD SUCCESS, process exit 0, 1 min 8 s. All 95 executions passed (74 Surefire, 15 existing integration, six headless Selenium), zero failures, errors or skips. The repeat used a newly built frontend and a new in-memory database. Reports are in server/target/{surefire-reports,failsafe-reports}. Headless verification was local; Jenkins was not invoked. No remaining E2E blocker. AI experiment, coverage baseline and deployment were outside this request.

### Phase 07 — initial backend coverage, 2026-12-26

Prompt: `docs/prompts/07-testing.md`, first measurement only. Changed `server/pom.xml` and this log. From server, ran `.\mvnw.cmd clean verify -Pe2e` on Windows 11 with Oracle JDK 25.0.2, Maven Wrapper 3.9.16, Node 26.5.0 and npm 12.0.2. JaCoCo 0.8.14 officially supports Java 25. The agent appends Surefire and Failsafe execution sessions to one clean jacoco.exec. Failsafe includes the six browser scenarios in this profile. The report analyzes all backend production classes without user-defined exclusions.

BUILD SUCCESS in 01:21 min. All 95 passed (74 Surefire, 15 integration and 6 Selenium), zero failures/errors/skips. Two execution sessions verified in XML. Reports: server/target/site/jacoco/index.html, jacoco.xml and jacoco.csv.

| Counter | Covered/total (%) |
|---|---:|
| INSTRUCTION | 4593/4731 (97.08%) |
| BRANCH | 138/180 (76.67%) |
| LINE | 837/867 (96.54%) |
| METHOD | 378/398 (94.97%) |
| CLASS | 78/78 (100.00%) |

| Service | Lines | Branches |
|---|---:|---:|
| CustomerService | 60/60 (100.00%) | 7/8 (87.50%) |
| TenantOperations | 20/20 (100.00%) | 8/10 (80.00%) |
| ObservabilityService | 30/30 (100.00%) | 7/10 (70.00%) |
| TeamService | 58/59 (98.31%) | 4/4 (100.00%) |
| SubscriptionService | 39/39 (100.00%) | 13/14 (92.86%) |
| LeadService | 94/94 (100.00%) | 21/24 (87.50%) |
| UserQuota | 8/8 (100.00%) | 2/2 (100.00%) |
| IdentityService | 135/136 (99.26%) | 31/48 (64.58%) |

Read-only baseline archive: `docs/evidence/2026-12-26-initial-coverage.zip`, SHA-256 `7a1b7170261c587f45f37bd5c4926dc1fcb43701e77a05b8b69a9f6e02040d12`. No test changes, AI cycle or outstanding measurement blocker.

### Phase 07 baseline archive and branch target amendment ? 2026-12-26

Prompt: docs/prompts/07-testing.md (baseline analysis only). Verified the existing JaCoCo XML counters and JUnit suite totals with Python ElementTree. Copied the complete target/site/jacoco, surefire-reports and failsafe-reports trees to reports/baseline with shutil.copytree and verified every file byte-for-byte against both the original immutable ZIP and the copy. reports/baseline/README.md records all five counters and test outcomes. Updated AGENTS.md, docs/08-testing-strategy.md, docs/09-development-roadmap.md and docs/prompts/07-testing.md in both PDD trees. The new primary experimental gate is at least 90% branch coverage from 138/180 (76.67%); retain all 95 passing tests. Used the existing measurement without rerunning Maven. No application/test changes, AI cycle or blocker.
Added scoped .gitignore exceptions for the two archived JUnit report directories.

### Phase 07 — Windows Jenkins CI, 2026-12-26

Scope: CI subset of docs/prompts/07-testing.md. Added Jenkinsfile and docs/10-jenkins-ci.md, updated this log. Reused the existing POM, test sources and E2E lifecycle. Checkout uses a disposable SCM workspace. Only Build runs clean. Each test JVM appends to the same JaCoCo file. Failsafe verify immediately follows each Failsafe test goal. The integration report directory is renamed before E2E to preserve both summaries.

Local Windows verification with JDK 25.0.2, Maven 3.9.16, Node 26.5.0 and npm 12.0.2:

- Ran the Jenkinsfile environment PowerShell block; exit 0. The starting shell pointed JAVA_HOME at JDK 17; selected the installed JDK 25 for the verification process.
- In web: npm.cmd ci and npm.cmd run build both passed.
- In server: mvnw.cmd -B -ntp clean package -DskipTests passed.
- mvnw.cmd -B -ntp jacoco:prepare-agent@record-backend-coverage surefire:test -DfailIfNoTests=true passed (74).
- mvnw.cmd -B -ntp jacoco:prepare-agent@record-backend-coverage failsafe:integration-test failsafe:verify -DfailIfNoTests=true passed (15); renamed target/failsafe-reports to target/integration-reports.
- mvnw.cmd -B -ntp -Pe2e -Dit.test=*E2E -De2e.headless=true jacoco:prepare-agent@record-backend-coverage failsafe:integration-test failsafe:verify passed (6).
- mvnw.cmd -B -ntp jacoco:report@combined-backend-report passed; HTML/XML/CSV present. Parsed JUnit XML: 95 distinct test executions, zero failures, errors or skips. JaCoCo recorded three sessions. Comparing all counters against baseline found one extra covered line, SessionAuthentication.java line 20. Current line coverage 838/867 (96.66%), baseline 837/867 (96.54%). Other requested counters matched, including branches 138/180. Preserved the original baseline.
- GET/HEAD login on localhost:8090 identified Jenkins 2.580.3. Anonymous POST to pipeline-model-converter/validate returned HTTP 403; server-side validation, SCM checkout, JUnit publication and artifact archiving have not been exercised on Jenkins. Local Git main has no commits. The job needs an SCM revision containing the project and Jenkinsfile, plus a Windows agent configured as described in docs/10-jenkins-ci.md. No AI cycle, deploy, commit or push.

### Jenkinsfile final verification — 2026-12-26

Phase 07 follow-up to docs/prompts/07-testing.md. Changed Jenkinsfile (Environment Check now runs in server; explicit empty-suite and unmatched-selector failure for E2E) and .gitignore (common key, credential and temporary file patterns). No test, POM or application changes.

- Executed the Environment Check PowerShell block from server with JDK 25.0.2, Wrapper Maven 3.9.16, Node 26.5.0 and npm 12.0.2. Matched both JaCoCo execution IDs/goals, append=true and the e2e profile to the POM.
- Executed all five backend Maven commands extracted from Jenkinsfile, starting with clean package -DskipTests and ending with jacoco:report@combined-backend-report. JUnit XML contained 74 distinct Surefire, 15 integration and 6 headless E2E test cases with zero failures, errors, skips or duplicates. Successive jacoco.exec snapshots preserved the entire previous file byte-for-byte as a prefix. The XML report contained three execution sessions.
- Copied just pom.xml and Maven Wrapper files to an empty temporary project. Each of the three unchanged test-stage commands exited 1 with "No tests to run!".
- git check-ignore confirmed environment files, dependency/build directories, keys, credentials.json and temporary files are ignored; .env.example templates are available. No ignored file was already tracked. Scanned all 190 files under reports/baseline and all 285 ZIP entries in docs/evidence for common credential signatures, credential URLs and sensitive XML property names without printing secret values. No production credential detected. ZIP source entries include synthetic test authentication material and a frontend password field. Reports include local machine paths. Pattern scanning cannot prove the absence of arbitrary secrets.
- Local Jenkins declarative linter returned HTTP 403 for the anonymous validation request; this verification exercised stage commands locally, not a Jenkins job. No commit or push.

### Jenkins SCM polling — 2026-12-26

Phase 07 follow-up (docs/prompts/07-testing.md). The project owner confirmed the first successful Jenkins build: all 95 tests passed. Added the declarative pollSCM trigger with schedule H/2 * * * * to Jenkinsfile. Updated docs/10-jenkins-ci.md with the build result, one-time activation and polling behavior. Verified that removing the inserted block reproduced the original Jenkinsfile byte-for-byte. No test rerun or live polling verification in this edit.

### Pre-agent runtime and documentation review — 2026-12-26

User-requested review before the AI experiment, using docs/prompts/07-testing.md and the web/CRM contracts as references. Added docs/pre-agent-review.md with the runtime, seven-screen verification matrix, architecture findings and proposed documentation layout. Built a temporary copy with JDK 25 and mvnw.cmd -B -ntp package -DskipTests. Started isolated loopback PostgreSQL 14, applied both Flyway migrations, checked flyway_schema_history and ran phase02-smoke.sql (BEGIN/DO/ROLLBACK). Tested the local PostgreSQL-backed API with synthetic data and navigated all seven Vue routes in headless Chrome. Backend, Vite and the dedicated development cluster were left running for the user. The full Maven suite was not rerun. No application, test, baseline or pipeline changes.


## Historical snapshot before restructuring

# AI Test Agent öncesi teknik inceleme — 26 Aralık 2026

## Çalışan geliştirme ortamı

Web girişi http://localhost:5173/login, API http://localhost:8080/api/v1, sağlık kontrolü http://localhost:8080/api/v1/health. Her iki süreç yalnızca loopback üzerinde dinliyor. JDK 25 ile güncel server kaynaklarının çalışma alanı dışındaki kopyasından `mvnw.cmd -B -ntp package -DskipTests` ile JAR üretildi. Vue mevcut web kaynaklarından Vite geliştirme sunucusuyla çalışıyor.

5432 portundaki mevcut servis yerine 127.0.0.1:55439 üzerinde ayrı bir PostgreSQL 14 kümesi ve saasflow_dev veritabanı oluşturuldu. Uygulama veritabanı sahibi olan bir LOGIN rolüyle bağlandı. DB_URL, DB_USERNAME, DB_PASSWORD ve JWT_SECRET_BASE64 backend sürecine verildi. APP_CORS_ORIGINS iki yerel frontend origin'ini, VITE_API_BASE_URL ise çalışan API'yi gösteriyor. Spring .env dosyasını kendiliğinden okumuyor. Parola ve imza anahtarı projeye yazılmadı.

Flyway geçmişinde V1 schema ve V2 catalog and plans başarılı. Hibernate validate ile başlatma tamamlandı. PostgreSQL smoke SQL işlemi BEGIN / DO / ROLLBACK ile geçti; 15 uygulama tablosu, 35 izin ve iki plan kontrol edildi. Bu koşuda ilk initdb denemesi parola dosyası olarak verilen “-” yolunu açamadı. Geçici parola dosyasıyla yeniden başlatma başarılı oldu.

## Çalışan sayfalar ve kapsam

| Vue rotası | Bu incelemede doğrulanan davranış |
|---|---|
| /login | Oturumsuz müşteri rotası girişe döndü. Hatalı parolada uyarı, doğru parolada dashboard görüldü. |
| /dashboard | Chrome gerçek API'den gelen özet alanlarını gösterdi. API müşteri sayısı oluşturulan kayıtla eşleşti. |
| /customers | API ile oluşturulup düzenlenen müşteri tabloda görüldü. API arama, not oluşturma, bağımsız müşteri silme, silinen kayıtta 404 ve lead bağlı müşteride 409 doğrulandı. |
| /leads | Atanan lead oluşturuldu, API ile QUALIFIED durumuna geçirildi. Tabloda yeni durum, API'de aktivite ve atanmış kullanıcı için bildirim görüldü. |
| /users | OWNER tarafından oluşturulan VIEWER tabloda görüldü. VIEWER müşteri okuyabildi; oluşturma isteği 403 döndü. |
| /subscription | FREE planı ekranda görüldü. API ile FREE → PRO → FREE geçişi tamamlandı. |
| /profile | OWNER profili görüldü, arayüzden çıkış giriş formuna döndü. |

Şirket kaydı, şirket bilgisi, rol/izin kataloğu, ekip ve üyelik oluşturma, bildirim ve denetim kaydı okuma API üzerinden çalıştı. Şirket bilgisinde oturumsuz istek 401 döndü. API yazma kontrolleri ile tarayıcıda yapılan kontroller tabloda ayrı belirtilmiştir.

## Hatalar, eksikler ve doğrulama sınırı

- Denenen kullanıcı akışlarında tekrar üretilebilen bir uygulama hatası görülmedi. Tüm endpoint/rol kombinasyonları, her düzenleme modalı, mobil ve uzak dağıtım bu incelemede çalıştırılmadı. 95 testlik Jenkins sonucu önceki ölçümdür.
- Web, PDD'deki yedi rotayı sağlıyor. Kayıt, şirket, rol/izin, ekip/üyelik, not/aktivite, bildirim ve denetim için bağımsız web ekranları yok. İlk OWNER API'den kaydediliyor. Kullanıcı rol filtresi yalnızca açık sayfayı süzüyor.
- Test stratejisinde tarif edilen Excel/Apache POI veri kaynağı mevcut server test kaynakları ve POM'da bulunmuyor. Deney başlamadan önce bunun planlanan/gerçekleşen kapsam farkı olarak kayda alınması gerekir.
- İndirilebilir tam baseline ZIP'i yerelde docs/evidence içinde mevcut. Bu incelemede Git'in izlediği baseline reports/baseline altında 190 dosyaydı; docs/evidence altındaki ZIP izlenmiyordu. Temiz checkout için tam deney arşivinin nereden alınacağını ve checksum doğrulamasını belgelemek gerekir.

## Katmanlar ve bakım bulguları

| Katman | Kaynak kodundaki sorumluluk ve bulgu |
|---|---|
| Controller | 10 sınıf. HTTP sözleşmesi, validasyon, Actor ve DTO'lar. Controller paketinde doğrudan repository/domain import'u saptanmadı. Health kendi küçük yanıt DTO'sunu kullanıyor. |
| Service | 8 sınıf. Yazmalar, tenant kontrolleri, kota, audit ve DTO eşlemesi burada. IdentityService kayıt, JWT üretimi, üyeler ve rol izinlerini bir arada yönetiyor; izin ilişkisinde EntityManager.persist ile repository katmanını aşıyor. |
| Repository | 15 arayüz. Tenant kapsamlı sorgu, kilit ve sayfalama burada. Beş metodun tam adına server/src içinde deklarasyon dışında çağrı bulunmadı (aşağıda). |
| Domain | 15 JPA varlığı. Domain paketinde üst uygulama katmanlarına import bulunmadı. |
| DTO | IdentityDtos ve CrmDtos giriş/çıkış sözleşmelerini tutuyor. CrmDtos.ListPage.request Spring Data sayfalaması ve sıralaması kuruyor; Limit.requireRoom kota istisnası üretiyor. IdentityService.list ayrıca aynı sayfa sınırını ve sıralamayı tanımlıyor. |
| Security | Actor, RolePolicy ve SessionAuthentication principal, rol ve oturum doğrulamasını üstleniyor. SessionAuthentication kullanıcıyı repository üzerinden doğruluyor. |
| Config | SecurityConfig güvenlik zinciri, JWT ve CORS bean'lerini kuruyor. |
| Exception | ApiFailure ve ApiErrors iş hatalarını HTTP statüsü ve JSON hata gövdesine dönüştürüyor. Geçersiz UUID, negatif sayfa ve sayısal olmayan sayfa parametresi 400 INVALID_REQUEST verdi. |

Frontend'de main.js hem router'ı oluşturuyor hem App.vue'yu içe aktarıyor. App.vue da navigationError için main.js'yi içe aktarıyor. Gelecekte bu çift yönlü bağı bir router/state modülüne ayırmak mümkün. Records.vue müşteri, lead ve kullanıcı formu, tablo, filtre ve yetki görünürlüğünü tek dosyada yönetiyor. Sonraki UI değişimlerinde modüle özel form alanlarını ayırmak bakım yükünü azaltabilir. CustomerService içindeki IdentityDtos.UserView import'u kullanılmıyor.

Çağrısı bulunmayan repository metodu adayları:

- CustomerNoteRepository.findAllByCustomer_Company_Id
- LeadActivityRepository.findAllByLead_Company_Id
- NotificationRepository.findAllByUser_Id
- RolePermissionRepository.findAllByRole_Company_Id
- TeamMemberRepository.findAllByTeam_Company_Id

Bu bulgular deney öncesi kaynak dondurma kararından bağımsız bir bakım listesinde tutulmalı. Sorguların dış tüketicileri ve test kapsamı yeniden doğrulanarak ayrı değişiklikte değerlendirilebilir.

## Belgeler ve önerilen klasör düzeni

- Kök AGENTS.md, docs/01–09, docs/modules altındaki üç belge ve docs/prompts altındaki sekiz prompt, SaaSFlow-PDD içindeki karşılıklarıyla aynı içerikte. Toplam 21 çift. İki implementation-log aynı değil: paket kopyası başlangıç şablonu, kökteki docs/implementation-log.md yürütme geçmişi. docs/10-jenkins-ci.md güncel docs altında.
- SaaSFlow-PDD/START-HERE.md ilk kurulumda dosyaları kopyalatmak için yazılmış. Tamamlanmış kurulumdan sonra tarihsel paket belgesi olarak arşivlenebilir. Şablon log ile güncel uygulama günlüğü birleştirilmemeli.
- Tek yetkili belge ağacı olarak docs/ kullanılsın. Numaralı PDD belgeleri, docs/modules, docs/prompts ve implementation-log mevcut yollarında kalsın; AGENTS ve fazlar bu yollara referans veriyor. README üzerinden mimari, yerel başlatma, API sözleşmesi, web kapsamı, CI ve baseline'a tek bir dizin sunulsun. Paket dağıtımı gerekiyorsa SaaSFlow-PDD sürümlü bir anlık görüntü olarak üretilebilir.
- server/ backend, web/ Vue, reports/baseline/ deneyin okunabilir kanıtı, Jenkinsfile ve kök AGENTS.md mevcut konumlarında kalsın. Mobil ayrı depoda kalmalı. Tamamlanan faz promptları deneyin izlenebilirliğini sağlıyor. server/target, web/dist ve web/node_modules yeniden üretilebilir yerel çıktılardır; baseline kanıtı ayrı saklanmalı.
- Öneriler uygulanmadı. Uygulama, test, JaCoCo kapsamı, Jenkinsfile ve polling ayarları korunmuştur.

### Pre-agent cleanup and architecture ? 2026-12-26

User-requested restructuring outside the frozen AI experiment. Historical task sources and retired phase prompts remain accessible at Git revision 1ab98c6. The uncommitted pre-agent review was preserved above before consolidating docs. Verified 21 matching PDD document pairs before removal; the distribution primer and empty packaged log were obsolete. Merged requirements, mobile/release checkpoints, module rules, security/API contracts, database design, tests and CI into the six topic guides alongside this log. Reorganized README and updated AGENTS references. Retained both the evidence ZIP and reports/baseline; verified the ZIP checksum and checked tracked baseline files for changes.

Frontend: web moved to client, with seven page modules, shared record and quota components, account/records/dashboard/subscription services, central HTTP, session store, router and CSS assets. The original account and overview screens were split; the shared records editor preserves its selectors. Changed the frontend directory in Jenkinsfile and the E2E launcher; all other Jenkins steps, SCM polling, Maven configuration, migrations and E2E assertions are unchanged. The local Vite dev server was restarted from client on port 5173.

Backend: CrmDtos now holds quota/page values; SubscriptionService enforces capacity and Pagination creates validated page requests and maps page results. CustomerService, TeamService, LeadService, ObservabilityService and IdentityService use shared pagination. Identity registration, grants, transactions and token issuance stayed together after risk review. The five previously identified repository method candidates were left for a separate persistence review.

Verification on Windows, JDK 25.0.2: client/npm.cmd run build succeeded with 41 transformed modules. server/mvnw.cmd clean verify -Pe2e exited 0 in 73 seconds. Compared JUnit test names against baseline: all 95 matched (74 Surefire, 15 IT, 6 browser); zero failures, errors or skips. All seven UI routes were also exercised in headless Chrome against the existing local development API. Confirmed the current HTML, XML and CSV reports and checked active local Markdown links. Jenkins was not invoked in this cleanup.

| Metric | Initial covered/total | Current covered/total | Initial % | Current % | Delta (pp) |
|---|---:|---:|---:|---:|---:|
| INSTRUCTION | 4593/4731 | 4561/4697 | 97.08 | 97.10 | +0.02 |
| LINE | 837/867 | 838/867 | 96.54 | 96.66 | +0.12 |
| BRANCH | 138/180 | 134/172 | 76.67 | 77.91 | +1.24 |
| METHOD | 378/398 | 377/397 | 94.97 | 94.96 | -0.01 |
| CLASS | 78/78 | 79/79 | 100.00 | 100.00 | +0.00 |

Production class and branch totals changed during restructuring. This is a pre-agent measurement; no AI-generated tests or deployment. Excel/POI remains an outstanding test-strategy item.

### CRM panel redesign — 2026-12-26

Updated client/src/App.vue, assets/style.css, router/index.js, Login/Dashboard/Profile/Subscription pages and shared RecordList/QuotaUsage. Added AppIcon, BrandMark and StatusBadge. The responsive shell, dashboard chart and records use real API data. Subscription plan switching asks for confirmation. Access tokens stay in reactive memory; a protected deep link or refresh returns to its requested route after authentication.

User identity and BCrypt password hashes are stored in PostgreSQL users; company_id and role_id reference the tenant and role. Login issues a 30-minute JWT; SessionAuthentication checks the active user, expiry and token_version. No dedicated failed-login application logger or audit write was found in the login path. A controlled failed login returned 401 and the tenant audit total did not change. Unauthenticated /auth/me returned 401. The VIEWER E2E case verified a forbidden write returns 403. No credentials were written to logs by these checks.

Windows verification: npm.cmd run build in client succeeded (44 modules). mvnw.cmd -B -ntp clean verify -Pe2e in server succeeded in 75 seconds; 74 Surefire, 15 integration and 6 Selenium tests, zero failures/errors/skips. Additional headless Chrome checks on the running development services covered password visibility, four real metric cards, badges, history navigation, refresh/login return, plan-switch cancellation, profile and mobile width at 390 px. No changes to database schema, backend API, test assertions, Jenkins configuration or baseline. The existing local development services remain available for manual inspection.

### 2026-12-27 — Frontend design amendment for company registration

Requested scope: include a public registration form in the shared guest layout, use the existing registration API, redirect to sign-in with confirmation and verify four registration scenarios alongside the original 95 tests.

Verified the existing working-tree implementation in client/src/pages/auth/RegisterPage.vue, pages/Login.vue, router/index.js, layouts/AuthLayout.vue and services/auth.service.js against AuthenticationController, IdentityDtos.Register and IdentityService. The four fields submitted exclude confirmation and authorization data. Reviewed the four registration scenarios in CrmBrowserE2E. Updated README.md and docs/testing.md with the suite scope and results.

In client, npm.cmd run build passed (47 modules). In server, .\mvnw.cmd -B -ntp clean verify -Pe2e passed in 1:05 with 74 Surefire, 15 integration and 10 Selenium tests, zero failures, errors or skips. The tests used isolated H2. No blockers.

### 2026-12-27 — Existing Windows development cluster startup

Added scripts/start-dev.ps1, updated .env.example and documented startup in README.md. Recovered the existing connection and JWT configuration from the running local review backend into a Git-ignored root .env with a current-user-only file ACL. The launcher starts the existing PGDATA if stopped, checks the active port, authenticates with psql and forwards Spring settings to the backend. It checks both HTTP services and reuses healthy instances.

Verified powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\start-dev.ps1 against 127.0.0.1:55439/saasflow_dev. Replaced the older review backend process with the workspace backend, retained the active PostgreSQL and Vite processes, and verified authenticated SELECT 1, API health UP and HTTP 200 on /login. Repeated the launcher with services running. Checked git check-ignore and git ls-files for .env. Cold PostgreSQL start was not exercised against the live cluster.

### 2026-12-27 — Final MVP verification before AI testing

Ran npm.cmd run build in client and .\mvnw.cmd -B -ntp clean verify -Pe2e in server. The client built 47 modules. Maven passed 99 tests in 92 seconds with no failures, errors or skips. Checked all 95 original execution names, source layout, duplicate source files, documentation, Git exclusions, current secret values and Jenkins test selectors. The Jenkins count guard remains 95; this verification ran locally. Archived JaCoCo and JUnit evidence, test fixtures, input checksums and the per-class branch breakdown in reports/pre-ai-baseline. Updated .gitignore for those report directories, README.md, docs/testing.md and the Phase 05 screen count in docs/requirements.md. The original reports/baseline tree shows no Git changes. No changes to application code, tests, coverage configuration or development database.

### 2026-12-27 — Manual Render Free and Neon deployment preparation

Added server/Dockerfile, server/.dockerignore, the prod profile in server/src/main/resources/application-prod.properties and docs/deployment.md. Linked the manual Frankfurt setup from README.md. The Java 25 image uses the Maven Wrapper and a non-root JRE runtime. The profile uses the existing database/JWT/CORS bindings, Render PORT, and small Tomcat and Hikari pools.

Ran server/mvnw.cmd -B -ntp clean verify -Pe2e on Windows. All 99 tests passed (74 Surefire, 15 integration, 10 Selenium), zero failures/errors/skips; Maven elapsed 2:44. Built the image with docker build -t saasflow-render-check:local server. Started it with a 512 MiB cgroup limit, PORT=10987 and a fresh temporary PostgreSQL 17 container. Verified UID 10001, HTTP health UP, successful Flyway versions 1 and 2, and 15 application tables excluding Flyway history. Removed both temporary containers and their network. The first PostgreSQL image pull ended with EOF, and the retry succeeded. Live Render/Neon connectivity and performance under load were outside this local verification.

### 2026-12-27 — Shared API deployment readiness review

Reviewed the existing Java 25 Docker build, prod profile, environment bindings, CORS, health endpoint and migration setup. Updated README.md and docs/deployment.md with Vue hosting settings and the shared HTTPS base URL and bearer-token contract for a future native client. Built Vue into a temporary directory with a placeholder VITE_API_BASE_URL and verified that the generated JavaScript contained it (47 modules). Ran server/mvnw.cmd -B -ntp clean verify -Pe2e against isolated H2: 74 Surefire, 15 integration and 10 Selenium cases passed with zero failures, errors or skips. This review performed no cloud deployment.

### 2026-12-27 — Manual production deployment completed

The project owner confirmed the Frankfurt production deployment of backend revision `a69ada4` from `java-rewrite`. Render served the Vue app and Spring API. The API health response was `{"status":"UP"}`. Neon SQL Editor confirmed user, customer and lead records, 15 application tables and the Flyway history table. Flyway V1 and V2 succeeded with a PostgreSQL 18.7 compatibility warning. After the CORS origin update, a slow manual redeploy was canceled and the environment-triggered deployment succeeded.

Updated README.md, docs/deployment.md and this log from the owner's deployment and smoke-test results. The deployment guide records timings, the customer deletion check, the live web checks and the cold-start limitation. The 99/99 automated result belongs to the earlier test run. The owner identified the same monorepo as the location for future Flutter development, superseding the earlier separate-repository plan. Both clients will access Neon through the shared Spring API. Render Auto-Deploy is off; automated CD and AI-assisted testing remain future phases.

## 2026-12-29 · Phase M01.2 — Android PDD

User task M01.2 supersedes the historical separate mobile repository decision. Updated AGENTS.md, docs/architecture.md and docs/requirements.md to reserve mobile/ and docs/mobile/ in YMG-SaaS. Updated only the mobile test location in docs/testing.md. Corrected the three team/plan/subscription read ceilings in docs/api.md against RolePolicy. Added docs/mobile/01–09, requirements-traceability.md, implementation-log.md and prompts/02-project-setup.md. See [mobile phase record](mobile/implementation-log.md).

Read-only source checks used rg, Get-Content and git rev-parse HEAD (013c4be). The specification covers 19 screens and FR-01–FR-16. M02 setup is planned. No application build, test execution, remote database operation or deployment in this documentation phase. No implementation blocker identified; Android tooling and device readiness await M02.
