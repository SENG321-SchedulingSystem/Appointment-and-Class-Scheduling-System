# Sprint 3 Test Report

**Project:** Appointment and Class Scheduling System
**Role Owner:** Merve Öksüz (QA & Test Automation Engineer)
**Report Date:** 2026-12-07
**Tested Version:** `develop` branch at commit `bd02c3d`. The backend and frontend code is identical to commit `e69a5bc`; the commits after it changed only documentation, `openapi.yaml` and `CONTRIBUTIONS.md`. The frontend fix of [PR #140](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/140) (issue #134) is not part of this commit; it was checked on its own branch (section 9.1).
**API Contract Reference:** `openapi.yaml` (v0.3.0)
**Related Documents:** [`QA_Strategy.md`](QA_Strategy.md), [`NFR_Quality_Measures.md`](NFR_Quality_Measures.md), [`Architecture.md`](Architecture.md), [`test-evidence/`](test-evidence/README.md)

This report documents the automated test results, code coverage, CI results and the verification status of the non-functional requirements for Sprint 3. Raw evidence (measurement script, its output and screenshots) is in [`docs/test-evidence/`](test-evidence/README.md). Items that were not measured are marked as **Not measured**; no result is reported for them.

---

## 1. Summary

| Area | Result |
|---|---|
| Backend Jest test suites | 13 passed, 13 total |
| Backend Jest tests | 157 passed, 157 total (0 failed) |
| Backend coverage (statements / branches / functions / lines) | 93.83% / 88.44% / 92.52% / 94.18% |
| Coverage threshold (all four metrics) | 50%, enforced by Jest and by CI |
| Frontend lint and build | Passed in CI |
| CI run on `develop` (`bd02c3d`) | Success, both jobs green |
| Scenario traceability (`QA_Strategy.md`) | 47 of 47 scenarios verified: 46 by an automated test, 1 by a manual check (see section 3.1) |
| Response time (NFR-P1 / QM-01) | p95 = 63.9 ms over 450 requests; every endpoint below 200 ms (local emulator, section 6.1) |
| Concurrency (NFR-C1 / QM-03, NFR-C2) | 100 of 100 rounds with exactly one booking, 0 double bookings, no data inconsistencies (section 6.2) |
| Accessibility (NFR-U1 / QM-07) | axe: 0 issues on all 5 screens; Lighthouse accessibility score 98 to 100 on all 5 screens at 1280 px (section 9.1) |
| Responsive design (NFR-U2) | No horizontal overflow at 360, 768 and 1280 px on the required screens |
| Booking time (NFR-P2 / QM-02) | 3 testers, 5 s, 6 s and 7 s (average 6 s); target below 15 s met (section 9.2) |
| Defects | 3 found in Sprint 3 (1 Major, 2 Minor), all resolved; see section 7 |

---

## 2. Test Environment

| Item | Value |
|---|---|
| Local run | Windows, Node.js v22.23.5, npm 10.9.9 |
| Local measurements (sections 6 and 9) | Backend with the Firestore Emulator (`npm run emulator`, `npm run seed`, `npm start`), frontend with `npm run dev`, Chrome; no live system and no real user data |
| CI run | GitHub Actions, `ubuntu-latest`, Node.js 22 |
| Test framework | Jest (`^30.5.2`) with Supertest (`^7.3.2`) |
| Data layer in Jest tests | In-memory repository stand-ins in `backend/tests/helpers/`, so the suite runs without Firebase or the emulator |
| Install command | `npm ci` in `backend/` |
| Test command | `npm test` in `backend/` (runs `jest` with coverage) |

---

## 3. Backend Unit and Integration Tests (Jest)

The backend suite has 13 test files. All 157 tests passed in the local run on `develop` at `bd02c3d` (2026-12-06, about 5.1 seconds) and in CI.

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

| Story | Scenarios | Covered by an automated test |
|---|---|---|
| US-01 | 8 | 8 |
| US-02 | 10 | 10 |
| US-03 | 13 | 13 |
| US-04 | 8 | 7 |
| US-05 | 8 | 8 |
| **Total** | **47** | **46** |

The US-04 scenario "Nonexistent instructor" on `GET /availability` was the open finding [#133](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/133): `QA_Strategy.md` and the contract documented `404`, while the implementation returns `403 INSTRUCTOR_NOT_ASSIGNED`. The team decided to keep the implementation (Option B: a student must not be able to discover which instructors exist). The contract was updated in [PR #135](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/135) and the scenario in `QA_Strategy.md` now expects `403 INSTRUCTOR_NOT_ASSIGNED` ([PR #136](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/136)).

No Jest test sends an id that does not exist; the existing test "403 INSTRUCTOR_NOT_ASSIGNED when asking for another instructor" covers the same code path, because the service does not look up the instructor and rejects every id that differs from the assigned one. The scenario was therefore also checked manually on the local system with a nonexistent id ([`check_nonexistent_instructor.mjs`](test-evidence/check_nonexistent_instructor.mjs), 2026-12-06; output in [`screenshots/`](test-evidence/README.md)):

| Caller | Request | Result |
|---|---|---|
| Student | `GET /availability?instructorId=<nonexistent id>` | `403 INSTRUCTOR_NOT_ASSIGNED` (as expected) |
| Instructor | `GET /availability?instructorId=<nonexistent id>` | `403 FORBIDDEN` (as expected) |

All 47 scenarios are therefore verified: 46 automatically and 1 manually.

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

`npm audit` in `frontend/` (2026-12-06) reports 2 advisories: 1 critical in `cross-spawn` (command injection on Windows) and 1 low in `minimatch` (cache-key bypass). Both packages are development-only dependencies (marked `dev` in `package-lock.json`, pulled in by the lint and build tooling) and are not part of the production bundle, which contains only `react`, `react-dom`, `react-router-dom` and `tailwindcss`. `npm audit fix` is available but was not run, because it would change `package-lock.json`; the update is left to the team (section 11).

---

## 6. Performance and Concurrency Measurements (NFR-P1, NFR-C1, NFR-C2)

These measurements were taken on 2026-12-06 with the script [`qa_measure.mjs`](test-evidence/qa_measure.mjs) against the local backend with the Firestore Emulator, as `NFR_Quality_Measures.md` section 5 describes ("performance targets are measured locally with the Firebase Emulator"). The full output is in [`qa_results.md`](test-evidence/qa_results.md) (run `mxb39i8l`). The numbers describe the application logic and the emulator on one developer machine; latency of the deployed system (network, Render cold start) was not measured.

### 6.1 Response time (NFR-P1 / QM-01, limit: p95 below 200 ms)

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

### 6.2 Concurrency and atomicity (NFR-C1 / QM-03, NFR-C2)

| Check | Method | Result |
|---|---|---|
| Two students book the same slot at the same time | Jest test in `appointments.test.js` | Exactly one `201` and one `409 SLOT_UNAVAILABLE` |
| Five students compete for one slot | Jest stress test in `appointments.test.js` | One success and four conflicts (`409`) |
| 10 concurrent bookings of the same slot, repeated 100 times (target of NFR-C1 / QM-03) | `qa_measure.mjs` on the Firestore Emulator, 10 test students | 100 of 100 rounds with exactly one `201` and nine `409 SLOT_UNAVAILABLE`; 0 double bookings |
| Atomic booking (NFR-C2) | Data check in the emulator after the run (250 appointments, 250 slots) | 0 appointments whose slot is not `BOOKED`; 0 `BOOKED` slots without an appointment; 0 slots with more than one appointment |
| Atomic booking in the code | Code inspection: `appointmentRepository.js` uses a Firestore `runTransaction` that reads the slot and the assignment, writes the appointment and updates the slot status in the same transaction | Implemented as specified in ADR-03 |
| 10 concurrent bookings on the emulator (3 rounds) | Manual check by Furkan Çelebi during the review of PR #102 | One `201` and nine `409` in each round (taken from his Sprint 3 profile in `CONTRIBUTIONS.md`; not repeated for this report) |

The emulator held 50 more slot and appointment pairs than the script creates (250 instead of 200); they come from earlier, aborted runs and are consistent as well. The Jest tests use in-memory repositories, so they verify the service logic and the HTTP responses; the 100-round run is the check against the database transaction.

---

## 7. Defects Found

Severity follows `NFR_Quality_Measures.md` section 4: Critical, Major or Minor.

| Issue | Finding | Severity | Resolution |
|---|---|---|---|
| [#112](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/112) | Hardcoded dates in tests caused CI failures (`PAST_START_TIME`) once those dates were in the past | Major | Fixed in [PR #113](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/113) by using dynamic relative dates |
| [#133](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/133) | `GET /availability` for a nonexistent instructor: the contract and `QA_Strategy.md` documented `404`, the implementation returns `403 INSTRUCTOR_NOT_ASSIGNED` | Minor | Resolved and closed: Option B (keep `403`), contract updated in [PR #135](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/135), `QA_Strategy.md` updated in [PR #136](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/136); manual check in section 3.1 |
| [#134](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/134) | Below 1024 px the Instructor and Student pages have no `<main>` landmark (the desktop `<main>` is hidden; the mobile layout has none). axe also reports a missing level-one heading and content outside landmarks | Minor | Fixed in [PR #140](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/140): a `<main>` landmark and an `<h1>` were added to the mobile layouts. Checked on the PR branch with axe (0 issues, section 9.1). Closed |

Resolved observation (Sprint 4, [#195](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/195)): in Sprint 3 Lighthouse reported "Document does not have a main landmark" for the Student and Instructor pages, although the console showed one rendered `<main>` at 1280 px and axe reported 0 issues. This is the same defect as #134. In the tested commit `bd02c3d` only the desktop layout had a `<main>` element; the mobile layout (shown below 1024 px) had none. The desktop layout is hidden (`hidden ... lg:flex`) below 1024 px, so a page rendered in the mobile layout has no visible `<main>`. The failing element Lighthouse names is `html`, and the thumbnail in the Lighthouse report shows the narrow (mobile) layout, so Lighthouse most likely rendered the page below 1024 px. Lighthouse's own viewport width was not measured directly. Evidence (2026-12-16, local setup): with `StudentPage.jsx` of `bd02c3d` put back temporarily, Lighthouse (Navigation, Desktop) gave Accessibility 98 and the audit failed (`lighthouse-student-old-code-landmark-fail.png`); on the current code of `develop` (after PR #140) the same page gives 100 and "Document has a main landmark" passes (section 9.1). The temporary change was reverted and not committed. The audit is listed in the "Best practices" group of the Accessibility category, and the Accessibility score is 98 with it failing and 100 with it passing, so it did lower the score (the Sprint 3 wording "does not reduce the score" was not correct). The Instructor page was not put through the old-code experiment; it has the same two-layout structure and the same Sprint 3 result.

The test run documented in this report produced no failing tests.

---

## 8. CI/CD Results

The workflow `.github/workflows/ci.yml` ("Sprint 3 CI - Backend Tests & Frontend Build") runs on every push and pull request to `develop` and `main`.

| Job | Steps | Result |
|---|---|---|
| Backend Tests & Coverage (Node.js 22) | `npm ci`, `npm test -- --ci` (Jest with the 50% coverage threshold) | Success |
| Frontend Lint & Build (Node.js 22) | `npm ci`, `npm run lint`, `npm run build` | Success |

- **CI run on `develop` (commit `bd02c3d`):** [Sprint 3 CI run #59](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/actions/runs/47641685998) (triggered by the merge of PR #135 on 2026-12-06)
- Both jobs show a GitHub warning that Node.js 20 is deprecated for some GitHub-provided actions. This is not a test failure.
- Further workflows in the repository: OpenAPI Lint Check, Documentation & YAML CI Validation and Docker Compose Smoke Test.

---

## 9. NFR Verification Status

| ID | Target | Status | Evidence |
|---|---|---|---|
| NFR-P1 / QM-01 | p95 response time under 200 ms | Verified (local emulator) | p95 = 63.9 ms over 450 requests, slowest endpoint p95 = 72.0 ms (`POST /auth/login`); section 6.1. Deployed system not measured |
| NFR-P2 / QM-02 | Booking flow under 15 seconds | Verified (3 testers, local system) | 5 s, 6 s and 7 s; section 9.2 |
| NFR-C1 / QM-03 | No double booking (10 requests x 100 runs) | Verified | 100 of 100 rounds, 0 double bookings; section 6.2 |
| NFR-C2 | Atomic booking | Verified | Firestore transaction in code; emulator data check with 0 inconsistencies; section 6.2 |
| NFR-S1 | Token required | Verified | `401` tests (section 3) |
| NFR-S2 | Role-based access | Verified | `403` tests (section 3) |
| NFR-S3 | No ID spoofing | Verified | `appointments.test.js`: forged `studentId` in the body is ignored |
| NFR-S4 | Password protection | Verified | `users.test.js`: a bcrypt hash is stored, and the user list has no password hashes |
| NFR-R1 | `problem+json` error format | Verified | Content type and fields are checked in the app, user, availability and appointment tests |
| NFR-R3 | Valid time slots | Verified | `400 PAST_START_TIME` and `400 INVALID_TIME_RANGE` tests |
| NFR-U1 / QM-07 | Accessibility (Lighthouse 90 or higher, 0 critical axe violations) | Verified at 1280 px; mobile (360 px) checked with axe and Lighthouse Snapshot only | See section 9.1 |
| NFR-U2 | Responsive design at 360, 768 and 1280 px | Verified | Chrome DevTools device mode: on the Student and Instructor screens (local) and the login page at 360, 768 and 1280 px, and on the admin screen `/admin/pairings` at 768 and 1280 px, `document.documentElement.scrollWidth` equals `innerWidth`, so there is no horizontal overflow. The Student screen at 360 px was also checked visually. At 360 px the admin layout (fixed 256 px side menu) needs about 520 px, so the browser shrinks the page; the NFR requires 360 px only for the student and instructor screens |
| NFR-U3 | Conflict message on the booking screen | Verified | The message in `StudentPage.jsx` is "This slot has just been taken by another student. The calendar has been refreshed.", the text specified for screen 4c in `UI_UX_Specification.md` (section 6). Difference to the Figma image `docs/ui/4c-slot-taken.png`: the image shows the instructor name ("Dr. Jane Smith") next to the banner, while the implemented screen shows "Your assigned instructor" without a name |
| NFR-M2 / QM-05 | Coverage of at least 50% | Verified | 93.83% statements, enforced in CI |
| NFR-R2 | No `500` for expected failures | Verified | Test audit: every endpoint (`/auth/login`, `GET` and `POST /users`, `/assignments`, `GET`, `POST` and `DELETE /availability`, `/appointments`) has tests for its expected `4xx` responses (400, 401, 403, 404, 409), and no test expects a `500`. The only `500` in the code is the fallback `INTERNAL_ERROR` for unexpected errors (`errorHandler.js`) |
| NFR-M1 / QM-04 | `openapi.yaml` passes Redocly lint with 0 errors | Verified | Workflow "OpenAPI Lint Check" succeeded in runs #106 (PR #128, merged into `develop`) and #107 (PR #130) on 2026-12-05, and on PR #135 |
| NFR-M3 | Full system starts with one `docker compose up` | Verified | Workflow "Docker Compose Smoke Test" starts the full stack on a clean runner (`docker compose up --build -d --wait`), checks `/health`, `/health/ready` and the frontend, and verifies the demo seed. It succeeded in run #5 (PR #130, 2026-12-05) and run #4 (PR #115, 2026-12-01) |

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

Limits: the Student page was measured with a student who has an assigned instructor but no available slots (empty state), and the Instructor page with no slots created, so pages filled with slots and appointments were not measured. Lighthouse Mobile was run with the browser window set to 360 px in the Chrome device toolbar. The Instructor page was not measured on desktop width in Sprint 4. These pages will be measured again after the Sprint 4 UI changes (My Students, My Appointments) are merged.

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

### 9.3 Process Quality Measures

| ID | Measure | Target | Result (2026-12-07) |
|---|---|---|---|
| QM-06 | Status codes of `openapi.yaml` with a test scenario | 100% | 100%. All 37 status codes of the 8 operations in `openapi.yaml` v0.3.0 (after PR #135) have a scenario in the `QA_Strategy.md` traceability table (checked against the contract), and each of them has an automated test. The scenario "Nonexistent instructor" on `GET /availability` has no test of its own: its status code (`403`) is covered by the "another instructor" test, and the scenario itself was verified manually (section 3.1) |
| QM-08 | Merged PRs with red CI | 0 | 0. The GitHub search `is:pr is:merged status:failure` returns no pull request |
| QM-09 | Open critical defects | 0 | 0. The GitHub search `is:issue is:open label:bug` returned 2 open bugs, #133 and #134, at the time of measurement; both are Minor (section 7) and have been resolved since, none is Critical |

---

## 10. Release Readiness

The release rule in `NFR_Quality_Measures.md` section 4 says that a Critical defect blocks the release and that the tag is created only when QM-08 and QM-09 are satisfied.

| Gate | Target | Result |
|---|---|---|
| QM-08: merged PRs with red CI | 0 | 0 (measured on 2026-12-07) |
| QM-09: open Critical defects | 0 | 0 (measured on 2026-12-07; the 2 open bugs at that time were both Minor and are resolved) |

**Release gate: passed** (2026-12-07).

Notes for the release decision. Some items below are closed or completed and some are limits of the measurements; none of them is a Critical defect, and they are listed so that the release decision is made with the full picture:

- [#134](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/134) (Minor): no `<main>` landmark below 1024 px on the Student and Instructor pages. Fixed in PR #140 and closed; the fix is not part of the tested commit `bd02c3d`.
- NFR-P2 / QM-02 (booking time): verified with 3 testers on the local system (section 9.2); not measured on the deployed system.
- NFR-U1: Lighthouse scores were measured at 1280 px only; no numeric score at 360 px (section 9.1).
- NFR-P1 was measured on the local emulator only, not on the deployed system.
- Acceptance of US-01 to US-05 by the Product Owner: completed. The Product Owner tested all five user stories on the live deployment (`https://seng321-scheduling.vercel.app`) on 2026-12-07 and recorded the result with screenshots in [Issue #139](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/139): all five stories PASS, with the sign-off "verified end-to-end on the live deployment without blocking defects and officially accepted". This acceptance test was carried out by the Product Owner, not by QA; QA did not repeat it.

---

## 11. Known Limitations and Next Steps

- The response-time and concurrency numbers come from one developer machine with the Firestore Emulator; the deployed system (including the Render cold start) was not measured.
- Booking time (QM-02) and the acceptance test: see sections 9.2 and 10.
- `src/config/firebase.js` has low coverage because it connects to the real database.
- The frontend has no unit tests; it is checked only by lint and build.
- `npm audit` in `frontend/` reports 2 advisories in development-only packages (section 5). The dependencies should be updated by the team; this was not done as part of testing.
- Lighthouse was not run in Navigation mode at 360 px.
- The Lighthouse failure at 1280 px (section 7) has no known cause yet.

---

## 12. Revision Notes

This version replaces the report of 2026-12-05. The items that were marked "Not measured" or "partly verified" in that version were measured on 2026-12-06 and are now documented in the sections below. The raw evidence is in [`docs/test-evidence/`](test-evidence/README.md).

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
| `npm audit` result of the frontend analyzed | Section 5 |
| Evidence folder linked | Header and sections 6 and 9 |
