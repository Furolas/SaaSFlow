# REST API contract v1
Base path /api/v1. JSON. UUIDs as strings; timestamps ISO-8601 UTC. Success response is DTO directly (or list page {items:[...],page:0,size:20,totalElements:0,totalPages:0}); create 201; get/update 200; delete/logout 204. Error body {code:string,message:string,fieldErrors:{field:message}}; fieldErrors optional. List page defaults page=0,size=20; size 1–100; stable ordering (createdAt desc then id). Accept search only where documented. Bearer token except login/register. No companyId in write DTOs. All protected queries scoped to principal. camelCase fields.

| Verb + path | Request / response |
|---|---|
| POST /auth/register | companyName,fullName,email,password -> {accessToken,expiresIn,user} |
| POST /auth/login | email,password -> {accessToken,expiresIn,user} |
| POST /auth/logout | no body -> 204, revoke all user's issued tokens |
| GET /auth/me | profile {id,companyId,companyName,fullName,email,role,permissions:[codes]} |
| PATCH /auth/me | fullName -> profile |
| GET /company | {id,name,createdAt} |
| GET /dashboard | {customers,activeUsers,teams,leadsByStatus,quota:{users,customers,leads,teams}}; quota fields {used,max} |
| GET /customers?search=&page=&size= | page<Customer> |
| POST /customers | fullName,email?,phone? -> Customer |
| GET /customers/{id} | Customer |
| PUT /customers/{id} | fullName,email?,phone? -> Customer |
| DELETE /customers/{id} | 204 |
| GET /customers/{id}/notes | page<Note> |
| POST /customers/{id}/notes | text -> Note |
| DELETE /customers/{id}/notes/{noteId} | 204 |
| GET /leads?status=&page=&size= | page<Lead> |
| POST /leads | title,customerId,assignedUserId?,estimatedValue,status -> Lead |
| GET /leads/{id} | Lead |
| PUT /leads/{id} | same fields as create -> Lead |
| PATCH /leads/{id}/status | status -> Lead |
| DELETE /leads/{id} | 204 |
| GET /leads/{id}/activities | page<Activity> |
| POST /leads/{id}/activities | text -> Activity (NOTE) |
| GET /users?page=&size= | page<User> |
| POST /users | fullName,email,password,roleCode -> User |
| GET /users/{id} | User |
| PUT /users/{id} | fullName,roleCode,active -> User (email immutable) |
| DELETE /users/{id} | 204 (deactivation) |
| GET /roles | array<Role> |
| GET /permissions | array<Permission> |
| PUT /roles/{id}/permissions | permissionCodes:[...] -> Role |
| GET /teams | page<Team> |
| POST /teams | name -> Team |
| GET /teams/{id} | Team |
| PUT /teams/{id} | name -> Team |
| DELETE /teams/{id} | 204 |
| GET /teams/{id}/members | array<User> |
| POST /teams/{id}/members | userId -> User (201) |
| DELETE /teams/{id}/members/{userId} | 204 |
| GET /plans | array<Plan> |
| GET /subscription | {plan,startedAt,updatedAt,quota} |
| PUT /subscription | planCode -> Subscription |
| GET /notifications | page<Notification> |
| PATCH /notifications/{id}/read | no body -> Notification |
| PATCH /notifications/read-all | no body -> 204 |
| GET /audit-logs | page<AuditLog> |
| GET /health | {status:"UP"} public, no DB/secret leakage |

DTOs:
Customer {id,fullName,email,phone,createdAt,updatedAt}; Note {id,text,authorId,createdAt}; Lead {id,title,customerId,customerName,assignedUserId,estimatedValue,status,createdAt,updatedAt}; Activity {id,type,text,authorId,createdAt}; User {id,fullName,email,role,active,createdAt}; Role {id,code,name,permissionCodes}; Permission {code,description}; Team {id,name,createdAt}; Plan {code,name,maxUsers,maxCustomers,maxLeads,maxTeams}; Notification {id,title,message,readAt,createdAt}; AuditLog {id,actorId,action,entityType,entityId,createdAt}. No password hashes or tokenVersion. For role/tenant restrictions see the Authn / Authz section below. For cross-tenant resource IDs return 404 for resource lookups where permission allows; do not leak existence. For UI data selection use authorized scoped lists.

# Authn / Authz

Register company+owner transactionally, never elevated role supplied by user. BCrypt password hashing, no raw password stored/logged. Login issues signed JWT HS256, issuer saasflow, expiry 30 minutes; secret from env, >=32 random bytes. Verify signature/issuer/expiry; subject user UUID and version claim; lookup active user and matching token_version on each protected request. Use actual DB role & permissions, not claims, for decisions. Logout increments token_version (revokes all sessions for user; explicit MVP limitation). Deactivation/role change increment version; password change out of scope. Profile can update own fullName only. Web access token in memory (reload requires login); mobile store in secure platform storage and clear on 401/logout. Backend authorization always definitive. HTTPS for remote deployment.

## Permission catalog and default ceilings

| Permission | OWNER | ADMIN | EMPLOYEE | VIEWER |
|---|:---:|:---:|:---:|:---:|
| company.read, dashboard.read | Y | Y | Y | Y |
| customers.read, leads.read | Y | Y | Y | Y |
| customers.create, customers.update | Y | Y | Y | - |
| customers.delete | Y | Y | - | - |
| notes.read, activities.read | Y | Y | Y | Y |
| notes.create, notes.delete, activities.create | Y | Y | Y | - |
| leads.create, leads.update | Y | Y | Y | - |
| leads.delete | Y | Y | - | - |
| users.read, users.create, users.update, users.delete | Y | Y | - | - |
| roles.read, permissions.read | Y | Y | - | - |
| roles.update | Y | - | - | - |
| teams.read | Y | Y | Y | Y |
| teams.create, teams.update, teams.delete, teams.members.manage | Y | Y | - | - |
| plans.read, subscription.read | Y | Y | Y | Y |
| subscription.update | Y | - | - | - |
| audit.read | Y | Y | - | - |
| notifications.read, notifications.update, profile.read, profile.update | Y | Y | Y | Y |

Comma-separated entries are distinct codes. Owner role immutable. Role permission editing may remove/re-add permissions only within baseline ceiling; mandatory profile/notification self permissions stay granted for all roles. Public auth operations don't require permission. OWNER can manage other roles except OWNER; ADMIN only EMPLOYEE/VIEWER; no self-role update/deactivation; no role assignment of OWNER; assigned role must be below actor hierarchy. Notes deletion only author or OWNER/ADMIN plus permission. For list and nested reads, filter by authenticated tenant (notifications also user). Reject malicious tenant ID, foreign nested ID and mismatched relationship. UI hides inaccessible items according to profile permissions but API independently guards each operation. Audit log successful mutations. Test all critical permissions and tenant paths.

## Web registration client

The guest form at /register sends companyName, fullName, email and password to POST /api/v1/auth/register. Confirmation is compared locally. The client handles a duplicate email conflict (409), ignores the session returned on creation (201) and redirects to /login for explicit sign-in. The backend derives all tenant, role and plan assignments.
