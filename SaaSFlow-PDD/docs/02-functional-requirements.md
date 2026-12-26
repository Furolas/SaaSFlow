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
| FR-16 | Web seven screens (docs/07); mobile nineteen screens (docs/07), API-driven with loading/error/empty state and responsive layouts. |

## Error standards
400 invalid request/validation; 401 invalid or expired session; 403 permission failure; 404 inaccessible/missing resource; 409 conflicts/limits; 500 unexpected error with generic message (server logs sanitized). No raw database exception shown. UUID formats validated. Server enforces finite nonnegative prices and reasonable pagination limits.
