# Initial backend coverage

Measured 2026-12-26 using JDK 25.0.2, JaCoCo 0.8.14 and `mvnw.cmd clean verify -Pe2e`. BUILD SUCCESS in 81 seconds. All 95 tests passed (74 Surefire, 15 integration, 6 browser), with zero failures, errors or skips.

| Counter | Covered | Total | Coverage |
|---|---:|---:|---:|
| INSTRUCTION | 4593 | 4731 | 97.08% |
| LINE | 837 | 867 | 96.54% |
| BRANCH | 138 | 180 | 76.67% |
| METHOD | 378 | 398 | 94.97% |
| CLASS | 78 | 78 | 100.00% |

42 branch outcomes were missed. With 180 total outcomes, reaching 90% requires 162 covered, an increase of 24. IdentityService accounts for 17 missed outcomes (31/48 covered).

[HTML](jacoco/index.html) ? [XML](jacoco/jacoco.xml) ? [CSV](jacoco/jacoco.csv) ? [Surefire](surefire-reports/) ? [Failsafe](failsafe-reports/)
