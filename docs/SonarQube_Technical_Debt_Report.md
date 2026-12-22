# SonarQube & Technical Debt Report

**Project:** Appointment and Class Scheduling System
**Role Owner:** Furkan Çelebi (Implementation & Integration Engineer)
**Report Date:** 2026-12-16 (updated 2026-12-20, see section 7)
**Analysed Versions:** baseline = `develop` at commit `afdea30` (SonarQube Cloud analysis 2026-12-16 18:10 UTC); after = [PR #182](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/182) (`fix/issue-181-sonarcloud-findings` at `64938d0`, merged with `develop` at `afdea30`)
**Dashboard:** [SonarQube Cloud Overview](https://sonarcloud.io/project/overview?id=SENG321-SchedulingSystem_Appointment-and-Class-Scheduling-System)
**Related Documents:** [`NFR_Quality_Measures.md`](NFR_Quality_Measures.md), [`QA_Strategy.md`](QA_Strategy.md), [`Test_Report.md`](Test_Report.md), [`RACI_Matrix.md`](RACI_Matrix.md)

This report documents the static analysis setup, the findings of the first full SonarQube Cloud analysis, how each finding was fixed, and the technical debt that remains. All numbers come from the SonarQube Cloud Web API (`api/measures/component`, `api/issues/search`, `api/qualitygates/project_status`) for the analyses named above.

Sections 1 to 6 are the 2026-12-16 snapshot. The changes made after it, the frontend coverage report (PR #202) and the last three findings (PR #214), are described in section 7 with the current `develop` metrics.

---

## 1. Summary

| Area | Result |
|---|---|
| Open findings on `develop` (baseline) | 8 (2 Bugs, 1 Vulnerability, 5 Code Smells) |
| Open findings after PR #182 | **0** |
| Technical debt | 1h 40min → **0min** |
| Reliability / Security / Maintainability rating | C / B / A → **A / A / A** |
| Security Hotspots | 0 (100% reviewed) |
| Coverage on new code (PR #182) | **100.0%** (14 of 14 lines, 18 of 18 conditions) |
| Overall backend coverage | 91.4% → 91.5% |
| Duplication | 0.0% |
| Quality Gate | Passed on `develop` and on PR #182 |

---

## 2. Analysis Setup

| Item | Value |
|---|---|
| Service | SonarQube Cloud, organization `seng321-schedulingsystem` |
| CI integration | SonarQube Cloud Scan workflow added in #178 (issue #177). Runs on every push and pull request to `develop` and `main`. |
| Analysed sources (`sonar.sources`) | `backend/src`, `frontend/src` |
| Excluded from analysis (`sonar.exclusions`) | `node_modules`, `dist`, `coverage`, `*.test.js`, `*.spec.js` |
| Coverage source | `backend/coverage/lcov.info` (Jest) |
| Excluded from coverage (`sonar.coverage.exclusions`) | `backend/src/server.js` (process entry point), `frontend/src/**` (no LCOV report yet, see section 6) |
| Long-lived branches | `main`, `develop` (pattern `(branch\|release)-.*\|develop`, set in #184 / issue #183) |
| Code size (`develop`) | 3,642 lines of code in 39 files (JavaScript 3,634, CSS 8) |

`frontend/src/**` is excluded **only from coverage**. Bug, vulnerability, code smell and security hotspot rules still run on the frontend.

### 2.1 Quality Gate conditions (on new code)

| Metric | Condition |
|---|---|
| Reliability rating | A |
| Security rating | A |
| Maintainability rating | A |
| Security hotspots reviewed | 100% |
| Coverage | ≥ 80% |
| Duplicated lines | ≤ 3% |

---

## 3. Baseline Findings (`develop`, `afdea30`)

These are the 8 open findings tracked in issue #181. "Effort" is SonarQube's remediation estimate; together they make up the 1h 40min of technical debt.

| # | Type | Severity | Rule | Location | Effort |
|---|---|---|---|---|---|
| 1 | Bug | Major | `javascript:S9383` floating promise | `frontend/src/pages/InstructorPage.jsx:386` | 5min |
| 2 | Bug | Major | `javascript:S9383` floating promise | `frontend/src/pages/admin/AssignStudentPage.jsx:45` | 5min |
| 3 | Vulnerability | Minor | `jssecurity:S8348` CORS origin taken from request | `backend/src/middleware/cors.js:26` | 20min |
| 4 | Code Smell | Major | `javascript:S8786` super-linear regex | `backend/src/config/env.js:14` | 20min |
| 5 | Code Smell | Major | `javascript:S8786` super-linear regex | `backend/src/validation/validators.js:9` | 20min |
| 6 | Code Smell | Major | `javascript:S8786` super-linear regex | `frontend/src/api/client.js:5` | 20min |
| 7 | Code Smell | Major | `javascript:S8786` super-linear regex | `frontend/src/pages/LoginPage.jsx:25` | 20min |
| 8 | Code Smell | Major | `javascript:S8786` super-linear regex | `frontend/src/pages/admin/CreateUserPage.jsx:25` | 20min |

---

## 4. Remediation (PR #182)

All fixes keep the business logic and the `openapi.yaml` v0.4.0 contract unchanged.

| Findings | Problem | Fix |
|---|---|---|
| 1, 2 | `refreshSlots()` and `loadUsers()` were called without handling the returned promise. | Marked as intentional fire-and-forget with `void`. Both functions already catch their own errors, so runtime behaviour is unchanged. |
| 3 | `Access-Control-Allow-Origin` echoed the request's `Origin` header after the allowlist check. Static analysis cannot prove the check, so it flags the value as user-controlled. | The header value is now read from the configured allowlist (`Map` lookup), not from the request. The allowed and rejected origins are the same as before. |
| 4, 6 | `/\/+$/` (strip trailing slashes) can backtrack on long input. | Replaced by a linear `stripTrailingSlashes` helper in `config/env.js` and `api/client.js`. |
| 5 | The email regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` can backtrack on crafted input (ReDoS risk). | Replaced by a linear `isEmail` function. A 200,000-input random fuzz comparison against the old regex gave 0 mismatches. |
| 7, 8 | The same email regex was copied into two frontend pages. | Both pages now use one shared helper, `frontend/src/utils/email.js` (`isValidEmail`), which follows the backend rule. Input with two `@` is now rejected on the client too; the backend already returned `400` for it. |

### 4.1 Tests added

- Email edge cases: two `@`, inner space, empty local part, domain without an inner dot.
- `CORS_ORIGINS` parsing: trimming, trailing slashes, empty entries.
- Backend result: 15 suites, 195 tests passed (+5). `env.js` and `cors.js` at 100% coverage.
- The frontend Vitest suite from PR #188 (86 tests, covering `LoginPage`, `CreateUserPage`, `AssignStudentPage` and `client.js`) also passes when combined with PR #182 and `develop`.

---

## 5. Before / After Metrics

| Metric | Before (`develop`) | After (PR #182) |
|---|---|---|
| Bugs | 2 | **0** |
| Vulnerabilities | 1 | **0** |
| Code Smells | 5 | **0** |
| Security Hotspots | 0 | 0 |
| Technical debt | 1h 40min (100 min) | **0min** |
| Technical debt ratio | 0.1% | **0.0%** |
| Reliability rating | C | **A** |
| Security rating | B | **A** |
| Maintainability rating | A | A |
| Security review rating | A | A |
| Coverage (overall) | 91.4% | 91.5% |
| Line / condition coverage | 93.3% / 88.0% | 93.4% / 88.2% |
| Duplicated lines | 0.0% | 0.0% |

### 5.1 Coverage on new code

PR #182 first failed the Quality Gate with **71.1%** coverage on new code. The backend changes were fully covered (14 lines, 18 conditions), but the 13 changed frontend lines had no coverage report, because the frontend had no test runner yet. After `frontend/src/**` was excluded from coverage in #184, coverage on new code is **100.0%** and the gate passes.

### 5.2 Backend coverage by folder (`develop`)

| Folder | Coverage | Uncovered lines |
|---|---|---|
| `backend/src/validation` | 95.3% | 2 |
| `backend/src/repositories` | 96.1% | 1 |
| `backend/src/services` | 94.6% | 5 |
| `backend/src/routes` | 93.9% | 4 |
| `backend/src/middleware` | 91.8% | 3 |
| `backend/src/errors` | 84.8% | 1 |
| `backend/src/config` | 62.9% | 18 |
| **`backend/src` total** | **91.4%** | **36** |

---

## 6. Remaining Technical Debt and Follow-ups

SonarQube reports no open issues after PR #182. The items below are not SonarQube findings, but they are known limits of the current analysis or areas to watch.

| # | Item | Why it matters | Follow-up |
|---|---|---|---|
| 1 | Frontend coverage is not reported to SonarQube. | `frontend/src/**` is excluded from coverage, so frontend changes are not checked by the 80% coverage condition. | **Resolved** by PR #202 (issue #201), see section 7.1. |
| 2 | High cognitive complexity in the two main screens. | `StudentPage.jsx` (135, 974 lines) and `InstructorPage.jsx` (103, 878 lines) hold data loading, calendar logic and rendering in one component. No rule is broken, but they are the hardest files to change safely. | Possible future refactor: move calendar and list logic into hooks or smaller components. Not planned for Sprint 4 to avoid risk before the final demo. |
| 3 | `backend/src/config` coverage is 62.9%. | Most uncovered lines are Firebase Admin / Firestore initialisation, which only runs against a real project or the emulator. | Partly covered by the Firestore Emulator integration tests in PR #190. |
| 4 | `main` still shows the older analysis (2026-12-14). | It was analysed before #178's scope settings, so it also counts 19 findings outside `sonar.sources` (Dockerfiles, workflows, `scripts/seed.js`, `docs/test-evidence`). | Resolved automatically by the final `develop` → `main` release merge. |

---

## 7. Updates After the First Report

### 7.1 Frontend coverage (PR #202)

PR #202 (issue #201) closed follow-up 1 of section 6. The frontend Vitest suite from PR #188 now sends its LCOV report to SonarQube Cloud.

| Setting | 2026-12-16 | Now |
|---|---|---|
| Coverage source (`sonar.javascript.lcov.reportPaths`) | `backend/coverage/lcov.info` | `backend/coverage/lcov.info`, `frontend/coverage/lcov.info` |
| Excluded from coverage (`sonar.coverage.exclusions`) | `backend/src/server.js`, `frontend/src/**` | `backend/src/server.js`, `frontend/src/main.jsx` (entry points only) |
| Excluded from analysis (`sonar.exclusions`) | `node_modules`, `dist`, `coverage`, `*.test.js`, `*.spec.js` | Same, plus `*.test.jsx`, `*.spec.jsx` and `frontend/src/test/**` |
| CI | Backend tests only | The SonarQube Cloud Scan workflow also runs `npm run test:coverage` in `frontend/` before the scan |

Frontend changes are now checked by the `≥ 80%` coverage on new code condition of the Quality Gate.

### 7.2 Last three findings (PR #214)

After this report, SonarQube Cloud showed 3 more open findings on `develop` (issue #213). They used the same rule as findings 1 and 2 in section 3 and were fixed in the same way in PR #214.

| # | Type | Severity | Rule | Location | Effort | Fix |
|---|---|---|---|---|---|---|
| 9 | Bug | Major | `javascript:S9383` floating promise | `frontend/src/components/AdminLayout.jsx:12` (logout) | 5min | `navigate()` marked with `void` |
| 10 | Bug | Major | `javascript:S9383` floating promise | `frontend/src/components/PageLayout.jsx:11` (logout) | 5min | `navigate()` marked with `void` |
| 11 | Bug | Major | `javascript:S9383` floating promise | `frontend/src/pages/LoginPage.jsx:42` (redirect after login) | 5min | `navigate()` marked with `void` |

The behaviour of the pages did not change. PR #214 reports 111/111 Vitest tests and 38/38 Playwright E2E tests passing.

### 7.3 Current metrics (`develop`, 2026-12-20)

SonarQube Cloud analysis of `develop` at commit `d84a766` (2026-12-20 19:22 UTC):

| Metric | Value |
|---|---|
| Open findings (Bugs / Vulnerabilities / Code Smells) | **0** (0 / 0 / 0) |
| Technical debt | **0min** |
| Reliability / Security / Maintainability rating | **A / A / A** |
| Security Hotspots | 0 |
| Coverage (overall) | **89.8%** |
| Line / condition coverage | 92.9% / 84.9% |
| `backend/src` coverage | 91.5% (36 of 543 lines uncovered) |
| `frontend/src` coverage | 88.9% (72 of 984 lines uncovered) |
| Duplicated lines | 0.0% |
| Code size | 4,036 lines of code |
| Quality Gate | Passed |

The overall coverage is lower than the 91.5% in section 5 because the frontend is now part of the calculation, not because backend coverage dropped.

---

## 8. Revision Notes

| Date | Change |
|---|---|
| 2026-12-16 | First version (issue #197). |
| 2026-12-20 | Added section 7: frontend coverage (PR #202), the three findings fixed in PR #214, and the current `develop` metrics. Marked follow-up 1 in section 6 as resolved. |
