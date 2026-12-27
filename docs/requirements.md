# SaaSFlow — Project overview (PDD)

## Goal and scope
One multi-tenant CRM platform for two course projects. YMG-SaaS contains shared Java backend, simplified Vue web, Java tests and shared requirements. A separate Mobil-SaaS repository contains Flutter/Dart mobile and its PDD records. Both use the same remote REST API and PostgreSQL database. No duplicated backend.

Mobile mandatory requirements (from course announcement): at least 15 meaningful relational tables/collections and 15 distinct screens, online CRUD using remote backend, register/login/logout, session management, multi-role and operation-level authorization enforced server-side, Android or iOS (Android selected), responsive and loading/error/empty states, PDD docs and recorded prompts before coding. Java and JUnit are required by the verification course as reported by user; full official web grading rubric was not supplied. Test approaches are based on the provided JUnit/Mockito/H2/Selenium lab examples.

## MVP
15 tables, 19 mobile screens, 8 web screens. Roles OWNER, ADMIN, EMPLOYEE, VIEWER. Company registration, authentication, customers/notes, leads/activities, users/roles, teams/members, subscriptions/quotas, notifications, dashboard and audit. FREE and PRO are simulated plans, no payments, enterprise, invitation email, complex charts or external integrations.

## Standards
Work in small phases with acceptance criteria; maintain docs as actual implementation evolves. Web is intentionally a smaller client, not a smaller backend. All data operations are subject to tenant and permission rules. No reliance on static mock data for final demo. Security and tests are first-class, not afterthoughts.

# Functional requirements
IDs are stable for test traceability. All IDs are UUID unless documented otherwise. All times UTC.

| ID | Behavior and acceptance |
|---|---|
| FR-01 | Public registration creates company, OWNER, tenant roles, role permissions and FREE subscription atomically. Unique normalized email across accounts. Company name 3–100 chars, name 3–150 chars, valid email, password 8–72 UTF-8 bytes, confirm password on UI. No selecting role or company from public request. |
| FR-02 | Login authenticates active user with password; reject invalid credentials uniformly. Return JWT and profile; logout invalidates outstanding tokens for that account via token version. Profile reads own identity; user may update own display name only. |
| FR-03 | API verifies authenticated company and permissions per operation, including cross-tenant resource IDs. Return 404 for missing/foreign resource; 401 unauthenticated, 403 unauthorized. |
| FR-04 | Customer CRUD, list search on name/email, pagination. Name 3–150 trimmed; optional valid email and optional phone 10–20 chars; normalize email lowercase. Duplicate email within tenant rejected (409); null email allowed. Deletion rejected when linked leads exist (409), otherwise notes cascade. |
| FR-05 | Customer notes list/create/delete, text 1–1000 chars; record author and timestamp. Deletion by author with write permission or manager with permission; cross-tenant forbidden. |
| FR-06 | Lead CRUD and status change (NEW, CONTACTED, QUALIFIED, PROPOSAL, WON, LOST). Title 3–150, value >=0, valid customer from same tenant, optional active assigned user from same tenant. All six statuses allowed; no arbitrary values. Deletion cascades activities. |
| FR-07 | Lead activity list/create, notes 1–1000 chars; status changes generate activity; log timestamp and author. Activities append-only. |
| FR-08 | User list/create/update/deactivate. Unique normalized email, password rules at create. Owner immutable except own profile. ADMIN can manage only EMPLOYEE/VIEWER; OWNER may manage ADMIN/EMPLOYEE/VIEWER. Users cannot deactivate/change own role. Deactivated users cannot log in; count only active users for quota. |
| FR-09 | Tenant roles and permission matrix list; OWNER may edit ADMIN/EMPLOYEE/VIEWER permission sets within baseline ceiling; OWNER permission set immutable, ADMIN cannot be granted role editing or plan switching, EMPLOYEE/VIEWER cannot be granted privileged permissions outside their ceiling. |
| FR-10 | Team CRUD (name 3–100, unique tenant name case-insensitively), list members, add/remove membership; same company and active user; duplicate membership 409. Deleting team cascades memberships only. |
| FR-11 | FREE/PRO plans seeded, one subscription per company, plan switch by OWNER; simulated plan switch, no billing. Reject downgrade if active usage exceeds target limits. |
| FR-12 | Quotas: FREE max users 3, customers 20, leads 10, teams 2. PRO max users 10, customers 100, leads 50, teams 10. Allow create when count < limit; at/above limit reject 409 QUOTA_EXCEEDED. Count and write in same transaction with tenant row lock. |
| FR-13 | Notification list for current user, mark one or all own notifications read; create server-side on lead assignment/status change (when assignee exists). No cross-user access. |
| FR-14 | Audit records successful mutations, actor, action, entity type/id, tenant, time; never log passwords/tokens/secret values. Owner/admin can view tenant audit only, append-only, audit persists after entity removal. |
| FR-15 | Dashboard counts active users, customers, leads by status, teams and current quota usage for tenant; roles with dashboard permission see it. |
| FR-16 | Web eight screens (docs/requirements.md); mobile nineteen screens (docs/requirements.md), API-driven with loading/error/empty state and responsive layouts. |

