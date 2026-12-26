# 10-day accelerated roadmap

Complete shared backend and simplified web first; mobile work separate. Each phase has its own prompt. Read dependencies and previous results before changes. Stop after requested phase; confirm tests and review. Commit only at user request.

| Phase/day | Deliverables and exit gate |
|---|---|
| 01 / day 1 | Scaffold Java/Maven Wrapper Spring Web+Validation, JUnit 5, public health endpoint, initial tests pass; record exact versions. |
| 02 / day 1 | 15 tables + JPA entities/Flyway seeds, PostgreSQL env config, H2 test profile, migration smoke on dedicated PG, unit/integration setup. |
| 03 / day 2 | Register, login, logout, company, roles/users, security and permission enforcement; auth/tenant/role tests pass. FREE defaults and quota helper exist before user create. |
| 04 / days 3–4 | Customers, notes, leads, activities, teams, subscriptions/quotas, notifications/audit/dashboard; each endpoint validated and tested. |
| 05 / day 5 | Vue 7-screen web with real API, build, smoke tests; remote API deploy/test preparation. |
| 06 / days 6–8 | Separate mobile repo Flutter 19 screens, PDD copy/reference, Android, remote deploy and integration. |
| 07 / day 9 | Excel, parameterized, mock and integration gaps, Selenium, JaCoCo baseline (95 passing tests, 96.54% line, 76.67% branch), up to three additive AI test cycles (>=90% branch), Jenkins automatic deployment gate and defect report per docs/08. |
| 08 / day 10 | Acceptance checklist, demo, documentation, fix blockers, verify real results. |

Prioritize mandatory auth, 15 tables, >=15 mobile screens, online integration, PDD and meaningful test coverage over visual extras. If delays occur, reduce styling and optional enhancements; do not remove mandatory scope or fake data. Hosting provider and exact costs not selected. Mobile and web course eligibility for shared backend to be confirmed with instructors; web rubric beyond Java/JUnit not verified.
