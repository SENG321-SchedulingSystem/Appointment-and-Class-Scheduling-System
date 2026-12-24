# Sprint 4 Test Report

**Project:** Appointment and Class Scheduling System
**Role Owner:** Merve Öksüz (QA & Test Automation Engineer)
**Report Date:** 2026-12-19 (backend results updated on 2026-12-24)
**Tested Version:** `develop` branch at commit `6ee4f4c` (merge of [PR #208](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/208)), which includes the US-06 and US-07 screens of [PR #206](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/206). The backend unit tests, the backend coverage and the emulator integration tests were run again on 2026-12-24 on `develop` at `ebbe2d1`, after the concurrency fix of [PR #262](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/262) (sections 3, 3.2 and 4). The frontend, end-to-end and Lighthouse results were not repeated; they are from `6ee4f4c`, before the small frontend changes of [PR #214](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/214). Measurements that were taken in Sprint 3 and not repeated (sections 6.1, 6.2, 9.2 and parts of 9) keep their Sprint 3 date and their Sprint 3 commit (`bd02c3d`, backend and frontend code identical to `e69a5bc`).
**API Contract Reference:** `openapi.yaml` (v0.4.0)
**Related Documents:** [`QA_Strategy.md`](QA_Strategy.md), [`NFR_Quality_Measures.md`](NFR_Quality_Measures.md), [`Architecture.md`](Architecture.md), [`test-evidence/`](test-evidence/README.md)

This report documents the automated test results (backend unit tests, emulator integration tests, frontend unit tests and end-to-end tests), code coverage, CI results and the verification status of the non-functional requirements for Sprint 4 (final submission). It extends the Sprint 3 report: a measurement that was not repeated in Sprint 4 is marked with its original date. Raw evidence (measurement script, its output and screenshots) is in [`docs/test-evidence/`](test-evidence/README.md). Items that were not measured are marked as **Not measured**; no result is reported for them.

---

## 1. Summary

| Area | Result |
|---|---|
| Backend Jest test suites | 15 passed, 15 total |
| Backend Jest tests | 195 passed, 195 total (0 failed) |
| Backend coverage (statements / branches / functions / lines) | 94.79% / 88.38% / 94.59% / 95.02% |
| Coverage threshold of the backend (all four metrics) | 50%, enforced by Jest and by CI |
| Emulator integration tests (Jest, Firestore Emulator) | 4 suites, 40 tests passed (local run, run with `--testTimeout=120000`; no GitHub workflow runs them, section 3.2) |
| Frontend unit tests (Vitest) | 10 test files, 111 tests passed (0 failed) |
| Frontend coverage (statements / branches / functions / lines) | 90.94% / 83.45% / 94% / 92.15% (section 5.1) |
| End-to-end tests (Playwright) | 38 tests in 4 spec files passed locally; the Playwright E2E check passed on PR #208 (section 5.2) |
| CI on PR #208 | 9 of 9 checks passed, including the three required checks and the Playwright E2E check (section 8) |
| Frontend lint and build | Passed in CI |
| Scenario traceability (`QA_Strategy.md`) | 58 of 58 scenarios of US-01 to US-07 verified: 57 by an automated test, 1 by a manual check (section 3.1) |
| Response time (NFR-P1 / QM-01) | Local emulator (Sprint 3): p95 = 63.9 ms over 450 requests. Deployed system (Sprint 4): warm medians of 60 to 132 ms, except login with 551 ms; first request 14.8 s (section 6.3) |
| Concurrency (NFR-C1 / QM-03, NFR-C2) | 100 of 100 rounds with exactly one booking, 0 double bookings (Sprint 3, section 6.2) |
| Accessibility (NFR-U1 / QM-07) | axe: 0 issues on all 5 screens (Sprint 3). Lighthouse accessibility score 100 on the Student and Instructor pages at desktop width and at 360 px after the US-06/US-07 UI (section 9.1) |
| Responsive design (NFR-U2) | No horizontal overflow at 360, 768 and 1280 px on the required screens (Sprint 3) |
| Booking time (NFR-P2 / QM-02) | 3 testers, 5 s, 6 s and 7 s (average 6 s); target below 15 s met (Sprint 3, section 9.2) |
| Defects | 3 found in Sprint 3 (1 Major, 2 Minor), all resolved; the Sprint 4 test runs found no new defect (section 7) |

---

## 2. Test Environment

| Item | Value |
|---|---|
| Local run | Windows, Node.js v22.23.5, npm 10.9.9. all Sprint 4 runs of this report were made on 2026-12-18 |
| Local measurements (sections 5.2, 6 and 9) | Backend with the Firestore Emulator, frontend with `npm run dev`, Chrome; no real user data. Java 21 is installed on the test computer, so the Firestore Emulator was started with `firebase-tools@14.27.0` (the newest `firebase-tools` requires Java 25); the repository was not changed for this |
| Deployed system (section 6.3) | Frontend on Vercel and backend on Render, measured read-only from the tester's own computer |
| CI run | GitHub Actions, `ubuntu-latest`, Node.js 22 |
| Test framework (backend) | Jest (`^30.5.2`) with Supertest (`^7.3.2`) |
| Test framework (frontend unit tests) | Vitest 5.1.2 (coverage provider v8) |
| Test framework (end-to-end) | Playwright (`@playwright/test` `^1.63`), Chromium, viewport 1280 x 800, one worker |
| Data layer in Jest unit tests | In-memory repository stand-ins in `backend/tests/helpers/`, so the suite runs without Firebase or the emulator |
| Install command | `npm ci` in `backend/` |
| Test command | `npm test` in `backend/` (runs `jest` with coverage) |

---

## 3. Backend Unit and Integration Tests (Jest)

The backend unit suite has 15 test files. All 195 tests passed in the local run on `develop` at `ebbe2d1` (2026-12-24, about 15.6 seconds); the backend job of the CI workflow passed on PR #208. Sprint 3 had 13 test files and 157 tests; the two new files cover US-06 and US-07.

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
| `listAppointments.test.js` | `GET /appointments` (US-06): `200` for each role, `400 VALIDATION_ERROR` for an invalid filter, `401` and `403` |
| `listAssignments.test.js` | `GET /assignments` (US-07): `200` for each role, `401` and `403` |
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

Each of the 58 scenarios in the traceability table of [`QA_Strategy.md`](QA_Strategy.md) (section 4) was compared with the test files.

| Story | Scenarios | Covered by an automated test |
|---|---|---|
| US-01 | 8 | 8 |
| US-02 | 10 | 10 |
| US-03 | 13 | 13 |
| US-04 | 8 | 7 |
| US-05 | 8 | 8 |
| US-06 | 7 | 7 |
| US-07 | 4 | 4 |
| **Total** | **58** | **57** |

The US-04 scenario "Nonexistent instructor" on `GET /availability` was the open finding [#133](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/133): `QA_Strategy.md` and the contract documented `404`, while the implementation returns `403 INSTRUCTOR_NOT_ASSIGNED`. The team decided to keep the implementation (Option B: a student must not be able to discover which instructors exist). The contract was updated in [PR #135](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/135) and the scenario in `QA_Strategy.md` now expects `403 INSTRUCTOR_NOT_ASSIGNED` ([PR #136](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/136)).

No Jest test sends an id that does not exist; the existing test "403 INSTRUCTOR_NOT_ASSIGNED when asking for another instructor" covers the same code path, because the service does not look up the instructor and rejects every id that differs from the assigned one. The scenario was therefore also checked manually on the local system with a nonexistent id ([`check_nonexistent_instructor.mjs`](test-evidence/check_nonexistent_instructor.mjs), 2026-12-06; output in [`screenshots/`](test-evidence/README.md)):

| Caller | Request | Result |
|---|---|---|
| Student | `GET /availability?instructorId=<nonexistent id>` | `403 INSTRUCTOR_NOT_ASSIGNED` (as expected) |
| Instructor | `GET /availability?instructorId=<nonexistent id>` | `403 FORBIDDEN` (as expected) |

All 58 scenarios are therefore verified: 57 automatically and 1 manually.

The table of `QA_Strategy.md` was extended to US-06 and US-07 in Sprint 4 (7 scenarios for `GET /appointments` and 4 for `GET /assignments`). Each of them is covered by an API test in `e2e/tests/04-appointments-and-students.spec.js` (section 5.2). The two stories are also covered by `listAppointments.test.js`, `listAssignments.test.js`, the emulator integration tests (section 3.2) and the Vitest tests of the Student and Instructor pages (section 5.1).

### 3.2 Emulator integration tests

The unit tests above use in-memory repositories. The integration tests in `backend/tests/integration/` start the real Express application against the Firestore Emulator, so they also check the database transaction and the Firestore queries. They are run with `npm run test:integration` in `backend/` (the emulator must be running and `FIRESTORE_EMULATOR_HOST` and `FIREBASE_PROJECT_ID` must be set). The setup file refuses to run against anything that is not a local `demo-` project.

| Test file | Area covered |
|---|---|
| `bookingFlow.int.test.js` | Booking flow of the administrator, the instructor and the student |
| `concurrentAvailability.int.test.js` | Parallel requests on availability slots: deleting a slot while a student books it, and creating the same slot several times at once (US-03) |
| `concurrentBooking.int.test.js` | Concurrent booking of one slot |
| `listRbac.int.test.js` | Role-based results of `GET /appointments` and `GET /assignments` (US-06, US-07), including a student who is re-assigned to another instructor |

Result of the local run on 2026-12-24 (`develop` at `ebbe2d1`), run with `--testTimeout=120000`: 4 test suites passed and 40 tests passed, in 67.3 seconds. Jest prints "Force exiting Jest" at the end; this is intended, because the configuration sets `forceExit` so that an open Firestore connection cannot keep the process alive. No GitHub workflow runs these tests, so this result comes from the local run only.

---

## 4. Code Coverage

The values in this section are from the local run of `npm test` in `backend/` on 2026-12-24 (`develop` at `ebbe2d1`). Jest is configured in `backend/package.json` (`collectCoverage: true`). Coverage is collected from `src/**/*.js`, so untested source files also count. `src/server.js` is excluded because it only starts the HTTP server (entry point). The global threshold is 50% for statements, branches, functions and lines; `npm test` fails if any value drops below it.

### 4.1 Overall result

| Metric | Result | Threshold |
|---|---|---|
| Statements | 94.79% | 50% |
| Branches | 88.38% | 50% |
| Functions | 94.59% | 50% |
| Lines | 95.02% | 50% |

### 4.2 Result by module

| Module | Statements | Branches | Functions | Lines |
|---|---|---|---|---|
| `src/app.js` | 100% | 60% | 100% | 100% |
| `src/config` (directory total) | 53.84% | 75% | 45.45% | 54.05% |
| `src/config/collections.js` | 100% | 100% | 100% | 100% |
| `src/config/env.js` | 100% | 100% | 100% | 100% |
| `src/config/firebase.js` | 21.73% | 11.11% | 14.28% | 22.72% |
| `src/errors/ApiError.js` | 94.44% | 66.66% | 87.5% | 94.11% |
| `src/middleware` (directory total) | 92.45% | 87.5% | 100% | 94% |
| `src/middleware/auth.js` | 95.65% | 93.33% | 100% | 100% |
| `src/middleware/cors.js` | 100% | 100% | 100% | 100% |
| `src/middleware/errorHandler.js` | 72.72% | 50% | 100% | 72.72% |
| `src/repositories` (directory total) | 100% | 89.09% | 100% | 100% |
| `src/routes` (directory total) | 93.22% | 100% | 92.85% | 93.1% |
| `src/routes/api.routes.js` | 100% | 100% | 100% | 100% |
| `src/routes/health.routes.js` | 66.66% | 100% | 50% | 66.66% |
| `src/services` (directory total) | 99.35% | 91.35% | 100% | 99.27% |
| `src/validation/validators.js` | 96.96% | 94.11% | 100% | 100% |

### 4.3 Observations

- `src/config/firebase.js` has the lowest coverage (21.73% statements). It creates the connection to Firestore, and the suite uses in-memory repositories instead of a real connection. This file lowers the function coverage of the `src/config` directory below 50% (45.45%), but the global threshold is still met.
- `src/routes/health.routes.js` and `src/middleware/errorHandler.js` have partly uncovered lines. Small additional tests could raise them; they are not needed to meet the threshold.

---

## 5. Frontend

In Sprint 3 the frontend had no unit tests and was checked only by lint and build. In Sprint 4 it has Vitest unit tests (section 5.1) and Playwright end-to-end tests (section 5.2). Lint (`npm run lint`) and the production build (`npm run build`) still run in the CI workflow "CI - Backend Tests & Frontend Build" and passed on PR #208.

### 5.1 Frontend unit tests (Vitest)

The unit tests use Vitest with React Testing Library. They run with `npm run test:coverage` in `frontend/`. Local run of 2026-12-18 on `develop` at `6ee4f4c`: 10 test files and 111 tests passed, in 3.4 seconds.

| Test file | Tests |
|---|---|
| `src/api/client.test.js` | 28 |
| `src/auth/AuthContext.test.jsx` | 3 |
| `src/auth/AuthProvider.test.jsx` | 10 |
| `src/components/ProtectedRoute.test.jsx` | 5 |
| `src/components/FormControls.test.jsx` | 11 |
| `src/pages/LoginPage.test.jsx` | 12 |
| `src/pages/StudentPage.test.jsx` | 14 |
| `src/pages/InstructorPage.test.jsx` | 11 |
| `src/pages/admin/CreateUserPage.test.jsx` | 8 |
| `src/pages/admin/AssignStudentPage.test.jsx` | 9 |
| **Total** | **111** |

Coverage (V8):

| Area | Statements | Branches | Functions | Lines |
|---|---|---|---|---|
| All files | 90.94% | 83.45% | 94% | 92.15% |
| `src/api` | 100% | 100% | 100% | 100% |
| `src/auth` | 100% | 100% | 100% | 100% |
| `src/components` | 61.11% | 85.18% | 65% | 57.57% |
| `src/pages` | 91.68% | 83.3% | 96.31% | 92.5% |
| `src/pages/admin` | 90.9% | 76.84% | 100% | 96.73% |
| `src/utils` | 85.71% | 87.5% | 100% | 100% |

The files without any coverage are `src/App.jsx`, `src/components/AdminLayout.jsx` and `src/components/PageLayout.jsx` (0%); `src/components/Icons.jsx` has 66.66% of its lines covered. At the first measurement of this suite (PR #188, 8 test files and 86 tests) the line coverage was about 29%; the Student and Instructor page tests that came with PR #206 (25 tests) raised it to 92.15%. The tests of PR #206 include a regression test for the assigned-instructor name on the Student page. The frontend has no coverage threshold in Vitest. The frontend tests and their coverage report run in the workflow "SonarQube Cloud Analysis" (`npm run test:coverage`), which sends the report to SonarQube Cloud; the workflow "CI - Backend Tests & Frontend Build" does not run them.

### 5.2 End-to-end tests (Playwright)

The end-to-end tests are in `e2e/tests/`. They drive the real frontend in Chromium (viewport 1280 x 800) against the running backend and the Firestore Emulator. The test files create their own users through the API, with e-mail addresses that are unique for each run; the administrator account of the seed data is the only account that must exist. Details of the folder are in [`e2e/README.md`](../e2e/README.md).

| Spec file | Area | Tests |
|---|---|---|
| `01-login.spec.js` | Login for the three roles, wrong password, empty fields, protected pages, role guard | 7 |
| `02-admin-users-and-pairing.spec.js` | Admin creates users, duplicate e-mail, short password, pairing, "not assigned" message | 6 |
| `03-slots-and-booking.spec.js` | Instructor adds slots (valid and invalid), student books, `409 SLOT_UNAVAILABLE` | 7 |
| `04-appointments-and-students.spec.js` | US-06 and US-07: see below | 18 |
| **Total** | | **38** |

The 18 tests of `04-appointments-and-students.spec.js` (added in PR #208, issue #207, Tasks 6.4 and 7.4):

- **US-06 on the screens (4 tests):** "My Appointments" is empty for a student without a booking; a booked appointment is listed with the instructor name and marked in the calendar; a student does not see the appointment of another student; a booked slot on the instructor calendar shows the name of the student who booked it.
- **US-07 on the screens (3 tests):** "My Students" is empty for an instructor without students; it lists every assigned student with name and e-mail; a student who is moved to another instructor leaves the old list.
- **`GET /appointments` (7 tests):** own appointments of a student with instructor details in chronological order; booked slots of an instructor with the student details; an empty list for a student without a booking; the `from` and `to` filters; `400 VALIDATION_ERROR` for an invalid date; `403 FORBIDDEN` for an administrator; `401` without a token.
- **`GET /assignments` (4 tests):** an instructor gets only own students; an administrator gets the pairings of all instructors; `403 FORBIDDEN` for a student; `401` without a token.

Results:

| Run | Result |
|---|---|
| Local run of the code of PR #208, 2026-12-18 | 38 of 38 passed, 25.1 seconds (the 18 new tests alone: 18 passed, 37.0 seconds) |
| CI, check "Playwright E2E Tests / Playwright E2E Suite (Node.js 22)" on PR #208 | Passed. The workflow builds the Docker Compose stack and runs the whole suite (`e2e.yml`) |

Limits: the tests run at 1280 px width only, so the mobile layout (below 1024 px) is checked by axe and Lighthouse (section 9.1) but not by the end-to-end tests. The Student and Instructor pages render both layouts in the page source; the tests use role and label selectors, which find only the visible layout.

### 5.3 Dependency audit

`npm audit` in `frontend/` was run on 2026-12-19 (00:38, local time) on the branch of this report, whose frontend files are the same as on `develop` at `6ee4f4c`. It reports "found 0 vulnerabilities". This includes the Vitest packages that Sprint 4 added as development dependencies.

In Sprint 3 (2026-12-06) the same command reported 2 advisories in development-only packages: 1 critical in `cross-spawn` (command injection on Windows) and 1 low in `minimatch` (cache-key bypass). They were fixed in [PR #166](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/166) (issue #165, merged on 2026-12-12) with `npm audit fix`, which changed only `frontend/package-lock.json`. The audit was run for `frontend/` only; the backend was not audited in Sprint 4.

---

## 6. Performance and Concurrency Measurements (NFR-P1, NFR-C1, NFR-C2)

These measurements were taken on 2026-12-06 with the script [`qa_measure.mjs`](test-evidence/qa_measure.mjs) against the local backend with the Firestore Emulator, as `NFR_Quality_Measures.md` section 5 describes ("performance targets are measured locally with the Firebase Emulator"). The full output is in [`qa_results.md`](test-evidence/qa_results.md) (run `mxb39i8l`). The numbers describe the application logic and the emulator on one developer machine; latency of the deployed system (network, Render cold start) was not measured in Sprint 3 and is reported in section 6.3.

### 6.1 Response time (NFR-P1 / QM-01, limit: p95 below 200 ms), local emulator, Sprint 3

Each endpoint was called 50 times in sequence; for `POST /appointments` there is also a run of 10 parallel requests repeated 5 times.

| Endpoint | Requests | Expected status | p50 (ms) | p95 (ms) | max (ms) |
|---|---|---|---|---|---|
| `POST /auth/login` | 50 | 50/50 | 63.3 | 72.0 | 72.3 |
| `GET /users` | 50 | 50/50 | 15.9 | 18.4 | 19.0 |
| `POST /users` | 50 | 50/50 | 53.1 | 55.8 | 61.3 |
| `POST /assignments` | 50 | 50/50 | 7.3 | 19.3 | 30.4 |
| `POST /availability` | 50 | 50/50 | 16.1 | 20.7 | 22.3 |
| `GET /availability` | 50 | 50/50 | 17.5 | 35.4 | 36.4 |
| `POST /appointments` (sequential) | 50 | 50/50 | 21.6 | 41.2 | 45.3 |
| `POST /appointments` (10 parallel x 5) | 50 | 50/50 | 20.3 | 31.3 | 33.4 |
| `DELETE /availability/{id}` | 50 | 50/50 | 7.0 | 15.8 | 30.4 |

All 450 requests together: p95 = 63.9 ms, 100% of the requests below 200 ms.

### 6.2 Concurrency and atomicity (NFR-C1 / QM-03, NFR-C2), Sprint 3

| Check | Method | Result |
|---|---|---|
| Two students book the same slot at the same time | Jest test in `appointments.test.js` | Exactly one `201` and one `409 SLOT_UNAVAILABLE` |
| Five students compete for one slot | Jest stress test in `appointments.test.js` | One success and four conflicts (`409`) |
| 10 concurrent bookings of the same slot, repeated 100 times (target of NFR-C1 / QM-03) | `qa_measure.mjs` on the Firestore Emulator, 10 test students | 100 of 100 rounds with exactly one `201` and nine `409 SLOT_UNAVAILABLE`; 0 double bookings |
| Atomic booking (NFR-C2) | Data check in the emulator after the run (250 appointments, 250 slots) | 0 appointments whose slot is not `BOOKED`; 0 `BOOKED` slots without an appointment; 0 slots with more than one appointment |
| Atomic booking in the code | Code inspection: `appointmentRepository.js` uses a Firestore `runTransaction` that reads the slot and the assignment, writes the appointment and updates the slot status in the same transaction | Implemented as specified in ADR-03 |
| 10 concurrent bookings on the emulator (3 rounds) | Manual check by Furkan Çelebi during the review of PR #102 | One `201` and nine `409` in each round (taken from his Sprint 3 profile in `CONTRIBUTIONS.md`; not repeated for this report) |

The emulator integration test `concurrentBooking.int.test.js` (section 3.2) passed in the Sprint 4 run as well. The emulator held 50 more slot and appointment pairs than the script creates (250 instead of 200); they come from earlier, aborted runs and are consistent as well. The Jest tests use in-memory repositories, so they verify the service logic and the HTTP responses; the 100-round run is the check against the database transaction.

### 6.3 Deployed system (Sprint 4)

The script [`live_measure.mjs`](test-evidence/live_measure.mjs) measured the deployed system on 2026-12-16 (17:52 UTC) from the tester's own computer and internet connection; the output is in [`live_results.md`](test-evidence/live_results.md). It sends 30 sequential requests per endpoint with a pause of 150 ms and only reads data (GET requests and one login, nothing was created or changed). Frontend: `https://seng321-scheduling.vercel.app`. Backend: `https://appointment-and-class-scheduling-system.onrender.com`.

The first request of the run, `GET /health` on the backend, took 14,828 ms with HTTP 200. The backend is on the free Render tier, so this is most likely the start-up time of an idle service; the script cannot tell this for certain.

| Request | Got expected status | Median (ms) | p95 (ms) | Max (ms) |
|---|---|---|---|---|
| Frontend `GET /` (Vercel, static page) | 30/30 | 62 | 237 | 774 |
| Frontend `GET /login` (Vercel, SPA route) | 30/30 | 60 | 77 | 238 |
| API `GET /health` | 30/30 | 90 | 157 | 623 |
| API `GET /health/ready` (includes a Firestore read) | 30/30 | 105 | 212 | 274 |
| API `POST /auth/login` | 30/30 | 551 | 740 | 811 |
| API `GET /users` (admin) | 30/30 | 111 | 142 | 211 |
| API `GET /assignments` (admin) | 30/30 | 132 | 251 | 313 |

NFR-P1 (95% of the API requests below 200 ms) was defined and measured for the local setup, so these numbers are not directly comparable: on the deployed system the time also contains the internet path from the tester's computer. Three API requests have a p95 of 200 ms or more: `GET /health/ready` (212 ms), `POST /auth/login` (740 ms; its median of 551 ms is also much higher than the 63.3 ms measured locally in Sprint 3, and the cause was not investigated) and `GET /assignments` (251 ms). One computer, one connection and one point in time were measured, so the numbers show the order of magnitude and not a guarantee.

---

## 7. Defects Found

Severity follows `NFR_Quality_Measures.md` section 4: Critical, Major or Minor.

| Issue | Finding | Severity | Resolution |
|---|---|---|---|
| [#112](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/112) | Hardcoded dates in tests caused CI failures (`PAST_START_TIME`) once those dates were in the past | Major | Fixed in [PR #113](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/113) by using dynamic relative dates |
| [#133](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/133) | `GET /availability` for a nonexistent instructor: the contract and `QA_Strategy.md` documented `404`, the implementation returns `403 INSTRUCTOR_NOT_ASSIGNED` | Minor | Resolved and closed: Option B (keep `403`), contract updated in [PR #135](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/135), `QA_Strategy.md` updated in [PR #136](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/136); manual check in section 3.1 |
| [#134](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/134) | Below 1024 px the Instructor and Student pages have no `<main>` landmark (the desktop `<main>` is hidden; the mobile layout has none). axe also reports a missing level-one heading and content outside landmarks | Minor | Fixed in [PR #140](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/140): a `<main>` landmark and an `<h1>` were added to the mobile layouts. Checked on the PR branch with axe (0 issues, section 9.1). Closed |

Resolved observation (Sprint 4, [#195](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/195)): in Sprint 3 Lighthouse reported "Document does not have a main landmark" for the Student and Instructor pages, although the console showed one rendered `<main>` at 1280 px and axe reported 0 issues. This is the same defect as #134. In the tested commit `bd02c3d` only the desktop layout had a `<main>` element; the mobile layout (shown below 1024 px) had none. The desktop layout is hidden (`hidden ... lg:flex`) below 1024 px, so a page rendered in the mobile layout has no visible `<main>`. The failing element Lighthouse names is `html`, and the thumbnail in the Lighthouse report shows the narrow (mobile) layout, so Lighthouse most likely rendered the page below 1024 px. Lighthouse's own viewport width was not measured directly. Evidence (2026-12-16, local setup): with `StudentPage.jsx` of `bd02c3d` put back temporarily, Lighthouse (Navigation, Desktop) gave Accessibility 98 and the audit failed (`lighthouse-student-old-code-landmark-fail.png`); on the current code of `develop` (after PR #140) the same page gives 100 and "Document has a main landmark" passes (section 9.1). The temporary change was reverted and not committed. The audit is listed in the "Best practices" group of the Accessibility category, and the Accessibility score is 98 with it failing and 100 with it passing, so it did lower the score (the Sprint 3 wording "does not reduce the score" was not correct). The Instructor page was not put through the old-code experiment; it has the same two-layout structure and the same Sprint 3 result.

The Sprint 3 test run produced no failing tests. The Sprint 4 runs (backend unit tests, emulator integration tests, frontend unit tests and end-to-end tests, all on 2026-12-18) produced no failing tests and no new defect either.

---

## 8. CI/CD Results

The repository has these GitHub Actions workflows:

| Workflow | What it runs |
|---|---|
| "CI - Backend Tests & Frontend Build" (`ci.yml`) | Backend: `npm ci`, `npm test -- --ci` (Jest with the 50% coverage threshold). Frontend: `npm ci`, `npm run lint`, `npm run build` |
| "Playwright E2E Tests" (`e2e.yml`) | Builds and starts the Docker Compose stack, then runs the Playwright suite of `e2e/` (38 tests) |
| "SonarQube Cloud Analysis" (`sonarcloud.yml`) | Backend tests and frontend Vitest tests with coverage reports, then the SonarQube Cloud scan |
| "OpenAPI Lint Check", "Documentation & YAML CI Validation", "Docker Compose Smoke Test" | Contract lint, Markdown and YAML checks, and the full-stack start on a clean runner |

- **CI on PR #208 (2026-12-18):** 9 of 9 checks passed, including the required checks (OpenAPI Lint Check and the backend and frontend jobs of "Sprint 3 CI"), the "Playwright E2E Suite (Node.js 22)" check and the SonarCloud quality gate.
- **Not run in CI:** the emulator integration tests (section 3.2). Vitest runs only inside the SonarQube Cloud workflow, not in "CI - Backend Tests & Frontend Build".
- **Infrastructure failures (2026-12-16 and 2026-12-17):** on several pull requests the "Docker Compose Smoke Test" and "Playwright E2E Tests" checks failed after about 10 to 45 seconds with an error from Docker Hub (`401 Unauthorized`, "failed to fetch oauth token" from `auth.docker.io`). The failure happened while the images were pulled, before any test ran, and re-running the failed jobs gave green results. [PR #200](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/200) later switched the base images to AWS ECR Public (`public.ecr.aws`). These failures are not test failures and are not counted as defects. On 2026-12-16 a `429 Too Many Requests` error from the same service stopped the Playwright check of [PR #182](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/182) in the same way; the check of that PR showed as failed until it was run again on 2026-12-19 (section 9.3).
- **Sprint 3:** the CI run on `develop` (commit `bd02c3d`) was [Sprint 3 CI run #59](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/actions/runs/47641685998) (triggered by the merge of PR #135 on 2026-12-06); both jobs were green.
- The jobs of "CI - Backend Tests & Frontend Build" show a GitHub warning that Node.js 20 is deprecated for some GitHub-provided actions. This is not a test failure.

---

## 9. NFR Verification Status

| ID | Target | Status | Evidence |
|---|---|---|---|
| NFR-P1 / QM-01 | p95 response time under 200 ms | Verified (local emulator, Sprint 3); deployed system measured in Sprint 4 | p95 = 63.9 ms over 450 requests, slowest endpoint p95 = 72.0 ms (`POST /auth/login`); section 6.1. Deployed system (one computer, 30 requests per endpoint): three API requests have a p95 of 200 ms or more, so the target is not shown for the deployed system; section 6.3 |
| NFR-P2 / QM-02 | Booking flow under 15 seconds | Verified (3 testers, local system) | 5 s, 6 s and 7 s; section 9.2 |
| NFR-C1 / QM-03 | No double booking (10 requests x 100 runs) | Verified | 100 of 100 rounds, 0 double bookings; section 6.2 |
| NFR-C2 | Atomic booking | Verified | Firestore transaction in code; emulator data check with 0 inconsistencies; section 6.2 |
| NFR-S1 | Token required | Verified | `401` tests (section 3) |
| NFR-S2 | Role-based access | Verified | `403` tests (section 3) |
| NFR-S3 | No ID spoofing | Verified | `appointments.test.js`: forged `studentId` in the body is ignored |
| NFR-S4 | Password protection | Verified | `users.test.js`: a bcrypt hash is stored, and the user list has no password hashes |
| NFR-R1 | `problem+json` error format | Verified | Content type and fields are checked in the app, user, availability and appointment tests |
| NFR-R3 | Valid time slots | Verified | `400 PAST_START_TIME` and `400 INVALID_TIME_RANGE` tests |
| NFR-U1 / QM-07 | Accessibility (Lighthouse 90 or higher, 0 critical axe violations) | Verified at desktop width and at 360 px (Lighthouse score 100 on the Student and Instructor pages in Sprint 4) | See section 9.1 |
| NFR-U2 | Responsive design at 360, 768 and 1280 px | Verified | Chrome DevTools device mode: on the Student and Instructor screens (local) and the login page at 360, 768 and 1280 px, and on the admin screen `/admin/pairings` at 768 and 1280 px, `document.documentElement.scrollWidth` equals `innerWidth`, so there is no horizontal overflow. The Student screen at 360 px was also checked visually. At 360 px the admin layout (fixed 256 px side menu) needs about 520 px, so the browser shrinks the page; the NFR requires 360 px only for the student and instructor screens |
| NFR-U3 | Conflict message on the booking screen | Verified | The message in `StudentPage.jsx` is "This slot has just been taken by another student. The calendar has been refreshed.", the text specified for screen 4c in `UI_UX_Specification.md` (section 6). Difference to the Figma image `docs/ui/4c-slot-taken.png`: the image shows the instructor name ("Dr. Jane Smith") next to the banner, while the implemented screen shows "Your assigned instructor" without a name |
| NFR-M2 / QM-05 | Coverage of at least 50% | Verified | Backend: 94.79% statements, enforced in CI (section 4). Frontend: 90.94% statements, reported but without a threshold (section 5.1) |
| NFR-R2 | No `500` for expected failures | Verified | Test audit: every endpoint (`/auth/login`, `GET` and `POST /users`, `/assignments`, `GET`, `POST` and `DELETE /availability`, `/appointments`) has tests for its expected `4xx` responses (400, 401, 403, 404, 409), and no test expects a `500`. The only `500` in the code is the fallback `INTERNAL_ERROR` for unexpected errors (`errorHandler.js`) |
| NFR-M1 / QM-04 | `openapi.yaml` passes Redocly lint with 0 errors | Verified | Workflow "OpenAPI Lint Check" succeeded in runs #106 (PR #128, merged into `develop`) and #107 (PR #130) on 2026-12-05, and on PR #135 |
| NFR-M3 | Full system starts with one `docker compose up` | Verified | Workflow "Docker Compose Smoke Test" starts the full stack on a clean runner (`docker compose up --build -d --wait`), checks `/health`, `/health/ready` and the frontend, and verifies the demo seed. It succeeded in run #5 (PR #130, 2026-12-05) and run #4 (PR #115, 2026-12-01) |

The rows that were not changed in this version keep the evidence and the dates of the Sprint 3 report. They were not measured again in Sprint 4.

### 9.1 Accessibility details (NFR-U1 / QM-07)

**axe DevTools** (browser extension, axe-core 4.13.0, WCAG 2.1 AA), local system, 2026-12-06. Screenshots are in [`test-evidence/screenshots/`](test-evidence/README.md).

| Screen | Result |
|---|---|
| Login (`/login`) | 0 issues |
| Student (`/student`) | 0 issues |
| Instructor (`/instructor`) | 0 issues |
| Admin users (`/admin/users`) | 0 issues |
| Admin pairings (`/admin/pairings`) | 0 issues (also with the extra Best Practices rules on) |

0 critical axe violations on all five screens. Control check: a scan of a page with two deliberately added defects (an image without alternative text and an empty button, added in the browser console only) reported 3 issues (2 Critical, 1 Moderate), so the scanner does report problems when they exist. With the Best Practices rules on, the Student page at 360 px shows 7 Moderate best-practice issues (no `main` landmark, no level-one heading, content outside landmarks); they are tracked in [#134](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/134). On 2026-12-07 the fix of [PR #140](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/140) was run locally from its branch: the same Student page in the narrow (mobile) layout showed 0 issues with Best Practices on (`axe-student-mobile-after-fix-pr140.png`). After the merge, the same check on `develop` at commit `96bc374` also showed 0 issues (`axe-student-mobile-develop-after-merge.png`).

**Lighthouse** (Chrome DevTools, Navigation mode, Desktop, accessibility category, "Clear storage" off so the login stays), local system, 2026-12-06, 1280 px:

| Screen | Accessibility score |
|---|---|
| Login (`/login`) | 100 |
| Student (`/student`) | 98 |
| Instructor (`/instructor`) | 98 |
| Admin users (`/admin/users`) | 100 |
| Admin pairings (`/admin/pairings`) | 100 |

All five scores are above the target of 90. On the Student and Instructor pages Lighthouse also lists "Document does not have a main landmark" in the "Best practices" group of the Accessibility category (cause and fix: section 7).

In Sprint 3, at 360 px only Lighthouse Snapshot mode was run, which reports audits instead of a score: Instructor 16 of 17 and Student 15 of 16 audits passed, the failed audit being the same main landmark audit ([#134](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/134)). A numeric score at 360 px was not measured then.

Sprint 4 re-measurement (2026-12-16, [#195](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/195)), local setup, code of `develop` after PR #140, Lighthouse Navigation mode, Accessibility and Best Practices categories, "Clear storage" off:

| Page | Device | Accessibility | Best Practices | "Document has a main landmark" |
|---|---|---|---|---|
| Student (`/student`) | Desktop | 100 | 100 | Passed |
| Student (`/student`) | Mobile, window at 360 px | 100 | 100 | not opened in the report |
| Instructor (`/instructor`) | Mobile, window at 360 px | 100 | 100 | not opened in the report |

Limits: the Student page was measured with a student who has an assigned instructor but no available slots (empty state), and the Instructor page with no slots created, so pages filled with slots and appointments were not measured. Lighthouse Mobile was run with the browser window set to 360 px in the Chrome device toolbar. These runs were made before the Sprint 4 UI changes (My Students, My Appointments); they were measured again afterwards, see the next table.

Sprint 4 re-measurement after the US-06 and US-07 UI (2026-12-18), on `develop` at `6ee4f4c` with the Vite development server (`npm run dev`), in a Chrome incognito window (no extensions), Lighthouse Navigation mode, all categories, simulated throttling (default). Mobile runs used the Chrome device toolbar at 360 x 800.

| Page | Device | Performance | Accessibility | Best Practices | SEO | Agentic Browsing |
|---|---|---|---|---|---|---|
| Student (`/student`) | Desktop | 100 | 100 | 96 | 82 | 2 of 4 |
| Student (`/student`) | Mobile, 360 x 800 | 100 | 100 | 96 | 82 | 2 of 4 |
| Instructor (`/instructor`) | Mobile, 360 x 800 | 100 | 100 | 100 | 82 | 2 of 4 |
| Instructor (`/instructor`) | Desktop | 100 | 100 | 100 | 82 | 2 of 4 |

`NFR_Quality_Measures.md` sets a target only for the Accessibility score (QM-07, 90 or higher), which is 100 in all four runs; the main landmark audit finding of Sprint 3 did not come back. The other categories have no target. The causes of the lower values were read in the Lighthouse reports:

- **Best Practices 96 (Student):** "Browser errors were logged to the console". The Student page sent `GET /availability` twice and got `403` both times, because the demo student of the run had no assigned instructor (the screen shows "You have not been assigned to an instructor yet"; the backend answers `403 INSTRUCTOR_NOT_ASSIGNED` by design). The Instructor page has no console error and scores 100.
- **SEO 82:** "Document does not have a meta description" and "robots.txt is not valid" (18 errors). The development server answers the request for `robots.txt` with the HTML page of the application, and Lighthouse reads that page as an invalid robots file.
- **Agentic Browsing 2 of 4:** `llms.txt` and `ai-catalog.json` fail for the same reason: the development server returns the HTML page. This category is new in the Chrome version used.
- **Performance 100:** the diagnostics "Minify JavaScript" and "Reduce unused JavaScript" are listed because the development server delivers unminified development code. A production build was not measured.

Limits of the Sprint 4 runs: they were made on the local development server and not on the deployed system; the pages were empty (a student without an assigned instructor, an instructor without slots, no appointments), so lists filled with data were not measured; the numbers are single runs; the scores were read from the Lighthouse report screen and no screenshots of these four runs were saved in `test-evidence/`.

Earlier measurement on the live system `https://seng321-scheduling.vercel.app` (2026-12-05): accessibility score of 100 on the login page; in Snapshot mode, logged in as the admin, 20 of 20 audits passed on `/admin/users` and 17 of 17 on `/admin/pairings`. The live system has no student user, so the Student and Instructor screens were measured locally only.

**Manual items on `/admin/users`** (live system, 2026-12-05). Checked by hand with the Tab key (screen recording): keyboard focus, logical tab order, visual order and no focus trap. The focus moves through Users, Pairings, Logout, Full name, Email, Password, Role and the Create user button, then back to the browser, and every element shows a visible focus outline. Checked by reading the source code (`AdminLayout.jsx`, `FormControls.jsx`, `CreateUserPage.jsx`, `Icons.jsx`): HTML5 landmarks (`aside`, `nav`, `header`, `main`), a `label` for every field, `aria-invalid` on invalid fields, decorative icons hidden with `aria-hidden`, error and success messages with `role="alert"` and `role="status"`, and no custom controls (only native `input`, `select` and `button`). Screen reader (Windows Narrator, Chrome): moving through the form with the Tab key, Narrator announced the field names (Full name, Email, Password); the remaining elements were not recorded. Not exercised: the focus handling after a form submission, because submitting would create live data.

### 9.2 Booking time (NFR-P2 / QM-02)

The booking flow was tried by three testers on 2026-12-06 on the local system (Firestore Emulator, frontend and backend running on the QA engineer's computer; the testers used that computer). Each tester booked one appointment as the demo student: selecting a free slot in the weekly calendar and confirming with "Book appointment". The time from selecting the slot until the confirmation was shown was recorded by the QA engineer.

| Tester | Booking time | Below 15 s |
|---|---|---|
| Tester 1 | 5 s | Yes |
| Tester 2 | 6 s | Yes |
| Tester 3 | 7 s | Yes |

Average: 6 s; slowest: 7 s. The times are whole seconds taken by hand, so they are accurate to about one second. The testers are listed from the fastest to the slowest time, not in the order in which they took part. An earlier trial by the QA engineer on the same setup took about 4.5 to 5 seconds. The system was run locally, so network and server start-up time of the deployed system are not included.

### 9.3 Process Quality Measures (measured again in Sprint 4)

`openapi.yaml` is now v0.4.0 and adds `GET /appointments` and `GET /assignments`; QM-06 was counted for v0.3.0 in Sprint 3 and was counted again for v0.4.0 on 2026-12-19. QM-08 and QM-09 were also measured again on 2026-12-19.

| ID | Measure | Target | Result |
|---|---|---|---|
| QM-06 | Status codes of `openapi.yaml` with a test scenario | 100% | **100% (2026-12-19).** All 44 status codes of the 10 operations in `openapi.yaml` v0.4.0 have a scenario in the `QA_Strategy.md` traceability table, and each of them has an automated test. The 44 codes were counted in the contract: the 37 codes of v0.3.0 plus 4 for `GET /appointments` (`200`, `400`, `401`, `403`) and 3 for `GET /assignments` (`200`, `401`, `403`). The scenario "Nonexistent instructor" on `GET /availability` has no test of its own: its status code (`403`) is covered by the "another instructor" test, and the scenario itself was verified manually (section 3.1). Sprint 3 (2026-12-07): 100% for the 37 status codes of v0.3.0 |
| QM-08 | Merged PRs with red CI | 0 | **Sprint 4 (2026-12-19): 0 by the branch rules, which are the source of this measure in `NFR_Quality_Measures.md`.** The merge into `develop` is allowed only when the three required checks have passed (OpenAPI Lint, CI Backend Tests, CI Frontend Lint and Build). Both merged pull requests that the GitHub search `is:pr is:merged status:failure` lists, #182 and #188, were merged under these rules. **Why the search lists them:** each had a check that is not required and failed in the Docker image step before any test ran. **#188** (merged on 2026-12-17 at 00:11): the Playwright E2E check, attempt 1, failed in the step "Build and start isolated Docker Compose stack" after 25 seconds with `401 Unauthorized` from Docker Hub (`auth.docker.io`); no test was run. Attempt 2 was started by the QA engineer on 2026-12-17 at 00:40, 29 minutes after the merge, and passed (2 min 1 s). The Docker Compose Smoke Test also has two attempts (attempt 1 failed, attempt 2 succeeded, both on 2026-12-17; the cause and the time of attempt 1 were not examined). Of its required checks, Sprint 3 CI (run #146) passed in a single attempt and OpenAPI Lint (run #168) passed. **#182** (merged on 2026-12-16 at 23:42): until the new run of 2026-12-19, its Playwright check showed as failed (third attempt) in the same step with `429 Too Many Requests` from Docker Hub; the new run passed (2 min 20 s) and #182 now shows 9/9 checks passed. Since [PR #200](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/200) (merged on 2026-12-17) the base images come from AWS ECR Public, and the Playwright check of [PR #208](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/208) (merged on 2026-12-18) passed together with all other checks (9/9). If every check is counted and not only the required ones, the result is 2 (#182 and #188). Both pull requests are still listed after the new runs (the reason was not investigated). Sprint 3 (2026-12-07): 0 |
| QM-09 | Open critical defects | 0 | **0 (2026-12-19).** The GitHub search `is:issue is:open label:bug` returns no issue; 5 issues with the label `bug` are closed. Sprint 3 (2026-12-07): the same search returned 2 open bugs, #133 and #134, both Minor (section 7) and resolved since; none was Critical |

---

## 10. Release Readiness

The gate table below is the result of 2026-12-19: QM-08 and QM-09 were measured again (section 9.3). The notes after the table are from Sprint 3 (2026-12-07) unless a date says otherwise.

The release rule in `NFR_Quality_Measures.md` section 4 says that a Critical defect blocks the release and that the tag is created only when QM-08 and QM-09 are satisfied.

| Gate | Target | Result |
|---|---|---|
| QM-08: merged PRs with red CI | 0 | 0 by the branch rules (measured on 2026-12-19). The search lists #182 and #188 because of Docker Hub failures in checks that are not required (section 9.3) |
| QM-09: open Critical defects | 0 | 0 (measured on 2026-12-19; no open issue with the label `bug`) |

**Release gate:** satisfied on 2026-12-19. QM-08 is 0 by the branch rules: no pull request was merged with a failing required check. The GitHub search still lists #182 and #188 because of non-required checks that failed in the Docker image step (Docker Hub), not in a test (section 9.3). QM-09 is 0: there is no open issue with the label `bug`.

Notes for the release decision. Some items below are closed or completed and some are limits of the measurements; none of them is a Critical defect, and they are listed so that the release decision is made with the full picture:

- [#134](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/134) (Minor): no `<main>` landmark below 1024 px on the Student and Instructor pages. Fixed in PR #140 and closed; the fix is not part of the tested commit `bd02c3d`.
- NFR-P2 / QM-02 (booking time): verified with 3 testers on the local system (section 9.2); not measured on the deployed system.
- NFR-U1: in Sprint 3 Lighthouse scores were measured at 1280 px only; numeric scores at 360 px and on the Sprint 4 screens were added in Sprint 4 (section 9.1).
- NFR-P1 was measured on the local emulator in Sprint 3. The deployed system was measured in Sprint 4 (section 6.3); three API requests have a p95 of 200 ms or more there, and that measurement is not comparable with the local target.
- Acceptance of US-01 to US-05 by the Product Owner: completed. The Product Owner tested all five user stories on the live deployment (`https://seng321-scheduling.vercel.app`) on 2026-12-07 and recorded the result with screenshots in [Issue #139](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/139): all five stories PASS, with the sign-off "verified end-to-end on the live deployment without blocking defects and officially accepted". This acceptance test was carried out by the Product Owner, not by QA; QA did not repeat it.
- Acceptance of US-06 and US-07 by the Product Owner: completed. The Product Owner tested both user stories on the live deployment (`https://seng321-scheduling.vercel.app`) on 2026-12-19, after the merge of PR #206, and recorded the result with screenshots in [Issue #221](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/221). The summary table of the issue lists five checks and all of them are PASS: the "My Students" list of an instructor (empty and filled, US-07), the "My Appointments" list and the calendar indicator of a student (US-06), the name and e-mail of the booking student on a `BOOKED` slot of an instructor (US-06), a regression check for a student who is moved to another instructor, and a hard page reload. All items of the detailed acceptance checklist of the issue are ticked. This acceptance test was also carried out by the Product Owner, not by QA; QA did not repeat it.

---

## 11. Known Limitations and Next Steps

- The local response-time and concurrency numbers (sections 6.1 and 6.2, Sprint 3) come from one developer machine with the Firestore Emulator. The deployed system was measured once, from one computer and connection (section 6.3); three API requests have a p95 of 200 ms or more there, and the login median of 551 ms was not investigated.
- Booking time (QM-02) and the acceptance test: see sections 9.2 and 10.
- `src/config/firebase.js` has low backend coverage because it connects to the real database.
- Frontend: `src/App.jsx`, `src/components/AdminLayout.jsx` and `src/components/PageLayout.jsx` have no unit tests, and Vitest has no coverage threshold.
- The emulator integration tests (section 3.2) are not run by any GitHub workflow; they were run locally.
- The end-to-end tests run at 1280 px only. The mobile layout is checked by axe and Lighthouse, not by Playwright.
- The Lighthouse runs of Sprint 4 were made on the local development server with empty pages, and no screenshots of them were saved (section 9.1). The SEO and Agentic Browsing findings come from the development server and were not checked on the deployed site.
- QM-06, QM-08 and QM-09 were measured again on 2026-12-19 (section 9.3). QM-08 is 0 by the branch rules (the GitHub search lists 2 pull requests because of non-required Docker Hub failures) and QM-09 is 0.

---

## 12. Revision Notes

**Update of 2026-12-24.** The backend results were measured again after the concurrency fix of PR #262 (Issue #261).

| Change | Where |
|---|---|
| Tested version note extended: backend re-run on `ebbe2d1`, frontend, end-to-end and Lighthouse results unchanged (`6ee4f4c`) | Header |
| Backend unit tests re-run (195 tests) and coverage updated (94.79% statements) | Sections 3 and 4 |
| Emulator integration tests now 4 suites and 40 tests (new file `concurrentAvailability.int.test.js`) | Section 3.2 |

**Version of 2026-12-19 (Sprint 4, final).** This version replaces the Sprint 3 report of 2026-12-07 and keeps its measurements where they were not repeated.

| Change | Where |
|---|---|
| Title, date, tested version (`6ee4f4c`) and contract version (v0.4.0) updated | Header |
| Backend unit tests (15 files, 195 tests) and coverage (94.69% statements) re-run; tests of US-06 and US-07 added | Sections 3 and 4 |
| Emulator integration tests (3 suites, 38 tests) added | Section 3.2 |
| Frontend unit tests (Vitest, 111 tests, 92.15% lines) added | Section 5.1 |
| Playwright end-to-end tests (38 tests, including 18 for US-06 and US-07) added, with the CI result of PR #208 | Section 5.2 |
| Deployed system measured (response times and the first request) | Section 6.3 |
| CI/CD section rewritten for the current workflows; Docker Hub failures of 2026-12-16 and 2026-12-17 explained | Section 8 |
| Lighthouse re-measured on the Student and Instructor pages after the US-06/US-07 UI (desktop and 360 px, all categories) with the causes of the lower scores | Section 9.1 |
| `npm audit` of the frontend run again: 0 vulnerabilities after PR #166 | Section 5.3 |
| QM-08 measured again: 0 by the branch rules; the search lists #182 and #188 because of non-required Docker Hub failures | Sections 9.3 and 10 |
| QM-09 measured again: 0 (no open issue with the label `bug`) | Sections 9.3 and 10 |
| QM-06 counted again for v0.4.0: 44 status codes, all with a scenario and an automated test | Section 9.3 |
| Traceability table of `QA_Strategy.md` extended to US-06 and US-07 (58 scenarios) | Sections 3.1 and 9.3 |
| Known limitations rewritten; measurements that were not repeated are marked | Sections 9, 9.3, 10 and 11 |
| Acceptance of US-06 and US-07 by the Product Owner (Issue #221) added | Section 10 |

**Earlier version (Sprint 3).** The version of 2026-12-07 replaced the report of 2026-12-05. The items that were marked "Not measured" or "partly verified" in that version were measured on 2026-12-06 and are now documented in the sections below. The raw evidence is in [`docs/test-evidence/`](test-evidence/README.md).

| Change | Where |
|---|---|
| Response time measured per endpoint, p95 against the 200 ms limit (NFR-P1 / QM-01) | Section 6.1 |
| Concurrency run of 10 requests x 100 rounds (NFR-C1 / QM-03) and atomicity data check (NFR-C2) | Section 6.2 |
| Accessibility on all five screens: axe (0 issues) and Lighthouse scores (NFR-U1 / QM-07) | Sections 9 and 9.1 |
| Responsive check at 360, 768 and 1280 px (NFR-U2) | Section 9 |
| Conflict message compared with the UI specification and the Figma screen 4c (NFR-U3) | Section 9 |
| Booking time with three testers (NFR-P2 / QM-02) | Section 9.2 |
| Finding #133 resolved (contract and `QA_Strategy.md` updated, manual check of the nonexistent-instructor case) | Sections 3.1 and 7 |
| New finding #134 (no `<main>` landmark on small screens) with severity Minor | Section 7 |
| Severity written with the scale of `NFR_Quality_Measures.md` (Critical, Major, Minor) | Section 7 |
| QM-06 recounted after the contract change (37 status codes) | Section 9.3 |
| QM-08 and QM-09 measured again | Sections 9.3 and 10 |
| Release Readiness section | Section 10 |
| Tested version, date and CI run updated to the latest `develop` | Header and section 8 |
| Acceptance test of US-01 to US-05 | Section 10 |
| `npm audit` result of the frontend analyzed | Section 5.3 |
| Evidence folder linked | Header and sections 6 and 9 |
