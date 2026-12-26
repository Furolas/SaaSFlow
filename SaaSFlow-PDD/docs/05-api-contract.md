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
Customer {id,fullName,email,phone,createdAt,updatedAt}; Note {id,text,authorId,createdAt}; Lead {id,title,customerId,customerName,assignedUserId,estimatedValue,status,createdAt,updatedAt}; Activity {id,type,text,authorId,createdAt}; User {id,fullName,email,role,active,createdAt}; Role {id,code,name,permissionCodes}; Permission {code,description}; Team {id,name,createdAt}; Plan {code,name,maxUsers,maxCustomers,maxLeads,maxTeams}; Notification {id,title,message,readAt,createdAt}; AuditLog {id,actorId,action,entityType,entityId,createdAt}. No password hashes or tokenVersion. For role/tenant restrictions refer to docs/06. For cross-tenant resource IDs return 404 for resource lookups where permission allows; do not leak existence. For UI data selection use authorized scoped lists.
