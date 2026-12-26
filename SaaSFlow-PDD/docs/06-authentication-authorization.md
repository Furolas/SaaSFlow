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