## Error standards
400 invalid request/validation; 401 invalid or expired session; 403 permission failure; 404 inaccessible/missing resource; 409 conflicts/limits; 500 unexpected error with generic message (server logs sanitized). No raw database exception shown. UUID formats validated. Server enforces finite nonnegative prices and reasonable pagination limits.

# UI / UX guidelines (web and mobile)

Web has eight routes: /login and /register (public), /dashboard, /customers, /leads, /users, /subscription, /profile. Compact left sidebar, top header company/user, clean blue/neutral palette, no unnecessary cards or filler. Customers/Leads/Users use table, search or relevant filter, create/edit modal and delete confirmation; show errors and success. Dashboard counts with status summaries. Subscription shows plan and quota usage; switch only OWNER. Profile view/name edit/logout. Login accepts email and password. Public registration requires company name, full name, email, password and confirmation. The server assigns the tenant, OWNER role and FREE subscription. A successful registration redirects to login with a confirmation message. Guard routes and menus using backend /auth/me; restore access state on navigation; 401 clears session and redirects. All routes use real API. Accessibility: labels, keyboard controls, focus, contrast, tables responsive horizontally, no icon-only destructive action without accessible name.

Mobile (separate Flutter repo) at least 19 distinct navigable screens: Login, Register, Dashboard, Customer List, Customer Detail (notes), Customer Form, Lead List, Lead Detail (activities), Lead Form, User List, User Form, Role Management, Team List, Team Detail (members), Team Form, Subscription, Notifications, Profile, Audit Logs. Forms reused for edit/create, count as one screen each. Team members and notes managed inside detail screens. Real routes/screen widgets, no artificial duplicates. Navigation bottom tabs for dashboard/customers/leads/profile, drawer or menu for role-authorized management. Apply same design colors and terminology, handle loading, retryable errors, empty lists, validation, responsive phone sizes, confirmation for destructive operations. Keep mobile contract version linked to backend commit. Verify on Android emulator or device with remote backend, not solely localhost/mock.

# CRM module implementation checkpoints (Phase 04)
Use FR-04–07, docs/database.md, docs/api.md and docs/testing.md as normative specifications.
1. Customer: tenant-scoped repository CRUD/search, validation, duplicates, quota/lock and delete conflict. Add tests for valid, duplicate, blank/short/long name, linked lead delete, foreign ID. Exit: full round trip passes and no forbidden write.
2. Customer notes: list, add, delete using nested customerId, author and manager rules. Test mismatch customer ID, wrong tenant, empty/oversize.
3. Leads: create/update/read/delete/status with scoped customer, active assignee and valid price/status, activity on actual status change; assign notification; employee without users.read can leave assignee null or assign own ID (do not expose full user list), manager may select authorized list. Test each branch. 
4. Activities: append NOTE, list existing status changes, no delete/update; check parent tenant and mismatch. 
For each checkpoint record prompt, changed files and test outcomes before next. Do not implement a duplicate business rule in Vue/Flutter.

