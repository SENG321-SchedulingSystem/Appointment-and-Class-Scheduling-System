# Sprint 3 Test Report

**Project:** Appointment and Class Scheduling System
**Role Owner:** Merve Öksüz (QA & Test Automation Engineer)
**Report Date:** 2026-12-05
**Tested Version:** `develop` branch at commit `e69a5bc`
**API Contract Reference:** `openapi.yaml` (v0.3.0)
**Related Documents:** [`QA_Strategy.md`](QA_Strategy.md), [`NFR_Quality_Measures.md`](NFR_Quality_Measures.md), [`Architecture.md`](Architecture.md)

This report documents the automated test results, code coverage, CI results and the verification status of the non-functional requirements for Sprint 3. Items that were not measured in Sprint 3 are marked as **Not measured**; no result is reported for them.

---

## 1. Summary

| Area | Result |
|---|---|
| Backend Jest test suites | 13 passed, 13 total |
| Backend Jest tests | 157 passed, 157 total (0 failed) |
| Backend coverage (statements / branches / functions / lines) | 93.83% / 88.44% / 92.52% / 94.18% |
| Coverage threshold (all four metrics) | 50%, enforced by Jest and by CI |
| Frontend lint and build | Passed in CI |
| CI run on `develop` (`e69a5bc`) | Success, both jobs green |
| Scenario traceability (`QA_Strategy.md`) | 46 of 47 scenarios have a test; 1 open deviation of the implementation from the contract (see section 3.1) |
| Concurrency (409) verification | Verified with 2-way and 5-way Jest tests; larger runs only partly done (see section 6) |
| NFR verification | Partly done; see section 9 for the status of each item |

---

## 2. Test Environment

| Item | Value |
|---|---|
| Local run | Windows, Node.js v22.23.5, npm 10.9.9 |
| CI run | GitHub Actions, `ubuntu-latest`, Node.js 22 |
| Test framework | Jest (`^30.5.2`) with Supertest (`^7.3.2`) |
| Data layer in tests | In-memory repository stand-ins in `backend/tests/helpers/`, so the suite runs without Firebase or the emulator |
| Install command | `npm ci` in `backend/` |
| Test command | `npm test` in `backend/` (runs `jest` with coverage) |

---

## 3. Backend Unit and Integration Tests (Jest)

The backend suite has 13 test files. All 157 tests passed in the local run (about 6.8 seconds) and in CI.

| Test file | Area covered |
|---|---|
| `app.test.js` | Application skeleton: health check, unknown route (`404`) and malformed JSON (`400`) as `problem+json`, authentication and role guards |
| `env.test.js` | Environment configuration |
| `cors.test.js` | CORS middleware |
| `users.test.js` | `POST /auth/login`, `POST /users`, `GET /users` (US-01, US-02) |
| `assignments.test.js` | `POST /assignments` (US-02) |
| `availability.test.js` | Instructor availability: `POST`, `GET` and `DELETE /availability` (US-03) |
| `studentAvailability.test.js` | Student view of the assigned instructor's availability (US-04) |
| `appointments.test.js` | `POST /appointments`, including concurrent booking (US-05) |
| `userRepository.test.js`, `assignmentRepository.test.js`, `availabilityRepository.test.js`, `appointmentRepository.test.js` | Repository layer |
| `seed.test.js` | Seed script |

Examples of scenarios confirmed in the test files:

- `401` responses are tested in the user, assignment, availability, student availability, appointment and app test files, and `403` responses in the same files plus the appointment repository test.
- Error responses are checked for the `application/problem+json` content type and for the `status` and `code` fields (`appointments.test.js`, `users.test.js`, `availability.test.js`).
- A slot in the past returns `400 PAST_START_TIME`.
- A slot whose `endTime` is not after `startTime` returns `400 INVALID_TIME_RANGE`.
- A slot overlapping an existing slot of the same instructor is rejected.
- A `studentId` sent in the booking request body is ignored and the identity from the token is stored.
- A booking on an occupied slot returns `409 SLOT_UNAVAILABLE`.

### 3.1 Traceability check against `QA_Strategy.md`

Each of the 47 scenarios in the traceability table of [`QA_Strategy.md`](QA_Strategy.md) (section 4) was compared with the test files.

