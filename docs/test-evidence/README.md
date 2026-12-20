# Test Evidence (Sprint 3 & Sprint 4)

This folder holds the raw evidence behind the measurements in [`docs/Test_Report.md`](../Test_Report.md). Most of it was produced on a **local** setup (Firestore emulator, backend, frontend on the developer's machine). The exception is the response-time measurement of the deployed system (`live_measure.mjs` and `live_results.md`, Sprint 4): it ran against the live deployment with read-only requests and one login, created or changed no data, and its result file contains only response times.

## Files

| File | What it shows | Report section |
| :--- | :--- | :--- |
| [`qa_measure.mjs`](qa_measure.mjs) | The script that measured QM-01, QM-03 and NFR-C2 | NFR-P1, NFR-C1, NFR-C2 |
| [`qa_results.md`](qa_results.md) | Output of one complete run of the script (run `mxb39i8l`, 2026-12-06 00:13 UTC) | NFR-P1, NFR-C1, NFR-C2 |
| [`check_nonexistent_instructor.mjs`](check_nonexistent_instructor.mjs) | Manual check for issue #133: `GET /availability` with a nonexistent instructor id returns 403 for students and instructors (output: `screenshots/check-nonexistent-instructor-output.png`) | Section 3.1 |
| [`live_measure.mjs`](live_measure.mjs) | The script that measured the response times of the deployed system (read-only, 30 requests per endpoint) | Section 6.3 |
| [`live_results.md`](live_results.md) | Output of the run of 2026-12-16 (17:52 UTC): first request 14,828 ms, warm medians and p95 per endpoint | Section 6.3 |
| [`screenshots/`](screenshots/) | axe DevTools scans, Lighthouse runs, and Docker recovery captures (see below) | NFR-U1 / QM-07, Deployment |
| [`docker-recovery-log.txt`](docker-recovery-log.txt) | Raw UTF-8 terminal log of the 4-phase Docker Compose startup, fault injection, zero-data-loss recovery, and idempotent re-seed run (commit `588fb59`, `2026-12-16` UTC) | Deployment Architecture §6 |

## How the script was run

1. Start the Firestore emulator in `backend` with `npm run emulator`.
2. In a second terminal set `FIRESTORE_EMULATOR_HOST=localhost:8080` and `FIREBASE_PROJECT_ID=demo-scheduling`, then run `npm run seed` and `npm start`.
3. Run `node qa_measure.mjs` (Node 22, no packages). It writes `qa_results.md`.

The backend code was the code of `develop` at `e69a5bc`. Later `develop` commits changed only `openapi.yaml` and `CONTRIBUTIONS.md`.

The emulator held 250 appointments and 250 slots at the end of the run. The script itself creates 200 of each (100 for QM-01, 100 for QM-03). The other 50 pairs come from earlier, aborted runs in the same emulator session; all 250 pairs are consistent (see NFR-C2 in `qa_results.md`).

## axe DevTools scans (NFR-U1 / QM-07)

Tool: axe DevTools browser extension (free version), axe-core 4.13.0, WCAG 2.1 AA. Local site at `http://localhost:5173`. The 360 px scan used the Chrome device toolbar at 360 px width. "Best Practices" was OFF unless the file name says otherwise.

| Screenshot | Page | Result |
| :--- | :--- | :--- |
| `axe-login.png` | `/login` | 0 issues |
| `axe-student.png` | `/student` | 0 issues |
| `axe-instructor.png` | `/instructor` | 0 issues |
| `axe-admin-users.png` | `/admin/users` | 0 issues |
| `axe-admin-pairings.png` | `/admin/pairings` | 0 issues |
| `axe-admin-pairings-best-practices-on.png` | `/admin/pairings`, Best Practices ON | 0 issues |
| `axe-control-injected-defects.png` | `/admin/pairings` with one image without alt text and one empty button added in the browser console | 3 issues (2 Critical, 1 Moderate) |
| `axe-student-360px-best-practices-on.png` | `/student` at 360 px width, Best Practices ON | 7 Moderate best-practice issues (no `main` landmark, no level-one heading, content outside landmarks) |

The control scan only proves that the scanner reports problems when they exist. The added elements existed only in the browser tab and were removed by reloading the page.

The 360 px finding is tracked in [#134](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/134).

### Screenshots

![axe DevTools on the login page: 0 issues](screenshots/axe-login.png)

![axe DevTools on the student page: 0 issues](screenshots/axe-student.png)

![axe DevTools on the instructor page: 0 issues](screenshots/axe-instructor.png)

![axe DevTools on the admin users page: 0 issues](screenshots/axe-admin-users.png)

![axe DevTools on the admin pairings page: 0 issues](screenshots/axe-admin-pairings.png)

![axe DevTools on the admin pairings page with Best Practices on: 0 issues](screenshots/axe-admin-pairings-best-practices-on.png)

![axe DevTools control scan with two defects added in the console: 3 issues, 2 critical](screenshots/axe-control-injected-defects.png)

![axe DevTools on the student page at 360 px width with Best Practices on: 7 moderate issues](screenshots/axe-student-360px-best-practices-on.png)

## Lighthouse runs (NFR-U1 / QM-07)

### Scores (Navigation mode)

Run on 2026-12-06 with Lighthouse in Chrome DevTools: Navigation mode, Desktop, Accessibility category only, "Clear storage" off (so the login is kept), local site at `http://localhost:5173`, window at 1280 px.

| Screenshot | Page | Accessibility score |
| :--- | :--- | :--- |
| `lighthouse-login-score.png` | `/login` | 100 |
| `lighthouse-student-1280px-score.png` | `/student` | 98 |
| `lighthouse-instructor-1280px-score.png` | `/instructor` | 98 |
| `lighthouse-admin-users-score.png` | `/admin/users` | 100 |
| `lighthouse-admin-pairings-score.png` | `/admin/pairings` | 100 |

The Student and Instructor pages also listed "Document does not have a main landmark" in the "Best practices" group of the Accessibility category. This was the defect of issue #134 (no `<main>` in the mobile layout, fixed in PR #140); the cause is explained in the Sprint 4 section below and in `docs/Test_Report.md`, section 7.

![Lighthouse accessibility score 100 for the login page](screenshots/lighthouse-login-score.png)

![Lighthouse accessibility score 98 for the student page](screenshots/lighthouse-student-1280px-score.png)

![Lighthouse accessibility score 98 for the instructor page](screenshots/lighthouse-instructor-1280px-score.png)

![Lighthouse accessibility score 100 for the admin users page](screenshots/lighthouse-admin-users-score.png)

![Lighthouse accessibility score 100 for the admin pairings page](screenshots/lighthouse-admin-pairings-score.png)

### Sprint 4: 360 px runs and root cause of the "main landmark" finding (#195)

Run on 2026-12-16, local setup (Firestore emulator, backend, frontend on `http://localhost:5173`), code of `develop` after PR #140. Lighthouse in Chrome DevTools: Navigation mode, Accessibility and Best Practices categories, "Clear storage" off. The 360 px runs used the Chrome device toolbar set to 360 x 800 and Lighthouse device "Mobile". The pages were empty (no slots, no appointments).

| Screenshot | Page | Accessibility | Best Practices |
| :--- | :--- | :--- | :--- |
| `lighthouse-360-student.png` | `/student` at 360 px | 100 | 100 |
| `lighthouse-360-instructor.png` | `/instructor` at 360 px | 100 | 100 |
| `lighthouse-student-old-code-landmark-fail.png` | `/student`, Desktop, with `StudentPage.jsx` of `bd02c3d` put back temporarily | 98 | 100 |

The last row is a root-cause experiment: it reproduces the Sprint 3 finding with the old page code (audit "Document does not have a main landmark" fails, failing element `html`). The change was made only in the working directory and was reverted; it is not part of the repository.

![Lighthouse at 360 px, student page: Accessibility 100, Best Practices 100](screenshots/lighthouse-360-student.png)

![Lighthouse at 360 px, instructor page: Accessibility 100, Best Practices 100](screenshots/lighthouse-360-instructor.png)

![Lighthouse with the old student page code: "Document does not have a main landmark" fails](screenshots/lighthouse-student-old-code-landmark-fail.png)

### Earlier Snapshot runs

Snapshot mode reports the number of passed audits instead of a score. These runs were made before the Navigation runs above.

| Screenshot | Page | Result |
| :--- | :--- | :--- |
| `lighthouse-login.png` | `/login` | 18/18 audits passed |
| `lighthouse-student-1280px.png` | `/student` at 1280 px | 15/16 audits passed; failed audit "Document does not have a main landmark" |

The results for the Instructor and Student pages at 360 px (Snapshot) are recorded in [#134](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/134) and in the Test Report.

![Lighthouse Snapshot result for the login page: 18 of 18 audits passed](screenshots/lighthouse-login.png)

![Lighthouse Snapshot result for the student page at 1280 px: 15 of 16 audits passed](screenshots/lighthouse-student-1280px.png)

## Check of the fix for issue #134

Run on 2026-12-07 on the branch of PR #140 (`fix/134-mobile-semantics`), local site, Student page in the narrow (mobile) layout, axe DevTools with Best Practices on and WCAG 2.1 AA: 0 issues. The same page had 7 Moderate issues before the fix (`axe-student-360px-best-practices-on.png`). The 403 messages in the browser console come from the demo student that has no assigned instructor, which is the expected behavior.

![axe DevTools on the student page in the mobile layout after the fix: 0 issues](screenshots/axe-student-mobile-after-fix-pr140.png)

After the merge of PR #140 the same check was repeated on `develop` at commit `96bc374` (2026-12-07): 0 issues.

![axe DevTools on the student page in the mobile layout on develop after the merge: 0 issues](screenshots/axe-student-mobile-develop-after-merge.png)

## Check for issue #133 (nonexistent instructor id)

Run on 2026-12-06 against the local backend with the script above. Both checks passed: the student request returned `403 INSTRUCTOR_NOT_ASSIGNED` and the instructor request returned `403 FORBIDDEN`.

![Terminal output of check_nonexistent_instructor.mjs: both checks passed with HTTP 403](screenshots/check-nonexistent-instructor-output.png)

## Sprint 4 Docker Compose Recovery & Idempotent Seed Evidence

Run on `2026-12-16` UTC against `develop` at commit `588fb59` using Docker Engine `29.10.2` and Docker Compose `v5.8.1`. The complete four-phase CLI transcript (clean startup + health probes, backend fault injection, recovery + persisted `Recovery Test <recovery@example.com>` API check, and idempotent `docker compose run --rm backend-seed` exiting with code `0`) is recorded in [`docker-recovery-log.txt`](docker-recovery-log.txt).

| Screenshot | Phase | Verified Result |
| :--- | :--- | :--- |
| `docker-fault-ui-error.png` | Phase 2 (`docker compose stop backend`) | Admin Pairings page displays `Cannot reach the server, please try again` without crashing |
| `docker-recovery-zero-dataloss.png` | Phase 3 (`docker compose start backend` + reload) | Pre-fault student `Recovery Test (recovery@example.com)` remains selectable in the Admin Pairings list (zero data loss) |

### Docker Recovery Screenshots

![Admin Pairings page gracefully showing Cannot reach the server, please try again while backend is stopped](screenshots/docker-fault-ui-error.png)

![Admin Pairings page after backend restart showing persisted Recovery Test student with zero data loss](screenshots/docker-recovery-zero-dataloss.png)
