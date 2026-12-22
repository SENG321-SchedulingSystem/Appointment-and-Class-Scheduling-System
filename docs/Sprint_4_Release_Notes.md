# Release Notes: Sprint 4 Final Delivery (`sprint-4`)

**Release Tag:** `sprint-4` (`v1.1.0`)
**Target Branch:** `main` (merged from `develop`)
**Delivery Date:** December 22, 2026 (Final Submission)
**API Contract Version:** `openapi.yaml` `v0.4.0`
**Runtime Standard:** Node.js 22 LTS (ADR-02)

## 1. Executive Summary

Sprint 4 completes the final production-ready release of the **Appointment and Class Scheduling System**, extending the Sprint 3 MVP with role-based appointment visibility (`US-06`) and student-instructor assignment listing (`US-07`), full automated testing across unit, Firestore Emulator integration, and Playwright end-to-end layers, SonarQube Cloud static analysis and LCOV coverage gates across both backend and frontend, Docker Hub rate-limit elimination via AWS ECR Public base images, live performance and accessibility benchmarking, and complete final submission governance documentation.

## 2. Key Deliverables by Workstream

- **API Contract & Architecture Alignment (`openapi.yaml`, `docs/Architecture.md`, `docs/UI_UX_Specification.md`, PRs `#171`, `#172`, `#216`):** Upgraded the OpenAPI contract to `v0.4.0` with `GET /appointments` (`US-06`) and `GET /assignments` (`US-07`); aligned C4 diagrams, deployment architecture, UML, database schema, Prism mock port, and UI/UX specifications (`docs/ui/3a-my-students.png`, `docs/ui/4a-my-appointments.png`).
- **Backend Feature Delivery & Quality Remediation (`backend/`, `frontend/`, PRs `#166`, `#180`, `#182`, `#214`):** Implemented read-only `GET /appointments` and `GET /assignments` endpoints with strict RBAC filtering and automated tests; resolved frontend `npm audit` vulnerabilities (0 vulnerabilities); and remediated SonarQube Cloud findings on `develop` (reducing baseline 8 open findings and 1h 40min technical debt to 0 open findings with A/A/A ratings).
- **Frontend US-06 & US-07 Implementation (`frontend/`, PR `#206`):** Added the "My Students" list and student booking attribution on `BOOKED` slots in Screen 3 (`InstructorPage.jsx`), and the "My Appointments" list with own-booked slot calendar indicators in Screen 4 (`StudentPage.jsx`), paired with page-level Vitest suites (`InstructorPage.test.jsx`, `StudentPage.test.jsx`).
- **Automated QA, Live Benchmarks & Verification (`e2e/`, `frontend/`, `backend/`, `docs/Test_Report.md`, `docs/QA_Strategy.md`, `docs/NFR_Quality_Measures.md`, PRs `#164`, `#188`, `#190`, `#194`, `#196`, `#208`, `#210`, `#212`, `#228`):** Delivered 38 Playwright E2E tests across 4 spec files (MVP + `US-06`/`US-07`), 111 frontend Vitest unit tests across 10 files (92.15% line coverage with LCOV), 195 backend Jest unit tests (94.93% line coverage) and 38 Firestore Emulator integration tests across 3 suites (233 total backend tests), read-only live Vercel/Render response-time measurements, 360 px mobile Lighthouse accessibility verification (score 100 on Student and Instructor pages + `<main>` landmark root-cause analysis), and updated traceability (58/58 scenarios verified; 44/44 OpenAPI status codes covered).
- **DevOps, CI/CD, Static Analysis & Container Hardening (`.github/workflows/`, `sonar-project.properties`, `Dockerfile`s, `docs/SonarQube_Technical_Debt_Report.md`, `docs/test-evidence/docker-recovery-log.txt`, PRs `#174`, `#178`, `#184`, `#186`, `#192`, `#198`, `#200`, `#202`):** Integrated SonarQube Cloud static code analysis with both backend Jest and frontend Vitest LCOV coverage reporting (`develop` configured as a long-lived branch, `>= 80%` new-code coverage gate); added automated Playwright E2E CI execution against the isolated Docker Compose stack; verified and archived Docker Compose stop/start recovery and idempotent seeding evidence; migrated all three `Dockerfile` base images to official AWS ECR Public (`public.ecr.aws/docker/library/node:22-alpine` and `public.ecr.aws/nginx/nginx-unprivileged:1.27-alpine`) to eliminate Docker Hub `401`/`429` pull failures; and published the SonarQube & Technical Debt Report.
- **Scrum Governance, Backlog & Final Submission Docs (`docs/RACI_Matrix.md`, `docs/product-backlog.md`, `docs/Demo_Scenario.md`, `README.md`, `CONTRIBUTIONS.md`, PRs `#162`, `#168`, `#176`, `#204`, `#218`, `#220`, `#222`, `#224`, `#226`, `#230`):** Completed the Sprint 4 RACI matrix, finalized `US-06` and `US-07` as `Done` in the product backlog, authored the 12-15 minute live jury demo scenario, updated `README.md` test commands and submission links, and documented full Sprint 4 individual contribution audit trails.

