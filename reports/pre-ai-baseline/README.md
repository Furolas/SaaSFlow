# SaaSFlow v1.0 pre-AI verification

Measured on Windows 11 on 2026-12-27 from the working tree based on 1ab98c6. [Input SHA-256 manifest](inputs.sha256) and [test sources and fixtures](test-sources.tar.gz) identify the measured inputs.

Client production build (`npm.cmd run build`, client/) passed with 47 modules. Node 26.5.0, npm 12.0.2 and Vite 7.3.8. Backend command in server/: `.\mvnw.cmd -B -ntp clean verify -Pe2e`. JDK 25.0.2, Maven 3.9.16, JaCoCo 0.8.14. Isolated H2 and headless Chrome.

99 passed (74 Surefire, 15 integration, 10 Selenium), zero failures, errors or skips. All original 95 class/test-name executions were present. Maven elapsed time was 92 seconds versus 81 seconds in the initial run (+11 seconds, +4 tests).

[HTML report](jacoco/index.html) ? [XML](jacoco/jacoco.xml) ? [CSV](jacoco/jacoco.csv) ? [Surefire](surefire-reports/) ? [Failsafe](failsafe-reports/)

| Counter | Initial covered/total | Current covered/total | Missed | Current % | Change (pp) |
|---|---:|---:|---:|---:|---:|
| INSTRUCTION | 4593/4731 | 4561/4697 | 136 | 97.10 | +0.02 |
| BRANCH | 138/180 | 134/172 | 38 | 77.91 | +1.24 |
| LINE | 837/867 | 838/867 | 29 | 96.66 | +0.12 |
| COMPLEXITY | 432/491 | 431/486 | 55 | 88.68 | +0.70 |
| METHOD | 378/398 | 377/397 | 20 | 94.96 | -0.01 |
| CLASS | 78/78 | 79/79 | 0 | 100.00 | +0.00 |

## Classes with missed branch outcomes

| Class | Lines covered/total | Branches covered/total | Missed branches | Branch % |
|---|---:|---:|---:|---:|
| com.saasflow.service.IdentityService | 133/134 | 27/40 | 13 | 67.50 |
| com.saasflow.security.SessionAuthentication | 11/11 | 5/10 | 5 | 50.00 |
| com.saasflow.security.RolePolicy | 13/14 | 24/28 | 4 | 85.71 |
| com.saasflow.service.LeadService | 94/94 | 21/24 | 3 | 87.50 |
| com.saasflow.service.ObservabilityService | 30/30 | 7/10 | 3 | 70.00 |
| com.saasflow.service.Pagination | 5/5 | 5/8 | 3 | 62.50 |
| com.saasflow.config.SecurityConfig | 35/36 | 4/6 | 2 | 66.67 |
| com.saasflow.service.TenantOperations | 20/20 | 8/10 | 2 | 80.00 |
| com.saasflow.dto.CrmDtos$CustomerInput | 5/5 | 3/4 | 1 | 75.00 |
| com.saasflow.service.CustomerService | 60/60 | 7/8 | 1 | 87.50 |
| com.saasflow.service.SubscriptionService | 41/41 | 15/16 | 1 | 93.75 |

## Repository and CI checks

Client routing, pages, layouts, components, session store and module services live under client/src. HTTP fetch is centralized in api/http.js. Server controllers delegate to services and have no repository imports. Domain, DTO, repository, service, security and configuration packages are present. Legacy web/ and SaaSFlow-PDD/ trees are absent from the working tree. No byte-identical files were found across client/src, server/src and docs.

The root .env is ignored. The current database password and JWT secret had no exact matches in the Git index, non-ignored working files or the archived test and coverage reports.

The Jenkinsfile builds client/, executes Surefire, default Failsafe integration tests and the *E2E selection with the e2e profile, and publishes all three report groups. Verified by inspecting Jenkinsfile and pom.xml and running the combined suite locally. Its test-count guard is still 95. The current workspace includes uncommitted files and this run did not exercise a Jenkins SCM checkout. The Excel/POI fixture remains outstanding in the test strategy.
