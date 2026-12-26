# SaaSFlow — Project overview (PDD)

## Goal and scope
One multi-tenant CRM platform for two course projects. YMG-SaaS contains shared Java backend, simplified Vue web, Java tests and shared requirements. A separate Mobil-SaaS repository contains Flutter/Dart mobile and its PDD records. Both use the same remote REST API and PostgreSQL database. No duplicated backend.

Mobile mandatory requirements (from course announcement): at least 15 meaningful relational tables/collections and 15 distinct screens, online CRUD using remote backend, register/login/logout, session management, multi-role and operation-level authorization enforced server-side, Android or iOS (Android selected), responsive and loading/error/empty states, PDD docs and recorded prompts before coding. Java and JUnit are required by the verification course as reported by user; full official web grading rubric was not supplied. Test approaches are based on the provided JUnit/Mockito/H2/Selenium lab examples.

## MVP
15 tables, 19 mobile screens, 7 web screens. Roles OWNER, ADMIN, EMPLOYEE, VIEWER. Company registration, authentication, customers/notes, leads/activities, users/roles, teams/members, subscriptions/quotas, notifications, dashboard and audit. FREE and PRO are simulated plans, no payments, enterprise, invitation email, complex charts or external integrations.

## Standards
Work in small phases with acceptance criteria; maintain docs as actual implementation evolves. Web is intentionally a smaller client, not a smaller backend. All data operations are subject to tenant and permission rules. No reliance on static mock data for final demo. Security and tests are first-class, not afterthoughts.
