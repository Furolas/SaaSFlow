# How to use this PDD package

Extract AGENTS.md and docs/ into C:\Users\Furkan\Desktop\YMG-SaaS (review existing docs before overwriting; preserve personal edits). This archive is specifications/prompts, not executable application code. Open YMG-SaaS in VS Code Codex and submit:

"Read AGENTS.md and docs/01-project-overview.md through docs/09-development-roadmap.md. Apply only docs/prompts/01-project-setup.md. Use the existing files and folders. Run the acceptance tests and record actual results in docs/implementation-log.md. Do not commit or push. Stop after phase 01."

Review git diff/status and actual test output, then request next phase prompt. Phase 06 is for separate mobile repository; copy relevant contract documents there. Use Git branches, reviewed commits and push manually. Do not send secrets to Codex. The design is intentionally lean and includes 15 meaningful tables, 19 mobile screens and 7 web screens; assumptions (quota numbers, roles, JWT logout behavior, UI scope and test targets) are project decisions, not additional instructor mandates.
