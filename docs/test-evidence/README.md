# Sprint 3 Test Evidence

This folder holds the raw evidence behind the measurements in [`docs/Test_Report.md`](../Test_Report.md). Everything here was produced on a **local** setup (Firestore emulator, backend, frontend on the developer's machine). No live system or real user data was used.

## Files

| File | What it shows | Report section |
| :--- | :--- | :--- |
| [`qa_measure.mjs`](qa_measure.mjs) | The script that measured QM-01, QM-03 and NFR-C2 | NFR-P1, NFR-C1, NFR-C2 |
| [`qa_results.md`](qa_results.md) | Output of one complete run of the script (run `mxb39i8l`, 2026-12-06 00:13 UTC) | NFR-P1, NFR-C1, NFR-C2 |
| [`screenshots/`](screenshots/) | axe DevTools scans and Lighthouse runs (see below) | NFR-U1 / QM-07 |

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

Tool: Lighthouse in Chrome DevTools, Snapshot mode, Accessibility category only, local site at `http://localhost:5173`.

| Screenshot | Page | Result |
| :--- | :--- | :--- |
| `lighthouse-login.png` | `/login` | 18/18 audits passed |
| `lighthouse-student-1280px.png` | `/student`, device toolbar at 1280 px | 15/16 audits passed; failed audit "Document does not have a main landmark" |

At 1280 px the page does contain a rendered `<main>` element (checked in the console), so the reason for this failed audit at desktop width is not known. This is noted in [#134](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/134). The results for the Instructor and Student pages at 360 px are recorded in the same issue and in the Test Report.

![Lighthouse accessibility result for the login page: 18 of 18 audits passed](screenshots/lighthouse-login.png)

![Lighthouse accessibility result for the student page at 1280 px: 15 of 16 audits passed](screenshots/lighthouse-student-1280px.png)
