# CRM module implementation checkpoints (Phase 04)
Use FR-04–07, docs/04, docs/05, docs/06 and docs/08 as normative specifications.
1. Customer: tenant-scoped repository CRUD/search, validation, duplicates, quota/lock and delete conflict. Add tests for valid, duplicate, blank/short/long name, linked lead delete, foreign ID. Exit: full round trip passes and no forbidden write.
2. Customer notes: list, add, delete using nested customerId, author and manager rules. Test mismatch customer ID, wrong tenant, empty/oversize.
3. Leads: create/update/read/delete/status with scoped customer, active assignee and valid price/status, activity on actual status change; assign notification; employee without users.read can leave assignee null or assign own ID (do not expose full user list), manager may select authorized list. Test each branch. 
4. Activities: append NOTE, list existing status changes, no delete/update; check parent tenant and mismatch. 
For each checkpoint record prompt, changed files and test outcomes before next. Do not implement a duplicate business rule in Vue/Flutter.