| Story | Scenarios | Covered by a test |
|---|---|---|
| US-01 | 8 | 8 |
| US-02 | 10 | 10 |
| US-03 | 13 | 13 |
| US-04 | 8 | 7 |
| US-05 | 8 | 8 |
| **Total** | **47** | **46** |

The scenario without a passing test is US-04, "Nonexistent instructor" on `GET /availability`. The contract (`openapi.yaml` v0.3.0) documents `404 RESOURCE_NOT_FOUND` ("The requested user or ID does not exist in the system.") for this endpoint, and `QA_Strategy.md` expects `404` for this scenario. The contract also documents `403 INSTRUCTOR_NOT_ASSIGNED` for the same endpoint and does not state which code applies when the instructor does not exist. The implementation returns `403 INSTRUCTOR_NOT_ASSIGNED` instead: the service rejects every instructor id that differs from the assigned instructor in the same way. The existing test "403 INSTRUCTOR_NOT_ASSIGNED when asking for another instructor" in `studentAvailability.test.js` documents this behavior, but no test checks the expected `404`. This deviation is recorded as an open finding in section 7 and reported as [issue #133](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/133).

---

## 4. Code Coverage

Jest is configured in `backend/package.json` (`collectCoverage: true`). Coverage is collected from `src/**/*.js`, so untested source files also count. `src/server.js` is excluded because it only starts the HTTP server (entry point). The global threshold is 50% for statements, branches, functions and lines; `npm test` fails if any value drops below it.

### 4.1 Overall result

| Metric | Result | Threshold |
|---|---|---|
| Statements | 93.83% | 50% |
| Branches | 88.44% | 50% |
| Functions | 92.52% | 50% |
| Lines | 94.18% | 50% |

### 4.2 Result by module

| Module | Statements | Branches | Functions | Lines |
|---|---|---|---|---|
| `src/app.js` | 100% | 60% | 100% | 100% |
| `src/config` (directory total) | 48.57% | 73.33% | 40% | 50% |
| `src/config/collections.js` | 100% | 100% | 100% | 100% |
| `src/config/env.js` | 100% | 100% | 100% | 100% |
| `src/config/firebase.js` | 21.73% | 11.11% | 14.28% | 22.72% |
| `src/errors/ApiError.js` | 94.44% | 66.66% | 87.5% | 94.11% |
| `src/middleware` (directory total) | 92.15% | 88.23% | 100% | 93.87% |
| `src/middleware/auth.js` | 95.65% | 93.33% | 100% | 100% |
| `src/middleware/cors.js` | 100% | 100% | 100% | 100% |
| `src/middleware/errorHandler.js` | 72.72% | 50% | 100% | 72.72% |
| `src/repositories` (directory total) | 100% | 88.23% | 100% | 100% |
| `src/routes` (directory total) | 92.72% | 100% | 91.66% | 92.59% |
| `src/routes/api.routes.js` | 100% | 100% | 100% | 100% |
| `src/routes/health.routes.js` | 66.66% | 100% | 50% | 66.66% |
| `src/services` (directory total) | 99.09% | 92.45% | 100% | 98.98% |
| `src/validation/validators.js` | 96.7% | 95.23% | 100% | 100% |

### 4.3 Observations

- `src/config/firebase.js` has the lowest coverage (21.73% statements). It creates the connection to Firestore, and the suite uses in-memory repositories instead of a real connection. This file lowers the `src/config` directory total below 50%, but the global threshold is still met.
- `src/routes/health.routes.js` and `src/middleware/errorHandler.js` have partly uncovered lines. Small additional tests could raise them; they are not needed to meet the threshold.

---

## 5. Frontend

The frontend has no unit tests in Sprint 3. It is checked in CI with ESLint (`npm run lint`) and a production build (`npm run build`); both steps passed in the CI run in section 8. Frontend code is not part of the 50% coverage threshold, which applies to the backend.

---

## 6. Concurrency Verification (NFR-C1, NFR-C2)

| Check | Method | Result |
|---|---|---|
| Two students book the same slot at the same time | Jest test in `appointments.test.js` | Exactly one `201` and one `409 SLOT_UNAVAILABLE` |
| Five students compete for one slot | Jest stress test in `appointments.test.js` | One success and four conflicts (`409`) |
| Atomic booking | Code inspection: `appointmentRepository.js` uses a Firestore `runTransaction` that reads the slot and the assignment, writes the appointment and updates the slot status in the same transaction | Implemented as specified in ADR-03 |
| 10 concurrent bookings of the same slot on the Firestore Emulator | Manual check by Furkan Çelebi during the review of PR #102 (3 rounds) | One `201` and nine `409` in each round (taken from his Sprint 3 profile in `CONTRIBUTIONS.md`; not repeated by QA for this report) |
| 10 concurrent requests repeated 100 times (target of NFR-C1 / QM-03) | Not run | **Not measured** |

The Jest tests use in-memory repositories, so they verify the service logic and the HTTP responses. Atomicity on the real database relies on the Firestore transaction and on the manual emulator check.

---

## 7. Defects Found

| Issue | Finding | Resolution |
|---|---|---|
| [#112](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/112) | Hardcoded dates in tests caused CI failures (`PAST_START_TIME`) once those dates were in the past | Fixed in [PR #113](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/113) by using dynamic relative dates |

### Open finding

| Finding | Detail | Status |
|---|---|---|
| [#133](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/133): `GET /availability` for a nonexistent instructor | `QA_Strategy.md` expects `404 RESOURCE_NOT_FOUND` and `openapi.yaml` (v0.3.0) documents `404` for this endpoint, but the implementation returns `403 INSTRUCTOR_NOT_ASSIGNED` for students | Open (low severity). The team has to decide whether to change the implementation to `404`, or to clarify the contract and change the QA scenario to `403` |

The test run documented in this report produced no failing tests.

---

## 8. CI/CD Results

The workflow `.github/workflows/ci.yml` ("Sprint 3 CI - Backend Tests & Frontend Build") runs on every push and pull request to `develop` and `main`.

| Job | Steps | Result |
|---|---|---|
| Backend Tests & Coverage (Node.js 22) | `npm ci`, `npm test -- --ci` (Jest with the 50% coverage threshold) | Success (20 s) |
| Frontend Lint & Build (Node.js 22) | `npm ci`, `npm run lint`, `npm run build` | Success (17 s) |

- **CI run on `develop` (commit `e69a5bc`):** <https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/actions/runs/47382093260>
- Both jobs show a GitHub warning that Node.js 20 is deprecated for some GitHub-provided actions. This is not a test failure.
- Further workflows in the repository: OpenAPI Lint Check, Documentation & YAML CI Validation and Docker Compose Smoke Test.

---

## 9. NFR Verification Status

| ID | Target | Status | Evidence |
|---|---|---|---|
| NFR-P1 / QM-01 | p95 response time under 200 ms | Not measured | No timing test exists yet |
| NFR-P2 / QM-02 | Booking flow under 15 seconds | Not measured | No usability check was run |
| NFR-C1 / QM-03 | No double booking (10 requests x 100 runs) | Partly verified | 2-way and 5-way Jest tests and a 10-request manual check; the 100-run target was not run |
| NFR-C2 | Atomic booking | Verified | Firestore transaction in code; concurrency tests (section 6) |
| NFR-S1 | Token required | Verified | `401` tests (section 3) |
| NFR-S2 | Role-based access | Verified | `403` tests (section 3) |
| NFR-S3 | No ID spoofing | Verified | `appointments.test.js`: forged `studentId` in the body is ignored |
| NFR-S4 | Password protection | Verified | `users.test.js`: a bcrypt hash is stored, and the user list has no password hashes |
| NFR-R1 | `problem+json` error format | Verified | Content type and fields are checked in the app, user, availability and appointment tests |
| NFR-R3 | Valid time slots | Verified | `400 PAST_START_TIME` and `400 INVALID_TIME_RANGE` tests |
| NFR-U1 / QM-07 | Accessibility (Lighthouse 90 or higher) | Partly verified | Lighthouse (Chrome DevTools) on the live system `https://seng321-scheduling.vercel.app`, measured on 2026-12-05: accessibility score of 100 on the login page (`/login`); in Snapshot mode, logged in as the admin, 20 of 20 audits passed on `/admin/users` and 17 of 17 on `/admin/pairings`. The student and instructor screens were not measured: the live system has no student user yet, and creating test users would change live data. The 10 manual items that Lighthouse lists for `/admin/users` were handled as follows. Checked by hand with the Tab key (screen recording): keyboard focus, logical tab order, visual order and no focus trap. The focus moves through Users, Pairings, Logout, Full name, Email, Password, Role and the Create user button, then back to the browser, and every element shows a visible focus outline. Checked by reading the source code (`AdminLayout.jsx`, `FormControls.jsx`, `CreateUserPage.jsx`, `Icons.jsx`): HTML5 landmarks (`aside`, `nav`, `header`, `main`), a `label` for every field, `aria-invalid` on invalid fields, decorative icons hidden with `aria-hidden`, error and success messages with `role="alert"` and `role="status"`, and no custom controls (only native `input`, `select` and `button`). Screen reader (Windows Narrator, Chrome): moving through the form with the Tab key, Narrator announced the field names (Full name, Email, Password); the remaining elements were not recorded. Not exercised: the focus handling after a form submission, because submitting would create live data |
| NFR-U2 | Responsive design at 360, 768 and 1280 px | Partly verified | Chrome DevTools device mode on the live site: on the login page (`/login`) at 360, 768 and 1280 px, and on the admin screen `/admin/pairings` at 768 and 1280 px, `document.documentElement.scrollWidth` equals `innerWidth`, so there is no horizontal overflow. At 360 px the admin layout (fixed 256 px side menu) needs about 520 px, so the browser shrinks the page; the NFR requires 360 px only for the student and instructor screens. The student and instructor screens were not checked |
| NFR-M2 / QM-05 | Coverage of at least 50% | Verified | 93.83% statements, enforced in CI |
| NFR-R2 | No `500` for expected failures | Verified | Test audit: every endpoint (`/auth/login`, `GET` and `POST /users`, `/assignments`, `GET`, `POST` and `DELETE /availability`, `/appointments`) has tests for its expected `4xx` responses (400, 401, 403, 404, 409), and no test expects a `500`. The only `500` in the code is the fallback `INTERNAL_ERROR` for unexpected errors (`errorHandler.js`) |
| NFR-M1 / QM-04 | `openapi.yaml` passes Redocly lint with 0 errors | Verified | Workflow "OpenAPI Lint Check" succeeded in runs #106 (PR #128, merged into `develop`) and #107 (PR #130) on 2026-12-05 |
| NFR-M3 | Full system starts with one `docker compose up` | Verified | Workflow "Docker Compose Smoke Test" starts the full stack on a clean runner (`docker compose up --build -d --wait`), checks `/health`, `/health/ready` and the frontend, and verifies the demo seed. It succeeded in run #5 (PR #130, 2026-12-05) and run #4 (PR #115, 2026-12-01) |

NFR-U3 (conflict message in the user interface) is not assessed in this report.

### 9.1 Process Quality Measures

| ID | Measure | Target | Result (2026-12-05) |
|---|---|---|---|
| QM-06 | Status codes of `openapi.yaml` with a test scenario | 100% | 100%. All 38 status codes of the 8 operations in `openapi.yaml` v0.3.0 have a scenario in the `QA_Strategy.md` traceability table (checked against the contract). 37 of the 38 also have a passing test; the exception is `404` of `GET /availability` (section 3.1, issue #133) |
| QM-08 | Merged PRs with red CI | 0 | 0. The GitHub search `is:pr is:merged status:failure` returns no pull request |
| QM-09 | Open critical defects | 0 | 0. At the time of measurement, the GitHub search `is:issue is:open label:bug` returned no open issue (1 closed: #112). Afterwards, [#133](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/133) was opened as a low-severity finding of this report; it is not a critical defect |

---

## 10. Known Limitations and Next Steps

- The performance and usability measures (QM-01, QM-02) are not measured. These are open items.
- Accessibility (QM-07) is measured for the login page and the two admin screens, and responsive design (NFR-U2) for the login page and `/admin/pairings`. The student and instructor screens are open items; they need test users on the live system.
- The conflict message on the booking screen (NFR-U3) was not checked in the user interface.
- The concurrency target of 10 requests repeated 100 times is not run.
- `src/config/firebase.js` has low coverage because it connects to the real database.
- The open finding in section 7 ([#133](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/133), `GET /availability` for a nonexistent instructor) needs a team decision on the contract and the implementation.
- The frontend has no unit tests; it is checked only by lint and build.
- Acceptance of US-01 to US-05 on the live system is outside this report.