## 3. Live Production & Local Execution

- **Live Frontend (Vercel):** [seng321-scheduling.vercel.app](https://seng321-scheduling.vercel.app)
- **Live Backend API (Render):** [appointment-and-class-scheduling-system.onrender.com](https://appointment-and-class-scheduling-system.onrender.com)
- **Static Analysis Dashboard:** [SonarQube Cloud Overview](https://sonarcloud.io/project/overview?id=SENG321-SchedulingSystem_Appointment-and-Class-Scheduling-System)
- **Runtime Notes:** The Render free-tier container spins down after 15 minutes of inactivity (measured cold-start latency documented in `docs/Test_Report.md`). Direct navigation to the backend root URL intentionally returns HTTP `404` (`ROUTE_NOT_FOUND`); all endpoints follow `openapi.yaml` `v0.4.0`.
- **One-Command Local Startup:** Run `docker compose up --build` from the repository root to start the containerized frontend, backend API, and local Firebase Emulator Suite with AWS ECR Public base images and zero cloud credentials required.

## 4. Security & Quality Highlights

- **Zero Open Static Analysis Findings:** SonarQube Cloud reports 0 open Bugs, 0 Vulnerabilities, 0 Code Smells, 0 Security Hotspots, and A/A/A ratings across `develop`, backed by dual backend/frontend LCOV coverage ingestion.
- **Supply-Chain & CI Resilience:** Switching all container base images (`backend/Dockerfile`, `frontend/Dockerfile`, `docker/firebase-emulator/Dockerfile`) to official AWS ECR Public eliminated anonymous Docker Hub `401`/`429` throttling while retaining non-root execution (`node` and `nginx-unprivileged`).
- **Fault Recovery & Idempotent Seeding:** Stopping and restarting the `backend` container preserves persisted Firestore Emulator data without corruption, and re-running `docker compose run --rm backend-seed` is verified idempotent (`docs/test-evidence/docker-recovery-log.txt`).
- **Zero-Defect Release Gate:** `QM-08` (merged PRs failing required CI checks) and `QM-09` (open critical/high defects) are both `0`, and `npm audit` on the frontend reports `0` vulnerabilities.

## 5. Verification Checklist (Pre-Tag Sign-Off)

- [x] All Sprint 4 feature (`US-06`, `US-07`), frontend, backend, DevOps/CI, and QA PRs are approved and merged into `develop`.
- [x] Automated test suites (233 backend tests: 195 unit + 38 Firestore Emulator integration, 111 frontend Vitest tests, 38 Playwright E2E tests) and SonarQube Cloud quality gates pass on `develop`.
- [x] Live production deployment (Vercel + Render + Cloud Firestore) and Docker Compose recovery/idempotent seed flows are verified.
- [x] All closing Sprint 4 governance documents (`docs/sprint-4-retrospective.md`, complete `CONTRIBUTIONS.md` profiles, and `README.md` links) are merged into `develop`.
- [x] All GitHub Actions CI checks pass on the final `develop` to `main` Release PR, and annotated Git tag `sprint-4` (`v1.1.0`) is pushed to `main` and published under GitHub Releases.