# Administration module checkpoints (phases 03/04)
Use FR-08–12 and normative contracts. User creation enforces role hierarchy, normalized unique email and active-user quota. Updating inactive user to active also consumes quota; lock company before checking. Deactivation invalidates sessions and never deletes historical author. Role permission edit only OWNER within ceilings. Team CRUD/member management uses tenant-scoped IDs, unique name/member, current active membership eligibility. Subscriptions expose actual usage; downgrade blocked if any current count above target. Unit tests mock collaborators, integration tests check transaction boundaries and no persistence on failure; record exact command output.

# Notifications, audit and dashboard
Implement FR-13–15. Successful CRM/admin mutations emit audit rows in the same transaction where practical; never include credential fields or raw request bodies. No audit of failed login with raw email/password. At least lead assignment and actual status change issue notification to assigned active user only. Dashboard uses actual tenant-scoped counts, including all lead statuses (zero when absent) and quota use. Notifications and audit views are paged and restricted according to permissions. Test own notifications, wrong user, tenant mixed fixtures, counts after writes and rollback/no audit on failure.

# 10-day accelerated roadmap

Complete shared backend and simplified web first; mobile work separate. Historical phase prompts are available in Git at revision 1ab98c6. Read dependencies and previous results before changes. Stop after requested phase; confirm tests and review. Commit only at user request.

| Phase/day | Deliverables and exit gate |
|---|---|
| 01 / day 1 | Scaffold Java/Maven Wrapper Spring Web+Validation, JUnit 5, public health endpoint, initial tests pass; record exact versions. |
| 02 / day 1 | 15 tables + JPA entities/Flyway seeds, PostgreSQL env config, H2 test profile, migration smoke on dedicated PG, unit/integration setup. |
| 03 / day 2 | Register, login, logout, company, roles/users, security and permission enforcement; auth/tenant/role tests pass. FREE defaults and quota helper exist before user create. |
| 04 / days 3–4 | Customers, notes, leads, activities, teams, subscriptions/quotas, notifications/audit/dashboard; each endpoint validated and tested. |
| 05 / day 5 | Vue 8-screen web with real API, build, smoke tests; remote API deploy/test preparation. |
| 06 / days 6–8 | Separate mobile repo Flutter 19 screens, PDD copy/reference, Android, remote deploy and integration. |
| 07 / day 9 | Excel, parameterized, mock and integration gaps, Selenium, JaCoCo baseline (95 passing tests, 96.54% line, 76.67% branch), up to three additive AI test cycles (>=90% branch), Jenkins automatic deployment gate and defect report per [the test strategy](testing.md). |
| 08 / day 10 | Acceptance checklist, demo, documentation, fix blockers, verify real results. |

Prioritize mandatory auth, 15 tables, >=15 mobile screens, online integration, PDD and meaningful test coverage over visual extras. If delays occur, reduce styling and optional enhancements; do not remove mandatory scope or fake data. Hosting provider and exact costs not selected. Mobile and web course eligibility for shared backend to be confirmed with instructors; web rubric beyond Java/JUnit not verified.

## Remaining delivery work

# Phase 06 — Mobile (run in separate Mobil-SaaS repository only)
Copy/version shared docs and record backend repository/commit; create Flutter Android project (Dart) with core/models/services/repositories/providers/screens/widgets; 19 defined distinct screens, navigation and real remote HTTPS REST API. Auth token secure storage, permission-aware navigation, loading/error/empty, responsive layouts. Implement CRUD and nested operations against actual backend, not static mock data in final app. Use separate mobile-specific AGENTS.md consistent with shared rules; add widget/unit and integration smoke; run flutter analyze/test and Android build and device test, document actual results. Record PDD prompts per module and reference exact API contract. Never change backend without matching documented change in web repository.

# Phase 08 — Release checks
Compare FR-01–16 and course checklist against actual implementation. Build server and client, verify tests, verify remote endpoint and Android if mobile repo available; document counts and real results, setup steps, environment example, known issues and exact evidence. Keep README truthful, no credentials, no force push or unsolicited Git operations. Provide a short report and stop.
Check the Phase 07 baseline, cycle reports and deployment gate in docs/testing.md before Jenkins automatically deploys the verified artifact. If any acceptance criterion lacks passing evidence, issue the failure report and block deployment.
