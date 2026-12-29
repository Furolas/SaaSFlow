# REST entegrasyonu

Taban yolu /api/v1; HTTPS, JSON ve camelCase kullanılır. Kimlikler UUID metni, zamanlar UTC ISO-8601 biçimindedir. Aşağıdaki sözleşme [controller'lar](../../server/src/main/java/com/saasflow/controller) ve [ortak API](../api.md) ile birlikte sürümlenir. Okuma/güncelleme 200, oluşturma 201, silme/logout ve toplu okundu 204. Login 200 döner.

| Metot ve yol | İstek ve yanıt |
|---|---|
| POST /auth/register | companyName,fullName,email,password -> {accessToken,expiresIn,user} |
| POST /auth/login | email,password -> {accessToken,expiresIn,user} |
| POST /auth/logout | no body -> 204, revoke all user's issued tokens |
| GET /auth/me | profile {id,companyId,companyName,fullName,email,role,permissions:[codes]} |
| PATCH /auth/me | fullName -> profile |
| GET /company | {id,name,createdAt} |
| GET /dashboard | {customers,activeUsers,teams,leadsByStatus,quota:{users,customers,leads,teams}}; quota fields {used,max} |
| GET /customers?search=&page=&size= | `Page<Customer>` |
| POST /customers | fullName,email?,phone? -> Customer |
| GET /customers/{id} | Customer |
| PUT /customers/{id} | fullName,email?,phone? -> Customer |
| DELETE /customers/{id} | 204 |
| GET /customers/{id}/notes | `Page<Note>` |
| POST /customers/{id}/notes | text -> Note |
| DELETE /customers/{id}/notes/{noteId} | 204 |
| GET /leads?status=&page=&size= | `Page<Lead>` |
| POST /leads | title,customerId,assignedUserId?,estimatedValue,status -> Lead |
| GET /leads/{id} | Lead |
| PUT /leads/{id} | same fields as create -> Lead |
| PATCH /leads/{id}/status | status -> Lead |
| DELETE /leads/{id} | 204 |
| GET /leads/{id}/activities | `Page<Activity>` |
| POST /leads/{id}/activities | text -> Activity (NOTE) |
| GET /users?page=&size= | `Page<User>` |
| POST /users | fullName,email,password,roleCode -> User |
| GET /users/{id} | User |
| PUT /users/{id} | fullName,roleCode,active -> User (email immutable) |
| DELETE /users/{id} | 204 (deactivation) |
| GET /roles | `Role[]` |
| GET /permissions | `Permission[]` |
| PUT /roles/{id}/permissions | permissionCodes:[...] -> Role |
| GET /teams | `Page<Team>` |
| POST /teams | name -> Team |
| GET /teams/{id} | Team |
| PUT /teams/{id} | name -> Team |
| DELETE /teams/{id} | 204 |
| GET /teams/{id}/members | `User[]` |
| POST /teams/{id}/members | userId -> User (201) |
| DELETE /teams/{id}/members/{userId} | 204 |
| GET /plans | `Plan[]` |
| GET /subscription | {plan,startedAt,updatedAt,quota} |
| PUT /subscription | planCode -> Subscription |
| GET /notifications | `Page<Notification>` |
| PATCH /notifications/{id}/read | no body -> Notification |
| PATCH /notifications/read-all | no body -> 204 |
| GET /audit-logs | `Page<AuditLog>` |
| GET /health | {status:"UP"} public, no DB/secret leakage |

## DTO alan sözlüğü

| Java yanıtı | JSON alanları |
|---|---|
| Session / Profile | accessToken, expiresIn, user / id, companyId, companyName, fullName, email, role, permissions |
| CompanyView | id, name, createdAt |
| CustomerView / NoteView | id, fullName, email, phone, createdAt, updatedAt / id, text, authorId, createdAt |
| LeadView | id, title, customerId, customerName, assignedUserId, estimatedValue, status, createdAt, updatedAt |
| ActivityView | id, type, text, authorId, createdAt |
| UserView / RoleView / PermissionView | id, fullName, email, role, active, createdAt / id, code, name, permissionCodes / code, description |
| TeamView | id, name, createdAt |
| PlanView / SubscriptionView | code, name, maxUsers, maxCustomers, maxLeads, maxTeams / plan, startedAt, updatedAt, quota |
| NotificationView / AuditView | id, title, message, readAt, createdAt / id, actorId, action, entityType, entityId, createdAt |
| Dashboard | customers, activeUsers, teams, leadsByStatus, quota |

Quota anahtarları users, customers, leads, teams; değerler {used,max}. Sayfalı ListPage ve Users nesneleri items,page,size,totalElements,totalPages içerir. İlk sayfa 0, varsayılan boyut 20, sınır 1–100 ve page × size en çok 2147483647. Üyeler, roller, izinler ve planlar doğrudan dizidir. Lead durumları NEW, CONTACTED, QUALIFIED, PROPOSAL, WON, LOST. Boş müşteri e-postası ve telefonu, atanmamış sorumlu ve okunmamış readAt null olabilir.

İstek alanları yukarıdaki tabloda, zorunluluk ve sınırlar [ekran gereksinimlerinde](02-functional-requirements.md) bulunur. PUT tam DTO gönderir. Bilinmeyen alanlar reddedilir. Profildeki companyId yazma gövdesine kopyalanmaz. Hata gövdesinde code, message ve varsa fieldErrors okunur; 400 alan doğrulaması, 401 oturum, 403 yetki, 404 eksik/erişilemeyen kayıt, 409 benzersizlik, ilişki veya kota çakışmasıdır. Ağ ve 5xx hatalarında güvenli okuma tekrarlanabilir. Kaynak: [Java DTO tanımları](../../server/src/main/java/com/saasflow/dto).
