# Individual Contributions & Traceability Report
## SENG 321 / BM 321 Software Engineering Project — Team 4

**Project Name:** Appointment and Class Scheduling System  
**Academic Semester:** Fall 2026  
**Institution:** Ankara Science University — Department of Computer Engineering  
**Releases:** [`sprint-1`](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/releases/tag/sprint-1) | [`sprint-2`](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/releases/tag/sprint-2) | [`sprint-3`](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/releases/tag/sprint-3) | [`sprint-4`](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/releases/tag/sprint-4)  

This document serves as the formal individual contributions record for **Team 4**, documenting each member's student information, assigned engineering roles, completed deliverables, and verifiable audit trails across GitHub Issues, Pull Requests, Commits, and Peer Reviews across **Sprint 1**, **Sprint 2**, **Sprint 3**, and **Sprint 4**.

---

# Part 0: Sprint 4 Individual Contributions (Final Submission)

## Sprint 4 Member Contribution Profiles

### 1. Ayşe Nida Yalçınkaya
- **Student ID:** 230204063
- **GitHub Username:** [@anykaya06-cloud](https://github.com/anykaya06-cloud)
- **Assigned Role (Sprint 4):** Scrum Master & Agile Process Coach
- **Primary Responsibilities:**
  - Planned Sprint 4 in [Issue #160](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/160) (agenda, task order, internal target date before the December 27 deadline) and posted the async stand-ups #1, #2 and #3 there.
  - Maintained the GitHub Project board: created the Sprint 4 milestone, completed the missing Sprint 1 (12 issues) and Sprint 2 (17 issues) milestones, and added a Priority field for the user stories and a board view for each sprint.
  - Authored the Sprint 4 RACI matrix in [`docs/RACI_Matrix.md`](docs/RACI_Matrix.md) for all 17 final deliverables.
  - Updated the [`README.md`](README.md): instructions for running all four test suites, the current CI checks, links to the Sprint 4 documents, and the Sprint 4 (Final) Submission section.
  - Wrote the Sprint 4 retrospective ([`docs/sprint-4-retrospective.md`](docs/sprint-4-retrospective.md)): deliverables, sprint numbers, impediments, and the status of the Sprint 3 action items.
  - Updated the UI/UX Specification ([`docs/UI_UX_Specification.md`](docs/UI_UX_Specification.md)) to `openapi.yaml` v0.4.0 with the "My Appointments" and "My Students" cards, their empty and error states, and screenshots.
  - Fixed the last three SonarQube Cloud findings (rule S9383, unhandled promise) in `LoginPage.jsx`, `AdminLayout.jsx` and `PageLayout.jsx`.
  - Reported a defect while reviewing PR #206: after a re-assignment, the student page showed the name of the previous instructor. It was fixed with two regression tests before the merge.
- **Assigned & Authored Issues (Sprint 4):**
  - [Issue #160](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/160): `[Scrum] Sprint 4 Planning (Final Submission)` (Author & Assignee)
  - [Issue #161](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/161): `[Scrum] Update RACI Matrix for Sprint 4` (Author & Assignee)
  - [Issue #213](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/213): `[Task]: Fix remaining SonarQube Cloud findings in the frontend` (Author & Assignee)
  - [Issue #215](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/215): `[Task]: Update UI/UX Specification for US-06 and US-07` (Author & Assignee)
  - [Issue #217](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/217): `[Scrum] Sprint 4 Retrospective and README update` (Author & Assignee)
  - [Issue #219](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/219): `[Task]: Add Sprint 4 section to CONTRIBUTIONS.md` (Author & Assignee)
  - [Issue #246](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/246): `[Task]: Final corrections in README, UI/UX Specification, RACI Matrix and CONTRIBUTIONS.md` (Author & Assignee)
- **Pull Requests (Sprint 4):**
  - [PR #162](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/162): `docs(raci): add Sprint 4 RACI matrix (#161)` (Merged)
  - [PR #214](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/214): `fix(frontend): resolve remaining SonarQube Cloud findings (#213)` (Merged)
  - [PR #216](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/216): `docs(ui-spec): add US-06 and US-07 screens (#215)` (Merged)
  - [PR #218](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/218): `docs(readme): add test commands and Sprint 4 document links (#217)` (Merged)
  - [PR #220](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/220): `docs(contributions): add Sprint 4 profile for Ayşe Nida Yalçınkaya (#219)` (Merged)
  - [PR #233](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/233): `docs(retro): add Sprint 4 retrospective and final submission section (#217)` (Merged)
  - [PR #247](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/247): `docs: final corrections in README, UI/UX Specification, RACI Matrix and CONTRIBUTIONS.md (#246)` (Merged)
- **Peer Review Activity (Sprint 4):** Formally reviewed and approved 17 pull requests across requirements, architecture, DevOps, frontend, QA and documentation: PR #168 (product backlog), PR #171 (`openapi.yaml` v0.4.0), PR #172 (architecture alignment), PR #174 (Sprint 2 release notes), PR #178 (SonarQube Cloud in CI), PR #188 (Vitest unit tests), PR #190 (emulator integration tests), PR #206 (US-06 and US-07 screens), PR #208 (US-06 and US-07 end-to-end tests), PR #210 (final test report), PR #212 (`QA_Strategy.md` update), PR #224 (contribution profile of Eren Okat), PR #232 (Sprint 4 release notes), PR #239 (acceptance result of US-06 and US-07 in the test report), PR #245 (contribution profile update of Eren Okat), PR #249 (Demo Scenario, SRS, `REQUIREMENTS.md` and system boundary alignment) and PR #254 (CI workflow name and `Git_Workflow.md` update).

### 2. Miraç Burak Esentürk
- **Student ID:** 230205001
- **GitHub Username:** [@mburakesenturk](https://github.com/mburakesenturk)
- **Assigned Role (Sprint 4):** Product Owner & Frontend Developer (`US-06` / `US-07` UI, Vitest Suites, SRS/Backlog/Demo Scenario & Final Release UAT)
- **Primary Responsibilities:**
  - Refined and synchronized the Product Backlog ([`docs/product-backlog.md`](docs/product-backlog.md), Issue `#167` / PR `#168`, Issue `#203` / PR `#204`, PR `#222`) and updated the Software Requirements Specification ([`docs/SRS.md`](docs/SRS.md)) to `openapi.yaml` (`v0.4.0`), adding `FR-10` (`US-06` `GET /appointments`) and `FR-11` (`US-07` `GET /assignments`), documenting the engineering rationale for deferring lesson credits to Future Work, and marking all 7 user stories (`US-01`–`US-07`, 29/29 SP) as `Done` with formal release acceptance sign-off for `v1.1.0` (`sprint-4`).
  - Authored the Sprint 4 Live Jury Demo Scenario ([`docs/Demo_Scenario.md`](docs/Demo_Scenario.md), Issue `#175` / PR `#176`, updated in PR `#222`) covering production (Vercel/Render) and local Docker environments, seed accounts, end-to-end live walkthrough (`US-01`–`US-07`) including two-window concurrent booking conflict (`409 SLOT_UNAVAILABLE`), Docker Compose fault-injection & zero-data-loss recovery (`docker compose start backend` and idempotent `backend-seed`), 6-member speaker flow, and jury Q&A defense notes; updated `US-06`/`US-07` steps after PR `#206` to run directly through the live React UI.
  - Implemented **US-06 (Task 6.3)** and **US-07 (Task 7.3)** frontend visibility features (Issue `#205` / PR `#206`):
    - **`frontend/src/pages/StudentPage.jsx`:** Integrated `GET /appointments`, added the **My Appointments** card (desktop and mobile with status badges, counts, empty and error states), rendered non-interactive own-booked slot indicators on the student calendar while keeping it visible when open slots are empty, refreshed appointments immediately after booking, and fixed the post-reassignment stale instructor name defect reported in peer review along with two regression tests.
    - **`frontend/src/pages/InstructorPage.jsx`:** Integrated `GET /appointments` and `GET /assignments`, displayed booking student name and email on `BOOKED` slots (desktop tooltips and mobile cards), added the **My Students** assigned-student list (desktop and mobile with count badge, loading, empty, and error states), and synchronized appointment refreshes on `409` delete conflicts.
  - Built Vitest + React Testing Library unit test suites (`frontend/src/pages/StudentPage.test.jsx` and `frontend/src/pages/InstructorPage.test.jsx`), bringing frontend tests to **111/111 passing** with **92.15% overall line coverage** (`InstructorPage.jsx` 92.74%, `StudentPage.jsx` 91.42%), and resolved SonarQube Cloud floating-promise findings in the updated pages (**Quality Gate Passed, A ratings**).
  - Executed live production **User Acceptance Testing (UAT)** for `US-06` and `US-07` on `https://seng321-scheduling.vercel.app` (verifying `/health/ready`, empty/populated **My Students**, empty/populated **My Appointments**, own-booked calendar indicator, `F5` persistence, instructor `Booked` student details, and post-reassignment instructor card behavior), documented 6 live-environment evidence screenshots, and issued formal Product Owner final release acceptance sign-off (`v1.1.0` / `sprint-4`) in [Issue #221](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/221).
- **Assigned & Authored Issues (Sprint 4):**
  - [Issue #167](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/167): `[Product Backlog]: Mark US-01..US-05 as Done and add Sprint 4 final scope` (Author & Assignee)
  - [Issue #175](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/175): `[Docs]: Write step-by-step live jury demo scenario (docs/Demo_Scenario.md)` (Author & Assignee)
  - [Issue #203](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/203): `Docs: Update product-backlog.md for completed Task (#180, #171)` (Author & Assignee)
  - [Issue #205](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/205): `feat(frontend): implement US-06 appointment visibility and US-07 assigned students UI (Tasks 6.3 & 7.3)` (Author & Assignee)
  - [Issue #221](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/221): `Sprint 4: User Story Acceptance Testing (US-06, US-07) & Final Release Sign-Off` (Author & Assignee)
  - [Issue #248](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/248): `Docs: Align Demo Scenario, SRS, REQUIREMENTS, and system-boundary with v0.4.0` (Author & Assignee)
  - [Issue #251](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/251): `Docs: Update CONTRIBUTIONS.md with Issue #248, PR #249, and PR #222 status` (Author & Assignee)
- **Pull Requests (Sprint 4):**
  - [PR #168](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/168): `docs: update product-backlog.md for Sprint 4 final scope (#167)` (Merged)
  - [PR #176](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/176): `docs: add Sprint 4 live jury demo scenario` (Merged)
  - [PR #204](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/204): `docs: sync US-06 and US-07 completed tasks (6.1, 6.2, 7.1, 7.2) in product backlog (#203)` (Merged)
  - [PR #206](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/206): `feat(frontend): implement US-06 appointment visibility and US-07 My Students UI (#205)` (Merged)
  - [PR #222](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/222): `docs: finalize Sprint 4 product backlog (US-06/US-07 Done), Demo Scenario UI flows, and PO contributions (#221)` (Merged)
  - [PR #249](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/249): `docs: align Demo Scenario, SRS, REQUIREMENTS, and system-boundary with v0.4.0` (Merged)
  - [PR #250](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/250): `docs(contributions): add #248, PR #249, and mark PR #222 merged` (Merged)
- **Peer Review Activity (Sprint 4):** Formally reviewed and approved [PR #186](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/186) and [PR #202](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/202) (and executed merge on PR #202). Also conducted Sprint 4 backlog/contract alignment checks and issued formal Product Owner live production UAT and final release acceptance sign-off across `US-01`–`US-07` (`#221`).

### 3. Eren Okat
- **Student ID:** 230204008
- **GitHub Username:** [@erenokt3](https://github.com/erenokt3)
- **Assigned Role (Sprint 4):** Lead Software Architect & Technical Lead
- **Primary Responsibilities:**
  - Upgraded the API contract [`openapi.yaml`](openapi.yaml) from `v0.3.0` to `v0.4.0` ([Issue #169](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/169) / [PR #171](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/171)): added `GET /appointments` (`US-06`, role-scoped for `STUDENT` and `INSTRUCTOR`) and `GET /assignments` (`US-07`, role-scoped for `INSTRUCTOR` and `ADMIN`), defined `AppointmentDetail` and `AssignmentDetail` schemas, added missing `400` error codes (`PAST_START_TIME`, `INVALID_TIME_RANGE`, `SLOT_OVERLAP`, `ROLE_MISMATCH`, `VALIDATION_ERROR`), and added the Render production URL under `servers`.
  - Aligned the architecture and design documentation with the deployed `v0.4.0` codebase ([Issue #170](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/170) / [PR #172](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/172)):
    - Updated [`docs/Architecture.md`](docs/Architecture.md) to remove the unused Ajv validator and Prism references from the runtime architecture and document the actual layered backend structure.
    - Updated [`docs/Deployment_Architecture.md`](docs/Deployment_Architecture.md) to reflect the live Vercel + Render + Cloud Firestore topology instead of the initial Firebase Hosting / Cloud Run draft.
    - Updated [`docs/UML_Diagrams.md`](docs/UML_Diagrams.md) to remove the Sprint 2 title tag, align sequence/domain diagrams with `v0.4.0`, and resolve outdated open points (`SLOT_IN_PAST` to `PAST_START_TIME`).
    - Consolidated the five-collection Firestore schema (`users`, `userEmails`, `assignments`, `availabilities`, `appointments`) and standardized the Prism mock server port to `4010` across documentation.
  - Led technical code reviews across Sprint 4 backend, quality, QA, and documentation PRs, including the `US-06`/`US-07` backend implementation, SonarQube Cloud fixes and technical debt report, and final documentation updates.
- **Assigned & Authored Issues (Sprint 4):**
  - [Issue #169](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/169): `[API Contract]: Upgrade openapi.yaml to v0.4.0 (US-06, US-07, 400 error codes, Render URL)` (Author & Assignee)
  - [Issue #170](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/170): `[Architecture]: Align C4, Deployment, UML, DB schema, and Prism port with v0.4.0` (Author & Assignee)
  - [Issue #223](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/223): `[Task]: Add Eren Okat Sprint 4 profile to CONTRIBUTIONS.md` (Author & Assignee)
  - [Issue #244](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/244): `[Task]: Fix Sprint 2 PR #84 status and update Sprint 4 reviews in CONTRIBUTIONS.md` (Author & Assignee)
- **Pull Requests (Sprint 4):**
  - [PR #171](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/171): `docs(openapi): upgrade contract to v0.4.0 with GET /appointments and GET /assignments (#169)` (Merged)
  - [PR #172](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/172): `docs(architecture): align C4, Deployment, UML, DB schema, and Prism port with v0.4.0 (#170)` (Merged)
  - [PR #224](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/224): `docs(contributions): add Sprint 4 profile for Eren Okat (#223)` (Merged)
  - [PR #245](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/245): `docs(contributions): mark Sprint 2 PR #84 as merged and update Sprint 4 reviews (#244)` (Merged)
- **Peer Review Activity (Sprint 4):** Formally reviewed and approved 19 pull requests across architecture, backend, security, quality, QA, and documentation: PR #162 (Sprint 4 RACI matrix), PR #164 (Playwright E2E tests), PR #166 (frontend `npm audit` fixes), PR #180 (`GET /appointments` and `GET /assignments` backend), PR #182 (SonarQube Cloud findings fixes), PR #194 (live response time measurements), PR #196 (360 px Lighthouse audit and `<main>` root cause), PR #198 (SonarQube & Technical Debt Report), PR #214 (remaining frontend SonarQube fixes), PR #216 (`UI_UX_Specification.md` update for US-06/US-07), PR #218 (`README.md` test commands and Sprint 4 links), PR #220 (`CONTRIBUTIONS.md` Sprint 4 section), PR #226 (Furkan's Sprint 4 profile), PR #233 (Sprint 4 retrospective and README final submission section), PR #235 (`API_Integration_Strategy.md` contract review log update), PR #237 (`SonarQube_Technical_Debt_Report.md` update), PR #241 (backend `npm audit` fixes), PR #243 (`UML_Diagrams.md` booking decision order), and PR #247 (final corrections in the README, UI/UX Specification and RACI Matrix).

### 4. Furkan Çelebi
- **Student ID:** 230204301
- **GitHub Username:** [@furkancelebi06](https://github.com/furkancelebi06)
- **Assigned Role (Sprint 4):** Implementation & Integration Engineer (Backend for `US-06` / `US-07`, SonarQube Fixes & Technical-Debt Report)
- **Primary Responsibilities:**
  - Implemented the two read-only endpoints from the `openapi.yaml` `v0.4.0` contract (Issue #179 / PR #180), without changing `POST /appointments` or its booking transaction:
    - **`GET /appointments` (`US-06`, `FR-10`):** students get only their own bookings, instructors get only bookings on their own slots, and `ADMIN` gets `403`. Optional `from` / `to` filters (ISO-8601 with offsets; a malformed or repeated value returns `400 VALIDATION_ERROR`) and results sorted by `startTime`. Each item is an `AppointmentDetail` with the instructor's and student's names and emails.
    - **`GET /assignments` (`US-07`, `FR-11`):** instructors get only their own students, `ADMIN` gets every active pairing, and `STUDENT` gets `403`. Each item is an `AssignmentDetail`, sorted by instructor name and then student name.
    - Added `appointmentRepository.listByAvailabilityIds` (Firestore `in` queries in chunks of 30, Firestore's limit), `assignmentRepository.list` / `listByInstructorId`, a shared `services/userLookup.js` that loads each referenced user once and never returns password hashes, and `validateAppointmentQuery` sharing the `from` / `to` check with `GET /availability`.
    - Added `api.listAppointments` and `api.listAssignments` to `frontend/src/api/client.js`, which Miraç's Screen 3 and Screen 4 panels use (PR #206).
    - Backend suite at 15 suites and 190 passing tests after the change, with 100% line coverage on the new services and repositories (`listAppointments.test.js`, `listAssignments.test.js` and the repository tests cover `200`, `400`, `401` and `403`).
  - Fixed all 8 open SonarQube Cloud findings in `backend/src` and `frontend/src` (Issue #181 / PR #182) without changing business logic or the contract:
    - **2 bugs** (floating promises, `javascript:S9383`) in `InstructorPage.jsx` and `AssignStudentPage.jsx`.
    - **1 vulnerability** (CORS injection, `jssecurity:S8348`): `Access-Control-Allow-Origin` is now read from the configured allowlist instead of echoing the request's `Origin`.
    - **5 code smells** (super-linear regex, `javascript:S8786`): replaced with linear helpers (`stripTrailingSlashes`, `isEmail`). Checked the new email check against the old regex with a 200k random-input comparison (0 mismatches) and moved the frontend check into a shared `frontend/src/utils/email.js` that follows the same rule as the backend.
    - Added 5 tests (email edge cases and `CORS_ORIGINS` parsing), bringing the backend to 195 passing tests.
  - Wrote the **SonarQube Fixes & Technical-Debt Report** ([`docs/SonarQube_Technical_Debt_Report.md`](docs/SonarQube_Technical_Debt_Report.md), Issue #197 / PR #198): analysis scope and Quality Gate setup, the `develop` baseline, how each finding was fixed, before/after metrics (findings 8 → 0, technical debt 1h 40min → 0min, ratings C/B/A → A/A/A, 100% coverage on new code) and the remaining technical debt with follow-ups. All numbers come from the SonarQube Cloud Web API.
  - Resolved the frontend `npm audit` findings (Issue #165 / PR #166): updated `cross-spawn` (critical) and `minimatch` (low) in `frontend/package-lock.json`, leaving `npm audit` at 0 vulnerabilities. Both are dev dependencies, so the production bundle was unaffected.
  - Fixed two race conditions in the availability endpoints (Issue #261 / PR #262), without changing `POST /appointments` or the contract:
    - **`DELETE /availability/{id}`:** the checks and the delete now run in one Firestore transaction, so a slot cannot be deleted while a student is booking it.
    - **`POST /availability`:** the overlap check and the insert now run in one Firestore transaction, so parallel requests cannot create overlapping slots.
    - Added `concurrentAvailability.int.test.js`, which covers both races and fails on the previous code. The integration suite is now at 4 suites and 40 passing tests.
- **Assigned & Authored Issues (Sprint 4):**
  - [Issue #165](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/165): `chore(frontend): resolve npm audit vulnerabilities` (Author & Assignee)
  - [Issue #179](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/179): `[Backend]: Implement GET /appointments (US-06) and GET /assignments (US-07) with client.js methods` (Author & Assignee)
  - [Issue #181](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/181): `[Code Quality]: Fix SonarQube Cloud findings in backend/src and frontend/src` (Author & Assignee)
  - [Issue #197](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/197): `[Task]: docs(quality): add SonarQube & Technical Debt Report for Sprint 4` (Author & Assignee)
  - [Issue #225](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/225): `[Task]: Add Furkan Çelebi Sprint 4 profile to CONTRIBUTIONS.md` (Author & Assignee)
  - [Issue #234](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/234): `[Task]: Mark the remaining contract review log items as resolved in API_Integration_Strategy.md` (Author & Assignee)
  - [Issue #236](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/236): `[Task]: Update the SonarQube & Technical Debt Report with PR #202 and PR #214` (Author & Assignee)
  - [Issue #240](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/240): `[Task]: Apply non-breaking npm audit fixes in the backend` (Author & Assignee)
  - [Issue #242](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/242): `[Task]: Add the past start time check to the booking decision order in UML_Diagrams.md` (Author & Assignee)
  - [Issue #261](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/261): `[Bug]: Slot deletion and slot creation are not safe against parallel requests` (Author & Assignee)
- **Pull Requests (Sprint 4):**
  - [PR #166](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/166): `chore(frontend): resolve npm audit vulnerabilities (#165)` (Merged)
  - [PR #180](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/180): `feat(api): implement GET /appointments (US-06) and GET /assignments (US-07) (#179)` (Merged)
  - [PR #182](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/182): `fix(quality): resolve SonarQube Cloud findings in backend and frontend` (Merged)
  - [PR #198](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/198): `docs(quality): add SonarQube & Technical Debt Report for Sprint 4 (#197)` (Merged)
  - [PR #226](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/226): `docs(contributions): add Sprint 4 profile for Furkan Çelebi (#225)` (Merged)
  - [PR #235](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/235): `docs(api): mark remaining contract review log items as resolved in v0.4.0 (#234)` (Merged)
  - [PR #237](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/237): `docs(sonar): update the technical debt report with PR #202, PR #214 and current metrics (#236)` (Merged)
  - [PR #241](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/241): `chore(deps): apply non-breaking npm audit fixes in backend (#240)` (Merged)
  - [PR #243](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/243): `docs(uml): add the past start time check to the booking decision order (#242)` (Merged)
  - [PR #262](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/262): `fix(availability): make slot creation and deletion safe against parallel requests (#261)` (Merged)
- **Peer Review Activity (Sprint 4):** Formally reviewed and approved 4 pull requests across CI/DevOps and documentation: PR #184 (SonarQube Cloud coverage exclusion until Vitest LCOV is added), PR #200 (Docker base images moved to AWS ECR Public), PR #222 (Sprint 4 product backlog, SRS, Demo Scenario and Product Owner final release sign-off) and PR #228 (NFR and quality measures update). For PR #222, checked the Demo Scenario UI labels against the frontend code and the test figures against `docs/Test_Report.md`.

### 5. Merve Öksüz
- **Student ID:** 230204051
- **GitHub Username:** [@MRVMerve](https://github.com/MRVMerve)
- **Assigned Role (Sprint 4):** QA & Test Automation Engineer (Playwright E2E, Vitest and Emulator Integration Tests, Live Measurements, Final Test Report & Quality Gate)
- **Primary Responsibilities:**
  - Wrote the Playwright end-to-end tests for the MVP flows (Issue #163 / PR #164) and extended them to the two new endpoints, `GET /appointments` (US-06) and `GET /assignments` (US-07) (Issue #207 / PR #208, 18 new tests in `e2e/tests/04-appointments-and-students.spec.js`). The full suite has 38 tests in 4 spec files; the Playwright E2E check passed on PR #208.
  - Added the first frontend unit tests: Vitest with React Testing Library and an LCOV report (Issue #187 / PR #188). The frontend now has 10 test files and 111 passing tests with 92.15% line coverage.
  - Added Jest integration tests that run the real Express application against the Firestore Emulator, so the booking transaction and the Firestore queries are tested too (Issue #189 / PR #190): 3 suites and 38 tests, later 4 suites and 40 tests (Issue #265 / PR #266).
  - Measured the deployed system with a read-only script that only sends `GET` requests and one login, with credentials read from environment variables only (Issue #193 / PR #194), and reported the results as measured, including the start-up time of the idle free-tier backend and the requests that did not meet the 200 ms target.
  - Ran Lighthouse at 360 px and documented the root cause of the `<main>` landmark finding (Issue #195 / PR #196); the Student and Instructor pages score 100 for accessibility.
  - Wrote the final Sprint 4 Integration and E2E Test Report ([`docs/Test_Report.md`](docs/Test_Report.md), Issue #209 / PR #210): backend 195 tests with 95.02% line coverage (after the re-run of Issue #265 / PR #266), the emulator, Vitest and Playwright results, the live measurements, `npm audit` for the frontend (0 vulnerabilities), and the release gate (QM-08 and QM-09 both 0). After the Scrum Master's reviews, corrected the report where a statement could not be proven (the audit status, the QM-08 definition and the CI re-run history).
  - Extended the traceability table of [`docs/QA_Strategy.md`](docs/QA_Strategy.md) to US-06 and US-07 and moved it to contract `v0.4.0` (Issue #211 / PR #212): 58 of 58 scenarios are verified, 57 by an automated test and 1 manually, and 44 of 44 status codes of `openapi.yaml` have a test scenario (QM-06).
  - Updated [`docs/NFR_Quality_Measures.md`](docs/NFR_Quality_Measures.md) to the final Sprint 4 state: test tools, role rules of the two new endpoints, US-06 and US-07 in the story-to-NFR table, and the scope notes (Issue #227 / PR #228).
  - Updated the CI workflow name in the Test Report to the real name of the pipeline (Issue #258 / PR #259), and re-ran the backend unit tests, the coverage and the emulator integration tests after the availability concurrency fix of PR #262 (Issue #265 / PR #266): 195 unit tests, 95.02% line coverage, 4 integration suites with 40 tests.
- **Assigned & Authored Issues (Sprint 4):**
  - [Issue #163](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/163): `[Task]: test(e2e): add Playwright end-to-end tests for the MVP flows` (Author & Assignee)
  - [Issue #187](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/187): `[Task]: test(frontend): add Vitest unit tests with LCOV coverage` (Author & Assignee)
  - [Issue #189](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/189): `[Task]: test(backend): add Firestore Emulator integration tests` (Author & Assignee)
  - [Issue #193](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/193): `[Task]: test(live): measure live system response times (Vercel/Render)` (Author & Assignee)
  - [Issue #195](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/195): `[Task]: test(a11y): Lighthouse 360 px mobile run and root cause of the "main landmark" finding` (Author & Assignee)
  - [Issue #207](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/207): `[Task]: test(e2e): cover US-06 and US-07 flows` (Author & Assignee)
  - [Issue #209](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/209): `[Task]: docs(qa): final Sprint 4 integration and E2E test report` (Author & Assignee)
  - [Issue #211](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/211): `docs(qa): extend QA_Strategy traceability table to US-06 and US-07` (Author & Assignee)
  - [Issue #227](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/227): `docs(qa): Update NFR and Quality Measures document for Sprint 4` (Author & Assignee)
  - [Issue #229](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/229): `docs(contributions): add Sprint 4 profile for Merve Öksüz` (Author & Assignee)
  - [Issue #238](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/238): `docs(qa): add US-06 and US-07 acceptance result to the Test Report` (Author & Assignee)
  - [Issue #258](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/258): `docs(qa): update the CI workflow name in the Test Report` (Author & Assignee)
  - [Issue #265](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/265): `docs(qa): update the Test Report for the availability concurrency fix (PR #262)` (Author & Assignee)
- **Pull Requests (Sprint 4):**
  - [PR #164](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/164): `test(e2e): add Playwright end-to-end tests for the MVP flows (#163)` (Merged)
  - [PR #188](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/188): `test(frontend): add Vitest unit tests with LCOV coverage (#187)` (Merged)
  - [PR #190](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/190): `test(backend): add Firestore Emulator integration tests (#189)` (Merged)
  - [PR #194](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/194): `test(live): add read-only live system response time measurement (#193)` (Merged)
  - [PR #196](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/196): `docs(a11y): add 360 px Lighthouse results and root cause of the main landmark finding (#195)` (Merged)
  - [PR #208](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/208): `test(e2e): cover US-06 and US-07 flows (#207)` (Merged)
  - [PR #210](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/210): `docs(qa): add final Sprint 4 integration and E2E test report (#209)` (Merged)
  - [PR #212](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/212): `docs(qa): extend QA_Strategy traceability table to US-06 and US-07 (#211)` (Merged)
  - [PR #228](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/228): `docs(qa): update NFR and quality measures for Sprint 4 (#227)` (Merged)
  - [PR #230](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/230): `docs(contributions): add Sprint 4 profile for Merve Öksüz (#229)` (Merged)
  - [PR #239](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/239): `docs(qa): add US-06 and US-07 acceptance result to the Test Report (#238)` (Merged)
  - [PR #259](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/259): `docs(qa): update the CI workflow name in the Test Report (#258)` (Merged)
  - [PR #266](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/266): `docs(qa): update the Test Report for the availability concurrency fix (#265)` (Merged)
- **Peer Review Activity (Sprint 4):** Formally reviewed and approved 6 pull requests: PR #192 (Docker Compose recovery and idempotent seed evidence), PR #202 (frontend Vitest coverage in SonarQube Cloud), PR #206 (US-06 and US-07 UI and tests), PR #257 (Sprint 4 release notes: release date, backend test count and checklist), PR #260 (Sprint 4 final release, `sprint-4` / v1.1.0) and PR #264 (Furkan's Sprint 4 profile update for the concurrency fix).

### 6. Şükrü Kağan Demir
- **Student ID:** 230201027
- **GitHub Username:** [@kagandemir03](https://github.com/kagandemir03)
- **Assigned Role (Sprint 4):** DevOps & CI/CD Infrastructure Engineer (SonarQube Cloud, Playwright E2E CI, Docker Hardening & Final Release)
- **Primary Responsibilities:**
  - Integrated SonarQube Cloud static code analysis into GitHub Actions (`.github/workflows/sonarcloud.yml`, `sonar-project.properties`) with backend Jest LCOV coverage ingestion (Issue #177 / PR #178), configured `develop` as a long-lived branch and temporarily scoped frontend coverage exclusions until Vitest LCOV was ready (Issue #183 / PR #184), and subsequently wired frontend Vitest LCOV reporting (`frontend/coverage/lcov.info`) into SonarQube Cloud with zero scanner warnings (Issue #201 / PR #202).
  - Automated end-to-end verification in CI by creating the Playwright E2E GitHub Actions workflow (`.github/workflows/e2e.yml`) executing against the isolated full-stack Docker Compose environment on pull requests and pushes (Issue #185 / PR #186).
  - Executed and archived clean-environment Docker Compose fault-recovery (`stop`/`start` backend without data loss) and idempotent `backend-seed` verification logs in [`docs/test-evidence/docker-recovery-log.txt`](docs/test-evidence/docker-recovery-log.txt) (Issue #191 / PR #192).
  - Resolved recurring CI `401 Unauthorized` / `429 Too Many Requests` Docker Hub pull failures by migrating all three container base images (`backend/Dockerfile`, `frontend/Dockerfile`, `docker/firebase-emulator/Dockerfile`) to official AWS ECR Public images (`public.ecr.aws/docker/library/node:22-alpine` and `public.ecr.aws/nginx/nginx-unprivileged:1.27-alpine`) (Issue #199 / PR #200).
  - Cleaned up Sprint 2 release notes metadata (Issue #173 / PR #174), authored the Sprint 4 Final Delivery Release Notes ([`docs/Sprint_4_Release_Notes.md`](docs/Sprint_4_Release_Notes.md)), synchronized Docker base image documentation in `docs/Architecture.md` and `backend/README.md` with AWS ECR Public, and managed repository hygiene ahead of the final `sprint-4` (`develop` -> `main`) release (Issue #231).
- **Assigned & Authored Issues (Sprint 4):**
  - [Issue #173](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/173): `[Docs]: Remove "Template" label from Sprint 2 Release Notes title` (Author & Assignee)
  - [Issue #177](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/177): `[CI/CD]: Integrate SonarQube Cloud static code analysis and Jest coverage reporting` (Author & Assignee)
  - [Issue #183](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/183): `[CI/CD]: Exclude frontend/src from SonarCloud coverage until Vitest LCOV is added` (Author & Assignee)
  - [Issue #185](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/185): `[CI/CD]: Add Playwright E2E GitHub Actions workflow against Docker Compose stack` (Author & Assignee)
  - [Issue #191](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/191): `docs: verify and archive Sprint 4 Docker Compose recovery and idempotent seed evidence` (Author & Assignee)
  - [Issue #199](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/199): `[Bug]: Playwright E2E and Docker workflows fail with Docker Hub 429/401 rate-limit errors` (Author & Assignee)
  - [Issue #201](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/201): `ci(sonar): integrate frontend Vitest LCOV coverage into SonarQube Cloud` (Author & Assignee)
  - [Issue #231](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/231): `docs: add Sprint 4 Release Notes, Kağan Sprint 4 profile, and sync ECR Public image refs` (Author & Assignee)
  - [Issue #252](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/252): `ci(docs): generalize ci.yml workflow name and add frontend coverage to Git_Workflow.md` (Author & Assignee)
- **Pull Requests (Sprint 4):**
  - [PR #174](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/174): `docs(release): remove Template label from Sprint 2 release notes title` (Merged)
  - [PR #178](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/178): `ci(sonar): integrate SonarQube Cloud static analysis with backend coverage` (Merged)
  - [PR #184](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/184): `ci(sonar): exclude frontend/src from coverage until Vitest LCOV is added` (Merged)
  - [PR #186](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/186): `ci(e2e): add Playwright E2E workflow against Docker Compose stack` (Merged)
  - [PR #192](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/192): `docs: add Sprint 4 Docker Compose recovery and idempotent seed evidence` (Merged)
  - [PR #200](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/200): `ci(docker): switch base images to official AWS ECR Public (#199)` (Merged)
  - [PR #202](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/202): `ci(sonar): integrate frontend Vitest LCOV coverage into SonarQube Cloud (#201)` (Merged)
  - [PR #232](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/232): `docs: add Sprint 4 Release Notes, Kağan Sprint 4 profile, and sync ECR Public image refs (#231)` (Merged)
  - [PR #254](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/254): `ci(docs): generalize ci.yml workflow name and add frontend coverage to Git_Workflow.md (#252)` (Merged)
- **Peer Review Activity (Sprint 4):** Formally reviewed and approved 4 pull requests across documentation and backlog governance: PR #176 (`docs/Demo_Scenario.md`), PR #204 (`docs/product-backlog.md` US-06/US-07 task sync), PR #230 (`CONTRIBUTIONS.md` Sprint 4 profile for Merve Öksüz) and PR #250 (`CONTRIBUTIONS.md` update for Miraç Burak Esentürk).

## Sprint 4 Contribution Summary Matrix

| Member | Student ID | Sprint 4 Role | Pull Requests Authored (Merged) | Issues Authored / Assigned | Key Sprint 4 Deliverables |
|:---|:---:|:---|:---:|:---:|:---|
| **Miraç Burak Esentürk** | 230205001 | Product Owner & Frontend | #168, #176, #204, #206, #222, #249, #250 | #167, #175, #203, #205, #221, #248, #251 | US-06 and US-07 screens with Vitest tests, `docs/product-backlog.md`, `docs/SRS.md`, `docs/Demo_Scenario.md`, live UAT of US-06 and US-07 |
| **Eren Okat** | 230204008 | Lead Software Architect | #171, #172, #224, #245 | #169, #170, #223, #244 | `openapi.yaml` (v0.4.0), `docs/Architecture.md`, `docs/Deployment_Architecture.md`, `docs/UML_Diagrams.md` and database schema alignment |
| **Furkan Çelebi** | 230204301 | Implementation & Integration | #166, #180, #182, #198, #226, #235, #237, #241, #243, #262 | #165, #179, #181, #197, #225, #234, #236, #240, #242, #261 | `GET /appointments` and `GET /assignments`, SonarQube Cloud fixes, `docs/SonarQube_Technical_Debt_Report.md`, `npm audit` fixes, transaction-safe availability endpoints |
| **Ayşe Nida Yalçınkaya** | 230204063 | Scrum Master & UI/UX | #162, #214, #216, #218, #220, #233, #247 | #160, #161, #213, #215, #217, #219, #246 | Sprint 4 planning, stand-ups and RACI matrix, `docs/UI_UX_Specification.md`, last three SonarQube Cloud fixes, `README.md`, `sprint-4-retrospective.md` |
| **Merve Öksüz** | 230204051 | QA & Test Automation | #164, #188, #190, #194, #196, #208, #210, #212, #228, #230, #239, #259, #266 | #163, #187, #189, #193, #195, #207, #209, #211, #227, #229, #238, #258, #265 | Playwright E2E, Vitest and Firestore Emulator integration tests, live measurements, final `docs/Test_Report.md`, `docs/QA_Strategy.md`, `docs/NFR_Quality_Measures.md` |
| **Şükrü Kağan Demir** | 230201027 | DevOps & CI/CD | #174, #178, #184, #186, #192, #200, #202, #232, #254 | #173, #177, #183, #185, #191, #199, #201, #231, #252 | SonarQube Cloud in CI, Playwright E2E workflow, Docker recovery evidence, AWS ECR Public base images, `docs/Sprint_4_Release_Notes.md` |

---

# Part 1: Sprint 3 Individual Contributions (MVP, CI/CD & Test Automation)

## Sprint 3 Member Contribution Profiles

### 1. Eren Okat
- **Student ID:** 230204008
- **GitHub Username:** [@erenokt3](https://github.com/erenokt3)
- **Assigned Role (Sprint 3):** Tech Lead & Core Engine Developer (Backend: Appointment Engine)
- **Primary Responsibilities:**
  - Implemented **US-03 (#21)**: Instructor calendar availability management (`POST /availability`, `GET /availability` instructor view, and `DELETE /availability/{id}`).
  - Implemented **US-05 (#23)**: Student appointment booking with concurrency prevention (`POST /appointments`, Firestore transactional check-and-set, atomic slot locking, past-slot rejection `400 PAST_START_TIME`, and `409 Conflict: SLOT_UNAVAILABLE`).
  - Developed in-memory repository stand-ins (`memoryAvailabilityRepository.js`, `memoryAppointmentRepository.js`) enabling decoupled, sub-second test execution without emulator lock overhead.
  - Implemented high-concurrency race condition and stress tests (2-way and 5-way concurrent booking) verifying deterministic mutual exclusion (exactly one `201 Created` and all competing requests receiving `409 Conflict`).
  - Resolved a time-dependent CI failure (**Issue #112 / PR #113**) by migrating all hardcoded test timestamps across `appointmentRepository.test.js`, `availability.test.js`, and `availabilityRepository.test.js` to dynamic relative dates.
  - Made the architectural decision on **Issue #133** (Option B: retain `403 INSTRUCTOR_NOT_ASSIGNED` for unassigned and nonexistent instructor IDs to prevent user enumeration) and clarified the `GET /availability` contract in `openapi.yaml` (**PR #135**).
  - Added frontend API client method `bookAppointment` in `frontend/src/api/client.js`.
  - Acted as primary technical reviewer across backend, frontend, QA, and documentation PRs in Sprint 3, enforcing Git-Flow targeting, CI green gates, and code quality standards.
- **Assigned & Authored Issues (Sprint 3):**
  - [Issue #21](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/21): `US-03: Instructor calendar availability management` (Assignee)
  - [Issue #23](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/23): `US-05: Student appointment booking with concurrency prevention` (Assignee)
  - [Issue #112](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/112): `[Bug]: Hardcoded test timestamps cause backend CI failures (PAST_START_TIME)` (Author & Assignee)
  - [Issue #127](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/127): `[Task]: Update Eren Okat Sprint 3 profile in CONTRIBUTIONS.md` (Author & Assignee)
  - [Issue #148](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/148): `[Task]: Final Sprint 3 contributions update for Eren Okat` (Author & Assignee)
- **Pull Requests (Sprint 3):**
  - [PR #98](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/98): `feat(backend): implement instructor availability management (#21)` (Merged)
  - [PR #102](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/102): `feat(backend): student appointment booking with concurrency prevention (#23)` (Merged)
  - [PR #113](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/113): `fix(backend): replace hardcoded test timestamps with dynamic dates (#112)` (Merged)
  - [PR #128](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/128): `docs(contributions): update Eren Okat Sprint 3 profile (#127)` (Merged)
  - [PR #135](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/135): `docs(openapi): clarify 403 anti-enumeration behavior on GET /availability (#133)` (Merged)
- **Peer Review Activity (Sprint 3):** Formally reviewed and approved 13 pull requests across backend, frontend, QA, and documentation: PR #93 (US-01: Auth & Users), PR #97 (CORS & API Client), PR #101 (US-04: Student Availability), PR #103 (Furkan's Sprint 3 contributions), PR #104 (Screen 1: Login), PR #106 (Screen 2: Admin), PR #115 (README `CONTRIBUTIONS.md` link), PR #126 (Nida's Sprint 3 contributions), PR #132 (Sprint 3 test report), PR #136 (`QA_Strategy.md` 403 alignment), PR #138 (Sprint 3 test evidence folder), PR #146 (Nida's final Sprint 3 contributions update), and PR #147 (Sprint 3 retrospective). Also assisted with PR #95 re-targeting to `develop` for US-02.

### 2. Furkan Çelebi
- **Student ID:** 230204301
- **GitHub Username:** [@furkancelebi06](https://github.com/furkancelebi06)
- **Assigned Role (Sprint 3):** Implementation & Integration Engineer (Backend Core: Auth, Users, Assignments & Seed Script)
- **Primary Responsibilities:**
  - Implemented **US-01 (#19)**: `POST /auth/login` (bcrypt password verification, signed JWT with `token`, `userId`, `name`, `role`) and admin user management (`POST /users`, `GET /users?role=`), with mandatory password validation, case-insensitive unique emails (`409 EMAIL_ALREADY_EXISTS`), and password hashes never returned (NFR-S4).
  - Designed the race-safe email uniqueness index (`userEmails/{sha256(email)}`, written with the user in one batch `create()`) after the Firestore emulator showed that a query inside a transaction caused lock timeouts. Verified with 10 concurrent duplicate requests (one `201`, nine `409`) and updated `docs/UML_Diagrams.md` §5.2.
  - Implemented **US-02 (#20)**: `POST /assignments`, with one active instructor per student (`assignments/{studentId}`), `404 RESOURCE_NOT_FOUND` for unknown users, `400 ROLE_MISMATCH`, and `assignedBy` taken from the JWT (ADR-04).
  - Implemented **US-04 (#22)**: student view of `GET /availability`. The assigned instructor is resolved from the JWT, only future `AVAILABLE` slots are returned (with `from`/`to` filters), and `403 INSTRUCTOR_NOT_ASSIGNED` is returned when no instructor is assigned.
  - Added the service and repository layers (`validation/`, `services/`, `repositories/`) and dependency injection through `createApp({ ... })`, so the whole suite runs without Firebase. Added in-memory stand-ins (`memoryUserRepository.js`, `memoryAssignmentRepository.js`).
  - Built the `npm run seed` script (first admin plus demo instructor and student, idempotent, required admin credentials in production) and added `scripts/` to the backend Docker image.
  - Integration: added CORS (`CORS_ORIGINS`) to the backend and the frontend API client `frontend/src/api/client.js` (`VITE_API_BASE_URL`, Bearer token, `ApiError` with `status`/`code`). Updated `docs/API_Integration_Strategy.md` (environments; Prism mock on port 4010).
  - Wrote 80 automated tests across `users`, `assignments`, `studentAvailability`, `cors`, `seed`, `userRepository` and `assignmentRepository` test files, and ran manual end-to-end checks against the Firestore emulator for each feature.
- **Assigned & Authored Issues (Sprint 3):**
  - [Issue #19](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/19): `US-01: Admin user management (Add Instructors and Students)` (Assignee)
  - [Issue #20](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/20): `US-02: Admin student-instructor pairing and authorization` (Assignee)
  - [Issue #22](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/22): `US-04: Student viewing assigned instructor availability` (Assignee)
  - [Issue #150](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/150): `[Task]: Final Sprint 3 contributions update for Furkan Çelebi` (Author & Assignee)
- **Pull Requests (Sprint 3):**
  - [PR #93](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/93): `feat(backend): implement login and admin user management (#19)` (Merged)
  - [PR #95](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/95): `feat(backend): implement student-instructor assignment (#20)` (Merged; re-opened by Eren against `develop` after the stacked [PR #94](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/94) was auto-closed)
  - [PR #97](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/97): `feat: connect frontend to the backend (CORS + API client)` (Merged)
  - [PR #101](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/101): `feat(backend): student view of assigned instructor availability (#22)` (Merged)
  - [PR #103](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/103): `docs(contributions): add Furkan's Sprint 3 contributions` (Merged)
- **Peer Review Activity (Sprint 3):** Formally reviewed and approved 8 pull requests across backend, frontend, DevOps, and documentation: PR #95 (US-02: Assignments, re-opened by Eren against `develop`), PR #102 (US-05: Appointment booking), PR #109 (Screen 3: Instructor availability), PR #111 (docker-compose and frontend Dockerfile), PR #113 (dynamic test timestamps), PR #120 (UI/UX Specification error messages), PR #124 (pointer cursor on clickable buttons), and PR #135 (`openapi.yaml` 403 clarification for #133). For PR #102, verified the booking transaction against the Firestore emulator: 10 concurrent bookings of the same slot over 3 rounds, exactly one `201` and nine `409` each round. For PR #135, confirmed against `availabilityService.js` and `api.routes.js` that `GET /availability` never returns `404` (students get `403 INSTRUCTOR_NOT_ASSIGNED` for any instructor ID other than their assigned one, including nonexistent IDs), so the Option B decision needed no backend change.

### 3. Ayşe Nida Yalçınkaya
- **Student ID:** 230204063
- **GitHub Username:** [@anykaya06-cloud](https://github.com/anykaya06-cloud)
- **Assigned Role (Sprint 3):** Scrum Master & Frontend Developer (Frontend Skeleton, Screens 1–2)
- **Primary Responsibilities:**
  - Ran Sprint 3 planning and tracking: created the Sprint 3 board, milestone and planning issue ([Issue #86](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/86)), and posted the async stand-ups (Stand-up #1 to #4) as comments on #86.
  - Facilitated the Sprint 3 retrospective ([`docs/sprint-3-retrospective.md`](docs/sprint-3-retrospective.md)): Sprint 3 deliverables, sprint metrics, successes, areas for improvement, status of the Sprint 2 action items and action items for the next sprint.
  - Authored the Sprint 3 RACI Matrix in [`docs/RACI_Matrix.md`](docs/RACI_Matrix.md), assigning R/A roles for all 15 Sprint 3 deliverables.
  - Built the frontend skeleton ([`frontend/`](frontend/)): React 19, Vite, Tailwind CSS v4, React Router v7 and ESLint, with a `PageLayout` and role-based `ProtectedRoute`.
  - Implemented **Screen 1 – Login** (Figma 1a/1b/1c): `POST /auth/login` through the shared API client, role-based redirect (`ADMIN` → `/admin`, `INSTRUCTOR` → `/instructor`, `STUDENT` → `/student`), session kept in `sessionStorage` across refresh, and error states for `400`, `401` and network failure.
  - Implemented **Screen 2 – Admin** (Figma 2a/2b/2c): create user (`POST /users`, with `409` duplicate email shown on the field) and assign a student to an instructor (`GET /users?role=` dropdowns, `POST /assignments`, with `404` and `400 ROLE_MISMATCH` messages).
  - Added `callApi` to the auth provider, so any `401` (expired or invalid token) logs the user out and returns them to the login page. Screens 3 and 4 reuse it.
  - Aligned the UI/UX Specification (§6) error messages for `403 INSTRUCTOR_NOT_ASSIGNED` and `409 SLOT_UNAVAILABLE` with Figma and the implemented Screen 4.
  - Fixed the missing pointer cursor on buttons across all four screens (Tailwind CSS v4 no longer sets it by default) with one base rule in `frontend/src/index.css`.
  - Added the link to `CONTRIBUTIONS.md` in the project [`README.md`](README.md).
- **Assigned & Authored Issues (Sprint 3):**
  - [Issue #86](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/86): `[Scrum] Sprint 3 Planning Meeting` (Author & Assignee)
  - [Issue #87](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/87): `[Scrum] Update RACI Matrix for Sprint 3` (Author & Assignee)
  - [Issue #89](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/89): `[Task]: Frontend skeleton (React + Vite + Tailwind)` (Author & Assignee)
  - [Issue #100](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/100): `[Task]: Screen 1 – Login (1a/1b/1c) connected to POST /auth/login` (Author & Assignee)
  - [Issue #105](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/105): `[Task]: Screen 2 – Admin: create user (2a/2c) and assign student (2b)` (Author & Assignee)
  - [Issue #114](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/114): `[Task]: Add CONTRIBUTIONS.md link to README` (Author & Assignee)
  - [Issue #119](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/119): `[Task]: Align UI/UX Specification error messages with Figma and Screen 4` (Author & Assignee)
  - [Issue #123](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/123): `[Task]: Show pointer cursor on clickable buttons across all screens` (Author & Assignee)
  - [Issue #125](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/125): `[Task]: Add Sprint 3 contributions for Ayşe Nida Yalçınkaya to CONTRIBUTIONS.md` (Author & Assignee)
  - [Issue #144](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/144): `[Task]: Final Sprint 3 contributions update for Ayşe Nida Yalçınkaya` (Author & Assignee)
  - [Issue #145](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/145): `[Scrum] Sprint 3 Retrospective` (Author & Assignee)
- **Pull Requests (Sprint 3):**
  - [PR #88](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/88): `docs(raci): Add Sprint 3 responsibility matrix` (Merged)
  - [PR #90](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/90): `feat(frontend): Add React + Vite + Tailwind skeleton` (Merged)
  - [PR #104](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/104): `feat(frontend): Screen 1 – Login with role-based routing (#100)` (Merged)
  - [PR #106](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/106): `feat(frontend): Screen 2 – Admin: create user and assign student (#105)` (Merged)
  - [PR #115](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/115): `docs(readme): add link to CONTRIBUTIONS.md (#114)` (Merged)
  - [PR #120](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/120): `docs(ui-spec): align error messages with Figma and Screen 4 (#119)` (Merged)
  - [PR #124](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/124): `fix(frontend): show pointer cursor on clickable buttons (#123)` (Merged)
  - [PR #126](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/126): `docs(contributions): add Sprint 3 profile for Ayşe Nida Yalçınkaya (#125)` (Merged)
- **Peer Review Activity (Sprint 3):** Formally reviewed and approved PR #92 (Jest coverage threshold), PR #96 (CI pipeline), PR #98 (US-03: Instructor availability), PR #121 (README live deployment URLs), PR #128 (Eren's Sprint 3 contributions update) and PR #132 (Sprint 3 test report).

### 4. Şükrü Kağan Demir
- **Student ID:** 230201027
- **GitHub Username:** [@kagandemir03](https://github.com/kagandemir03)
- **Assigned Role (Sprint 3):** DevOps & CI/CD Infrastructure Engineer
- **Primary Responsibilities:**
  - Configured the Sprint 3 CI automation pipeline (**Issue #99 / PR #96**), enforcing backend Jest test coverage gates and automated frontend Vite production build validation on pull requests.
  - Implemented one-command containerized local orchestration (**Issue #110 / PR #111**) by adding `docker-compose.yml` and `frontend/Dockerfile` (with Nginx SPA fallback routing), enabling zero-configuration full-stack startup.
  - Provisioned and connected the full-stack live production environment across **Vercel** (`https://seng321-scheduling.vercel.app`), **Render** (`https://appointment-and-class-scheduling-system.onrender.com`), and **Cloud Firestore**, linked to `develop` for continuous deployment.
  - Executed production security hardening: locked backend `CORS_ORIGINS` strictly to the production Vercel origin, seeded the live Firestore admin account via Firebase Admin SDK, permanently purged local service account `.json` credentials post-deployment, and enabled TOTP 2FA on both Vercel and Render accounts.
  - Resolved production `404: NOT_FOUND` errors on nested React Router reloads (`F5`) (**Issue #117 / PR #116**) by implementing catch-all SPA fallback rewrites in `frontend/vercel.json`.
  - Documented live production URLs, Render free-tier cold-start behavior (~50s wake-up delay after 15 minutes of inactivity), and expected API root `404` (`ROUTE_NOT_FOUND`) runtime behavior in `README.md` (**Issue #122 / PR #121**).
- **Assigned & Authored Issues (Sprint 3):**
  - [Issue #99](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/99): `CI: Add Backend Test Coverage and Frontend Build Pipeline` (Author & Assignee)
  - [Issue #110](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/110): `DevOps: Add docker-compose.yml and Frontend Dockerfile for One-Command Startup` (Author & Assignee)
  - [Issue #117](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/117): `[Task]: Fix 404 NOT_FOUND on nested route reload in Vercel production deployment` (Author & Assignee)
  - [Issue #122](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/122): `Document live production deployment URLs and runtime notes in README.md` (Author & Assignee)
- **Pull Requests (Sprint 3):**
  - [PR #96](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/96): `CI: Add Backend Test Coverage and Frontend Build Pipeline` (Merged)
  - [PR #111](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/111): `DevOps: Add docker-compose.yml and Frontend Dockerfile for One-Command Startup` (Merged)
  - [PR #116](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/116): `chore(frontend): add vercel.json for SPA fallback routing` (Merged)
  - [PR #121](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/121): `docs(readme): add live production deployment URLs and runtime notes` (Merged)
- **Peer Review Activity (Sprint 3):** Formally reviewed and approved PR #118 (Screen 4: StudentPage booking).


### 5. Miraç Burak Esentürk
- **Student ID:** 230205001
- **GitHub Username:** [@mburakesenturk](https://github.com/mburakesenturk)
- **Assigned Role (Sprint 3):** Product Owner & Frontend Developer (Screens 3–4 & User Acceptance Testing)
- **Primary Responsibilities:**
  - Implemented **Screen 3 – Instructor Availability Management** (`frontend/src/pages/InstructorPage.jsx`, Issue #107 / PR #109) covering FR-05 (add slot), FR-06 (delete unbooked slot), and FR-07 (view availability): connected `GET /availability`, `POST /availability`, and `DELETE /availability/{id}` through the shared `callApi` auth client; built the desktop weekly time-grid calendar (Mon–Fri default, automatically expanding to Mon–Sun when weekend slots exist, with dynamic hour bounds and `Available` vs. `Booked` states), the mobile monthly calendar view with daily slot cards and collapsible add form, client-side date/time validation, `BOOKED` slot deletion protection, and full API error handling (`400`, `403`, `404`, `409`, and network errors).
  - Implemented **Screen 4 – Student Appointment Booking** (`frontend/src/pages/StudentPage.jsx`, Issue #108 / PR #118) covering US-04 and US-05: connected `GET /availability` and `POST /appointments` via `callApi`; built the desktop weekly availability grid with interactive slot selection (`aria-pressed`), selected-slot confirmation bar, and automatic week/date focus on the first available slot; built the mobile monthly calendar with highlighted available dates and direct slot booking; and handled unassigned students (`403 INSTRUCTOR_NOT_ASSIGNED`), empty availability states, concurrent booking conflicts (`409 SLOT_UNAVAILABLE` with automatic calendar refresh), `400 PAST_START_TIME`, and `404` responses.
  - Resolved mobile accessibility and semantic landmark gaps (**Issue #134 / PR #140**) by adding `<main>` and `<h1>` elements to the mobile (`lg:hidden`) layouts in `frontend/src/pages/InstructorPage.jsx` and `frontend/src/pages/StudentPage.jsx`.
  - Refined **US-03 (#21)** acceptance criteria by aligning its Gherkin scenarios with the implemented instructor availability lifecycle (`AVAILABLE` slot creation, unbooked deletion, past/overlap rejection, and `BOOKED` deletion lock).
  - Executed end-to-end **User Acceptance Testing (UAT)** for all Sprint 3 User Stories (**US-01 (#19)** through **US-05 (#23)**) on the live production deployment (`https://seng321-scheduling.vercel.app`), validating JWT login, Admin user creation and duplicate email rejection (`409`), 1-to-1 student-instructor pairing, instructor slot creation/deletion and `BOOKED` protection, unassigned student blocking (`403`), atomic booking, two-student concurrent booking conflict resolution (`409 Conflict` across parallel sessions), role-based route protection (`/admin`), and nested-route SPA reloads (`F5`).
  - Documented full UAT results with 8 live-environment evidence screenshots and issued formal Product Owner sign-off in [Issue #139](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/139).
- **Assigned & Authored Issues (Sprint 3):**
  - [Issue #107](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/107): Implement Screen 3 – Instructor availability management (`InstructorPage.jsx`) (Author & Assignee)
  - [Issue #108](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/108): Implement Screen 4 – Student appointment booking (`StudentPage.jsx`) (Author & Assignee)
  - [Issue #134](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/134): Add semantic `<main>` and `<h1>` landmarks to mobile views in `InstructorPage.jsx` and `StudentPage.jsx` (Assignee)
  - [Issue #139](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/139): `Sprint 3: User Story Acceptance Testing (US-01..US-05)` (Author & Assignee)
- **Pull Requests (Sprint 3):**
  - [PR #109](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/109): Implement Screen 3 – Instructor availability screen (`#107`) (Merged)
  - [PR #118](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/118): Implement Screen 4 – Student appointment booking screen (`#108`) (Merged)
  - [PR #140](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/140): `fix: add <main> and <h1> to mobile views (#134)`
- **Peer Review Activity (Sprint 3):** Formally reviewed and approved PR #88 (`docs(raci): Add Sprint 3 responsibility matrix`) and PR #116 (`chore(frontend): add vercel.json for SPA fallback routing`). Also conducted live production UAT verification and formal Product Owner sign-off across all Sprint 3 user stories (#19–#23) in Issue #139.

### 6. Merve Öksüz
- **Student ID:** 230204051
- **GitHub Username:** [@MRVMerve](https://github.com/MRVMerve)
- **Assigned Role (Sprint 3):** QA & Test Automation Engineer
- **Primary Responsibilities:**
  - **Coverage gate:** added a 50% Jest coverage threshold for the backend (**Issue #91 / PR #92**), enforced in CI through the Sprint 3 pipeline (`src/server.js` is excluded from coverage).
  - **Test report:** authored the final Sprint 3 Test Report ([`docs/Test_Report.md`](docs/Test_Report.md), **Issue #131 / PR #132**) with 13 backend Jest suites and 157 passing tests, and coverage of 93.83% statements / 88.44% branches / 92.52% functions / 94.18% lines.
  - **Traceability:** checked the user-story test scenarios against [`docs/QA_Strategy.md`](docs/QA_Strategy.md): 47 of 47 scenarios verified (46 automated and 1 manual).
  - **CI/CD results:** recorded the CI result of the tested commit and the release-readiness gate (QM-08 merged PRs with red CI = 0, QM-09 open Critical defects = 0, both measured on 2026-12-07).
  - **Performance and concurrency:** measured p95 response time of 63.9 ms over 450 requests (QM-01) and 100 of 100 concurrent requests handled correctly (QM-03) on the local system.
  - **Booking time:** timed the booking flow with three testers (QM-02) and documented how the measurement was done and its limits.
  - **Accessibility:** checked the five main screens with axe DevTools (0 issues on all five) and Lighthouse (accessibility scores of 98 to 100 at 1280 px), and documented the limits of each measurement.
  - **Dependency audit:** analyzed the `npm audit` results (only development-time dependencies affected) and counted status-code traceability (37 status codes, 100%, QM-06).
  - **Evidence:** collected the raw evidence in [`docs/test-evidence/`](docs/test-evidence/) (**Issue #137 / PR #138**): the measurement script, the nonexistent-instructor check script, the results file and the screenshots, so every number in the report can be reproduced.
  - **Defect 1:** found that `GET /availability` returns `403` instead of the documented `404` for a nonexistent instructor (**Issue #133**). It was resolved by recording the `403` anti-enumeration decision in `openapi.yaml` (PR #135) and aligning the US-04 row of `docs/QA_Strategy.md` (**PR #136**).
  - **Defect 2:** found the missing `<main>` landmark in the narrow layout of the Instructor and Student screens (**Issue #134**), fixed in PR #140 and re-verified with axe DevTools on `develop`.
  - **Defect register:** recorded all three Sprint 3 defects in the report with severity from the scale in [`docs/NFR_Quality_Measures.md`](docs/NFR_Quality_Measures.md): Issue #112 (Major, fixed in PR #113), Issue #133 (Minor) and Issue #134 (Minor).
  - **Frontend checks:** documented that the frontend has no unit tests in Sprint 3 and is checked in CI by ESLint and a production build.
  - **Known limitations:** listed what was not measured (the deployed system, a Lighthouse score at 360 px) as "Not measured" instead of reporting results that were not verified.
- **Assigned & Authored Issues (Sprint 3):**
  - [Issue #91](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/91): `[QA]: Add Jest coverage threshold (>=50%)` (Author & Assignee)
  - [Issue #131](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/131): `[QA]: Write Sprint 3 Test Report (docs/Test_Report.md)` (Author & Assignee)
  - [Issue #133](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/133): `[Bug]: GET /availability returns 403 instead of 404 for a nonexistent instructor` (Author & Assignee)
  - [Issue #134](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/134): `[Bug]: Missing <main> landmark in the narrow (< 1024 px) layout of the Instructor and Student screens` (Author & Assignee)
  - [Issue #137](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/137): `[Task]: docs(qa): add Sprint 3 test evidence folder (docs/test-evidence)` (Author & Assignee)
- **Pull Requests (Sprint 3):**
  - [PR #92](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/92): `test(backend): add 50% Jest coverage threshold (#91)` (Merged)
  - [PR #132](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/132): `docs(qa): add Sprint 3 test report (#131)` (Merged)
  - [PR #136](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/136): `docs(qa): align US-04 nonexistent instructor row with 403 decision (#133)` (Merged)
  - [PR #138](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/138): `docs(qa): add Sprint 3 test evidence folder (#137)` (Merged)
- **Peer Review Activity (Sprint 3):** Formally reviewed and approved PR #90 (`feat(frontend): Add React + Vite + Tailwind skeleton`), PR #130 (`docs(contributions): add Sprint 3 DevOps profile and reconcile Sprint 1-2 PR records`), PR #135 (`docs(openapi): clarify 403 anti-enumeration behavior on GET /availability (#133)`), PR #140 (`fix: add <main> and <h1> to mobile views (#134)`) and PR #141 (`docs: add Sprint 3 contribution profile for Miraç Burak Esentürk`).

## Sprint 3 Contribution Summary Matrix

| Member | Student ID | Sprint 3 Role | Pull Requests Authored (Merged) | Issues Authored / Assigned | Key Sprint 3 Deliverables |
|:---|:---:|:---|:---:|:---:|:---|
| **Miraç Burak Esentürk** | 230205001 | Product Owner & Frontend (Screens 3–4) | #109, #118, #140, #141 | #107, #108, #134, #139 | Screen 3 (`InstructorPage.jsx`), Screen 4 (`StudentPage.jsx`), mobile landmark fix, live UAT and sign-off of US-01..US-05 |
| **Eren Okat** | 230204008 | Tech Lead & Booking Engine | #98, #102, #113, #128, #135, #149<br/>*(also opened #95 with Furkan's work)* | #21, #23, #112, #127, #148 | US-03 availability endpoints, US-05 booking transaction and concurrency tests, CI timestamp fix, `403` anti-enumeration decision in `openapi.yaml` |
| **Furkan Çelebi** | 230204301 | Implementation & Integration (Backend Core) | #93, #95, #97, #101, #103, #151<br/>*(#95 replaced #94)* | #19, #20, #22, #150 | US-01 login and user management, US-02 assignments, US-04 student availability, seed script, CORS and frontend API client |
| **Ayşe Nida Yalçınkaya** | 230204063 | Scrum Master & Frontend (Screens 1–2) | #88, #90, #104, #106, #115, #120, #124, #126, #146, #147, #153 | #86, #87, #89, #100, #105, #114, #119, #123, #125, #144, #145, #152 | Frontend skeleton, Screen 1 (Login), Screen 2 (Admin), Sprint 3 planning and RACI matrix, `sprint-3-retrospective.md` |
| **Merve Öksüz** | 230204051 | QA & Test Automation | #92, #132, #136, #138, #143 | #91, #131, #133, #134, #137, #142 | 50% Jest coverage threshold, Sprint 3 `docs/Test_Report.md`, `docs/test-evidence/`, performance, concurrency and accessibility measurements |
| **Şükrü Kağan Demir** | 230201027 | DevOps & CI/CD | #96, #111, #116, #121, #130, #154, #156, #157, #159 | #99, #110, #117, #122, #129, #155, #158 | `ci.yml`, `docker-compose.yml`, frontend Dockerfile, live deployment (Vercel, Render, Cloud Firestore), `docs/Sprint_3_Release_Notes.md`, Release `sprint-3` |

---

# Part 2: Sprint 2 Individual Contributions (Requirements & Architecture)

## Sprint 2 Member Contribution Profiles

### 1. Miraç Burak Esentürk
- **Student ID:** 230205001
- **GitHub Username:** [@mburakesenturk](https://github.com/mburakesenturk)
- **Assigned Role (Sprint 2):** Product Owner & Requirements Engineer
- **Primary Responsibilities:**
  - Authored the IEEE Std 830-1998 compliant Software Requirements Specification ([`docs/SRS.md`](docs/SRS.md)) defining 10 functional requirements (FR-00 through FR-09), domain rules, external interfaces, and operational constraints.
  - Refined the Product Backlog ([`docs/product-backlog.md`](docs/product-backlog.md)) for stories US-01 through US-05 with Given-When-Then acceptance criteria, story point estimates (Fibonacci scale), dependencies, and sub-tasks.
  - Aligned functional specifications with OpenAPI v0.3.0 (`GET /users`, `DELETE /availability/{id}`, slot statuses `AVAILABLE` / `BOOKED`, appointment status `SCHEDULED`, and login authentication).
- **Assigned & Authored Issues (Sprint 2):**
  - [Issue #60](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/60): `[Requirements]: Detailed SRS and Refined Product Backlog` (Author & Assignee)
- **Pull Requests (Authored & Merged in Sprint 2):**
  - [PR #61](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/61): `docs: add Sprint 2 SRS and refined product backlog`
- **Peer Review Activity (Sprint 2):** Participated in requirements alignment meetings; no formal GitHub review approvals recorded.

---

### 2. Eren Okat
- **Student ID:** 230204008
- **GitHub Username:** [@erenokt3](https://github.com/erenokt3)
- **Assigned Role (Sprint 2):** Lead Software Architect & Technical Lead
- **Primary Responsibilities:**
  - Authored the official Software Architecture Document ([`docs/Architecture.md`](docs/Architecture.md)) establishing C4 Level 1 (System Context), C4 Level 2 (Container), and C4 Level 3 (Component) models.
  - Formulated 4 Architectural Decision Records: ADR-01 (Contract-First), ADR-02 (Tech Stack & Node 22 Containerization), ADR-03 (Firestore Concurrency Engine), and ADR-04 (Stateless JWT Auth & Claims Derivation).
  - Modeled the Distributed Atomic Read-Modify-Write Concurrency Sequence preventing race conditions via Firestore transactions (`409 Conflict: SLOT_UNAVAILABLE`).
  - Specified Docker multi-container packaging targets and Firebase Local Emulator Suite integration for offline zero-credential grading (`docker compose up`).
  - Upgraded the API contract ([`openapi.yaml`](openapi.yaml)) to v0.3.0 (`GET /users`, `DELETE /availability/{id}`, slot status, login response `userId`).
  - Upgraded runtime targets to Node.js 22 LTS across architecture, containers, and GitHub Actions CI.
- **Assigned & Authored Issues (Sprint 2):**
  - [Issue #52](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/52): `[Architecture]: Software Architecture Documentation (C4 Models, ADRs, Concurrency Flow)` (Author & Assignee)
  - [Issue #58](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/58): `[Architecture]: Specify Docker containerization and Firebase Local Emulator for demo evaluation` (Author & Assignee)
  - [Issue #62](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/62): `[API Contract]: Add user listing, slot deletion, and instructor self-availability query (openapi.yaml v0.3.0)` (Author & Assignee)
  - [Issue #68](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/68): `[Architecture]: Upgrade Node.js runtime target to Node 22 LTS (docs/Architecture.md)` (Author & Assignee)
  - [Issue #81](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/81): `[Architecture]: Align API Contract version (v0.3.0) and C4 Component Router endpoints (docs/Architecture.md)` (Author & Assignee)
  - [Issue #83](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/83): `[Docs]: Add Sprint 2 Individual Contributions & Traceability Report (CONTRIBUTIONS.md)` (Author & Assignee)
- **Pull Requests (Authored & Merged in Sprint 2):**
  - [PR #51](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/51): `Architecture: Add C4 models, concurrency sequence, and ADRs (docs/Architecture.md)`
  - [PR #59](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/59): `Architecture: Specify Docker containerization targets and Firebase Local Emulator (docs/Architecture.md)`
  - [PR #63](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/63): `API Contract: Add user listing, slot deletion, and instructor self-query (v0.3.0)`
  - [PR #69](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/69): `Architecture: Upgrade Node.js runtime target to Node 22 LTS (docs/Architecture.md)`
  - [PR #82](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/82): `Architecture: Align API Contract reference (v0.3.0) and C4 Component routes (docs/Architecture.md)`
  - [PR #84](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/84): `Docs: Add Sprint 2 Individual Contributions & Traceability Report (CONTRIBUTIONS.md)`
- **Peer Review Activity (Sprint 2):** Formally reviewed and approved PR #54, #57, #65, #67.

---

### 3. Furkan Çelebi
- **Student ID:** 230204301
- **GitHub Username:** [@furkancelebi06](https://github.com/furkancelebi06)
- **Assigned Role (Sprint 2):** Implementation & Integration Engineer
- **Primary Responsibilities:**
  - Authored UML Dynamic Behaviour and Domain Model ([`docs/UML_Diagrams.md`](docs/UML_Diagrams.md)) containing Sequence 1 (Double-booking prevention), Sequence 2 (Availability publishing), Sequence 3 (Admin pairing & JWT authorization), and Domain/Class diagram.
  - Implemented the complete Express 5 and Firebase Admin SDK backend application skeleton ([`backend/`](backend/)) targeting Node.js 22 LTS (`node:22-alpine`).
  - Created modular routing, global RFC 7807 error handling (`application/problem+json`), JWT verification middleware, and role guards for all OpenAPI endpoints.
  - Developed and verified 32 automated test cases (covering health checks, token validation, error formats, and the 21-case role-endpoint matrix) executed via Jest across `tests/app.test.js` and `tests/env.test.js`.
  - Configured `backend/Dockerfile` (`node:22-alpine`, non-root user, healthcheck), `backend/firebase.json` emulator setup, and `.env.example`.
- **Assigned & Authored Issues (Sprint 2):**
  - [Issue #66](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/66): `[Design]: UML Sequence & Domain/Class Diagrams and Backend Skeleton` (Author & Assignee)
- **Pull Requests (Authored & Merged in Sprint 2):**
  - [PR #67](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/67): `Design & Backend: UML sequence/domain diagrams and Express + Firebase skeleton`
- **Peer Review Activity (Sprint 2):** Formally reviewed and approved PR #61, #69, #76.

---

### 4. Ayşe Nida Yalçınkaya
- **Student ID:** 230204063
- **GitHub Username:** [@anykaya06-cloud](https://github.com/anykaya06-cloud)
- **Assigned Role (Sprint 2):** Scrum Master & UI/UX Designer
- **Primary Responsibilities:**
  - Established Sprint 2 team governance, sprint backlog tracking, and authored the Sprint 2 RACI Matrix ([`docs/RACI_Matrix.md`](docs/RACI_Matrix.md)).
  - Designed high-fidelity Figma UI/UX Prototypes and authored the UI/UX Specification ([`docs/UI_UX_Specification.md`](docs/UI_UX_Specification.md)): Screen 1 (Login & auth error states), Screen 2 (Admin user creation & student assignment), Screen 3 (Instructor availability declaration, error states, and mobile view), Screen 4 (Student calendar booking, confirmation, slot conflict modal, and mobile view).
  - Exported and integrated 13 high-resolution screen assets ([`docs/ui/*.png`](docs/ui/)) into repository documentation.
  - Mapped UI user flows, input validations, and error states directly to OpenAPI v0.3.0 schemas and RFC 7807 problem details.
  - Authored the Sprint 2 Retrospective and Scrum ceremonies document ([`docs/sprint-2-retrospective.md`](docs/sprint-2-retrospective.md)).
  - Updated the project [`README.md`](README.md) documentation map and sprint deliverable tracking table.
  - Coordinated sprint reviews, tracked issue lifecycle on GitHub Projects, and merged architectural pull requests.
- **Assigned & Authored Issues (Sprint 2):**
  - [Issue #50](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/50): `[Sprint 2 Planning]: Sprint 2 Backlog, Milestones, and Task Assignments` (Author & Assignee)
  - [Issue #53](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/53): `[Scrum] Sprint 2 Planning, User Story Allocations, and RACI Matrix` (Author & Assignee)
  - [Issue #55](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/55): `[Design] Figma UI/UX Prototypes and User-Flow Diagrams` (Author & Assignee)
  - [Issue #72](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/72): `[Scrum]: Sprint 2 Retrospective and Scrum Ceremonies` (Author & Assignee)
  - [Issue #74](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/74): `[Docs]: Update README documentation map and Git-Flow rules for Sprint 2` (Author & Assignee)
- **Pull Requests (Authored & Merged in Sprint 2):**
  - [PR #54](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/54): `docs(raci): Add Sprint 2 responsibility matrix`
  - [PR #71](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/71): `docs(ui): UI/UX specification and Figma design mapping`
  - [PR #73](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/73): `docs(scrum): add Sprint 2 retrospective and scrum ceremonies`
  - [PR #76](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/76): `docs(readme): add Sprint 2 documentation map and status`
- **Peer Review Activity (Sprint 2):** Formally reviewed and approved PR #51, #59, #63, #70, #78, #80 (and executed merge on PR #61, #65, #76).

---

### 5. Merve Öksüz
- **Student ID:** 230204051
- **GitHub Username:** [@MRVMerve](https://github.com/MRVMerve)
- **Assigned Role (Sprint 2):** QA & Test Automation Engineer
- **Primary Responsibilities:**
  - Authored the Non-Functional Requirements and Quality Measures specification ([`docs/NFR_Quality_Measures.md`](docs/NFR_Quality_Measures.md)) defining measurable quality targets (NFR-P1 to NFR-M3) and quality measures (QM-01 to QM-09).
  - Formulated the Story-to-NFR Traceability Matrix mapping user stories US-01 through US-05 to operational constraints.
  - Updated Quality Assurance Strategy ([`docs/QA_Strategy.md`](docs/QA_Strategy.md)) aligning with `openapi.yaml` v0.3.0 and UI screens, achieving 100% status code traceability.
  - Aligned NFR screen references with the finalized UI/UX specification screens.
  - Defined defect management protocols and severity grading rules using GitHub Issues.
- **Assigned & Authored Issues (Sprint 2):**
  - [Issue #64](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/64): `[QA]: Non-Functional Requirements and Quality Measures` (Author & Assignee)
  - [Issue #77](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/77): `[QA]: Align QA Strategy and NFRs with OpenAPI v0.3.0 and UI screens` (Author & Assignee)
  - [Issue #79](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/79): `[Docs]: Align NFR screen references with UI/UX specification` (Author & Assignee)
- **Pull Requests (Authored & Merged in Sprint 2):**
  - [PR #65](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/65): `docs: add NFR and quality measures (#64)`
  - [PR #78](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/78): `docs: update QA traceability for v0.3.0 and UI screens`
  - [PR #80](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/80): `docs: align NFR screen references with UI/UX specification`
- **Peer Review Activity (Sprint 2):** Participated in QA verification; no formal GitHub review approvals recorded.

---

### 6. Şükrü Kağan Demir
- **Student ID:** 230201027
- **GitHub Username:** [@kagandemir03](https://github.com/kagandemir03)
- **Assigned Role (Sprint 2):** DevOps & CI/CD Infrastructure Engineer
- **Primary Responsibilities:**
  - Authored C4 Level 4 Deployment Architecture ([`docs/Deployment_Architecture.md`](docs/Deployment_Architecture.md)) including Mermaid deployment topology diagram and Environment Isolation Matrix (Local Development, Staging/QA, Production).
  - Configured automated documentation, Node.js 22, and YAML validation Continuous Integration workflow ([`.github/workflows/docs-validation.yml`](.github/workflows/docs-validation.yml)) and markdownlint rules ([`.markdownlint.json`](.markdownlint.json)).
  - Authored Git Workflow governance specification ([`docs/Git_Workflow.md`](docs/Git_Workflow.md)), prepared Sprint 2 Release Notes ([`docs/Sprint_2_Release_Notes.md`](docs/Sprint_2_Release_Notes.md)), and executed the `develop → main` Sprint 2 Delivery Release (`v0.3.0 / sprint-2`).
  - Managed environment configurations and secret management isolation strategies.
- **Assigned & Authored Issues (Sprint 2):**
  - [Issue #56](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/56): `[DevOps]: Deployment Architecture and CI Validation` (Author & Assignee)
- **Pull Requests (Authored & Merged in Sprint 2):**
  - [PR #70](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/70): `DevOps: Align C4 Deployment Architecture, Node.js 22 CI Validation, and Git-Flow Docs`
  - [PR #85](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/85): `Release: Sprint 2 Delivery (v0.3.0 / sprint-2)`
- **Pull Requests (Authored, Closed without Merge in Sprint 2):**
  - [PR #57](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/57): `Docs & CI: Add C4 deployment architecture and automated docs validation` *(Superseded by PR #70)*
- **Peer Review Activity (Sprint 2):** Formally reviewed and approved PR #61, #71, #73.

---

## Sprint 2 Contribution Summary Matrix

| Member | Student ID | Sprint 2 Role | Pull Requests Authored (Merged) | Issues Authored / Assigned | Key Sprint 2 Deliverables |
|:---|:---:|:---|:---:|:---:|:---|
| **Miraç Burak Esentürk** | 230205001 | Product Owner & Requirements | #61 | #60 | `docs/SRS.md` (FR-00..FR-09), `docs/product-backlog.md` |
| **Eren Okat** | 230204008 | Lead Software Architect | #51, #59, #63, #69, #82, #84 | #52, #58, #62, #68, #81, #83 | `docs/Architecture.md` (C4 L1-L3, ADR 1-4, Concurrency Flow), `openapi.yaml` (v0.3.0), Node 22 Upgrade |
| **Furkan Çelebi** | 230204301 | Implementation & Integration | #67 | #66 | `docs/UML_Diagrams.md`, `backend/` (Express 5 + Firebase Admin, Node 22, 32 Tests, Dockerfile) |
| **Ayşe Nida Yalçınkaya** | 230204063 | Scrum Master & UI/UX | #54, #71, #73, #76 | #50, #53, #55, #72, #74 | `docs/RACI_Matrix.md`, `docs/UI_UX_Specification.md`, 13 Figma Assets (`docs/ui/`), `sprint-2-retrospective.md`, `README.md` Map |
| **Merve Öksüz** | 230204051 | QA & Test Automation | #65, #78, #80 | #64, #77, #79 | `docs/NFR_Quality_Measures.md`, `docs/QA_Strategy.md` (v0.3.0 Traceability Matrix) |
| **Şükrü Kağan Demir** | 230201027 | DevOps & CI/CD | #70, #85<br/>*(Superseded: #57)* | #56 | `docs/Deployment_Architecture.md` (C4 L4), `.github/workflows/docs-validation.yml`, `docs/Git_Workflow.md`, `docs/Sprint_2_Release_Notes.md`, Release `sprint-2` |

---

# Part 3: Sprint 1 Individual Contributions Archive

## Sprint 1 Member Contribution Profiles

### 1. Miraç Burak Esentürk
- **Student ID:** 230205001
- **GitHub Username:** [@mburakesenturk](https://github.com/mburakesenturk)
- **Assigned Role (Sprint 1):** Product Owner & Requirements Engineer
- **Assigned & Authored Issues:** [Issue #18](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/18), [Issue #19](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/19), [Issue #20](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/20), [Issue #21](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/21), [Issue #22](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/22), [Issue #23](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/23)
- **Pull Requests (Authored & Merged):** [PR #17](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/17), [PR #33](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/33)
- **Peer Review Activity:** Reviewed and approved PR #42 (Sprint 1 Release).

### 2. Eren Okat
- **Student ID:** 230204008
- **GitHub Username:** [@erenokt3](https://github.com/erenokt3)
- **Assigned Role (Sprint 1):** Lead Software Architect & Technical Lead
- **Assigned & Authored Issues:** [Issue #12](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/12), [Issue #25](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/25), [Issue #30](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/30), [Issue #44](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/44)
- **Pull Requests (Authored & Merged):** [PR #5](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/5), [PR #11](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/11), [PR #26](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/26), [PR #31](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/31), [PR #45](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/45), [PR #46](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/46)
- **Peer Review Activity:** Reviewed and approved PR #9, #28, #29, #33, #34, #37, #43, #47.

### 3. Furkan Çelebi
- **Student ID:** 230204301
- **GitHub Username:** [@furkancelebi06](https://github.com/furkancelebi06)
- **Assigned Role (Sprint 1):** Implementation & Integration Engineer
- **Assigned & Authored Issues:** [Issue #8](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/8), [Issue #13](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/13)
- **Pull Requests (Authored & Merged):** [PR #9](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/9), [PR #14](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/14), [PR #37](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/37)
- **Peer Review Activity:** Reviewed and approved PR #1, #7, #15, #16, #31, #33, #36, #39, #41.

### 4. Ayşe Nida Yalçınkaya
- **Student ID:** 230204063
- **GitHub Username:** [@anykaya06-cloud](https://github.com/anykaya06-cloud)
- **Assigned Role (Sprint 1):** Scrum Master & Agile Process Coach
- **Assigned & Authored Issues:** [Issue #24](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/24), [Issue #32](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/32)
- **Pull Requests (Authored & Merged):** [PR #6](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/6), [PR #7](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/7), [PR #29](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/29), [PR #34](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/34)
- **Peer Review Activity:** Reviewed and approved PR #14, #17.

### 5. Merve Öksüz
- **Student ID:** 230204051
- **GitHub Username:** [@MRVMerve](https://github.com/MRVMerve)
- **Assigned Role (Sprint 1):** QA & Test Automation Engineer
- **Assigned & Authored Issues:** [Issue #27](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/27), [Issue #35](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/35)
- **Pull Requests (Authored & Merged):** [PR #28](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/28), [PR #36](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/36)
- **Peer Review Activity:** Reviewed and approved PR #11, #26.

### 6. Şükrü Kağan Demir
- **Student ID:** 230201027
- **GitHub Username:** [@kagandemir03](https://github.com/kagandemir03)
- **Assigned Role (Sprint 1):** DevOps & CI/CD Infrastructure Engineer
- **Assigned & Authored Issues:** [Issue #38](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/issues/38)
- **Pull Requests (Authored & Merged):** [PR #1](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/1), [PR #15](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/15), [PR #16](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/16), [PR #39](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/39), [PR #41](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/41), [PR #42](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/42), [PR #43](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/43), [PR #47](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/47), [PR #49](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pull/49)
- **Peer Review Activity:** Reviewed and approved PR #5, #6, #14, #45, #46.

---

## Sprint 1 Contribution Summary Matrix

| Member | Student ID | Sprint 1 Role | Commits | Pull Requests Authored | Issues Authored / Assigned | Key Sprint 1 Artifacts |
|:---|:---:|:---|:---:|:---|:---:|:---|
| **Miraç Burak Esentürk** | 230205001 | Product Owner | 5 | #17, #33 | #18, #19, #20, #21, #22, #23 | `project-proposal.md`, `system-vision.md`, `product-backlog.md` |
| **Eren Okat** | 230204008 | Lead Architect | 16 | #5, #11, #26, #31, #45, #46 | #12, #25, #30, #44, US-03, US-05 | `openapi.yaml` (v0.2.1), `system-boundary.md` |
| **Furkan Çelebi** | 230204301 | Integration Eng. | 9 | #9, #14, #37 | #8, #13, US-01, US-02, US-04 | `API_Integration_Strategy.md`, Prism Validation (31 Tests) |
| **Ayşe Nida Yalçınkaya** | 230204063 | Scrum Master | 6 | #6, #7, #29, #34 | #24, #32 | `RACI_Matrix.md`, `sprint-1-retrospective.md`, Project Board |
| **Merve Öksüz** | 230204051 | QA Engineer | 5 | #28, #36 | #27, #35 | `QA_Strategy.md`, Traceability Matrix, RFC 7807 Cases |
| **Şükrü Kağan Demir** | 230201027 | DevOps Engineer | 17 | #1, #15, #16, #39, #41, #42, #43, #47, #49 | #38 | CI Workflow, Branch Protection, Issue/PR Forms, Release `sprint-1` |
