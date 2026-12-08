# Sprint 3 Retrospective

**Date:** December 8, 2026
**Facilitator:** Ayşe Nida Yalçınkaya (Scrum Master & Agile Process Coach)
**Sprint Goal:** Deliver the first working MVP, a GitHub Actions CI pipeline, and at least 50% unit-test coverage (Sprint 3 planning, #86).

## Sprint 3 Deliverables

| Deliverable | Owner | Issue | Pull Request |
|---|---|---|---|
| Sprint 3 planning, board, RACI matrix and stand-ups | Nida | #86, #87 | #88 |
| Frontend skeleton (React + Vite + Tailwind) | Nida | #89 | #90 |
| CI pipeline (backend tests and coverage, frontend lint and build) | Kağan | #99 | #96 |
| Jest coverage threshold (50%) | Merve | #91 | #92 |
| US-01: login and admin user management, seed script | Furkan | #19 | #93 |
| US-02: student–instructor assignment | Furkan, Eren | #20 | #95 |
| CORS and frontend API client | Furkan | — | #97 |
| US-03: instructor availability management | Eren | #21 | #98 |
| US-04: student view of the assigned instructor's availability | Furkan | #22 | #101 |
| US-05: appointment booking with concurrency prevention and stress test | Eren | #23 | #102 |
| Screen 1 – Login and Screen 2 – Admin | Nida | #100, #105 | #104, #106 |
| Screen 3 – Instructor and Screen 4 – Student | Miraç | #107, #108 | #109, #118 |
| `docker-compose` for one-command startup | Kağan | #110 | #111 |
| Live deployment (Vercel + Render + Cloud Firestore) | Kağan | #117, #122 | #116, #121 |
| Sprint 3 test report and test evidence | Merve | #131, #137 | #132, #138 |
| User story acceptance testing (US-01 to US-05) | Miraç | #139 | — |
| Individual contributions (`CONTRIBUTIONS.md`) | Eren (R/A), all members | #125, #127, #129, #142, #144 | #103, #126, #128, #130, #141, #143, #146 |

## Sprint 3 in Numbers

* **5 of 5** user stories implemented, tested and accepted by the Product Owner (#139).
* **32** pull requests merged into `develop` before this retrospective, each approved by at least one teammate; **0** merged with a red CI.
* **157** backend tests passing, **93.83%** statement coverage (threshold: 50%).
* **63.9 ms** p95 response time over 450 requests (target: below 200 ms).
* **100 of 100** concurrency rounds with exactly one booking, **0** double bookings.
* **0** axe issues and Lighthouse accessibility scores of **98–100** on all five screens.
* **3** defects found during the sprint (#112, #133, #134), all resolved before the release.

## What Went Well (Successes)
* **A working MVP from end to end:** All four screens are connected to the real backend, the system runs locally with one `docker compose up`, and it is deployed on Vercel and Render. The Product Owner accepted all five user stories on the live system.
* **The concurrency design held up:** The Firestore transaction planned in Sprint 2 (ADR-03) was implemented as designed and verified with 2-way and 5-way Jest tests, a 10 × 100 run on the emulator and a data check with no inconsistencies.
* **Quality gates worked:** CI runs backend tests with the coverage threshold, frontend lint and build, OpenAPI lint, Markdown/YAML validation and a Docker Compose smoke test on every pull request. When time-dependent tests broke CI (#112), the problem was fixed on the same day (#113).
* **QA found real issues and the team acted quickly:** The test report exposed a mismatch between the contract, the QA scenarios and the implementation (#133) and a missing landmark on small screens (#134). The architect decided on #133 with a documented reason, and #134 was fixed and re-verified; both were resolved within two days.
* **Measured instead of assumed:** Performance, concurrency, accessibility and booking time were measured, the raw evidence is in `docs/test-evidence/`, and items that were not measured are marked as such in the report.
* **Small polish was not skipped:** Feedback from using the deployed version led to the pointer cursor fix on all buttons (#124), and the UI/UX specification error messages were aligned with Figma and the implemented screens (#120).

## Process Optimizations (Areas for Improvement)
* **Work piled up at the end of the sprint:** Screen 4, the deployment, acceptance testing and the test report depended on each other, so most of the final verification happened in the last week. Next time, deployment and acceptance testing should start as soon as the first screens are merged.
* **Accessibility was checked late:** The missing `<main>` landmark on small screens (#134) was found only by QA at the end of the sprint. An axe scan should be part of every frontend pull request.
* **Contract and QA scenarios drifted:** The `404` scenario for a nonexistent instructor was written before the implementation chose `403` (#133). The contract was clarified without a version bump, so `openapi.yaml` still says v0.3.0.
* **Time-dependent tests:** Hardcoded dates in tests caused CI failures once the dates were in the past (#112). Tests now use relative dates.
* **Issue linking and branch cleanup:** Because `develop` is not the default branch, `Closes #N` does not close issues automatically. A few pull requests were opened without a linked issue, and several merged branches were not deleted.

## Status of Sprint 2 Action Items
* **Implement US-01 to US-05 against `openapi.yaml` v0.3.0:** Done; all five stories are merged and accepted (#139).
* **Create the React + Tailwind frontend (port 5173):** Done (#90), with all four screens built from the Figma prototypes.
* **Firestore transaction for `POST /appointments` with `409 SLOT_UNAVAILABLE` and an automated concurrency test:** Done (#102), verified in the test report (#132).
* **`docker-compose.yml` with the Firebase Emulator:** Done (#111), checked in CI by the Docker Compose smoke test.
* **Announce every `openapi.yaml` change with a version bump:** Partly done; the only contract change (#135) was decided in #133 but the version number was not increased.

## Action Items for the Next Sprint
* Add frontend unit tests (for example Vitest for the login flow, `ProtectedRoute` and the booking screen); the frontend is currently checked only by lint and build.
* Run an axe scan in every frontend pull request and add it to the Definition of Done.
* Increase the `openapi.yaml` version with every contract change (the #135 clarification should become v0.3.1).
* Measure response time on the deployed system as well, including the Render cold start.
* Update the development dependencies reported by `npm audit` in `frontend/`.
* Link every pull request to an issue, close issues manually after merge, and delete branches after merge.
