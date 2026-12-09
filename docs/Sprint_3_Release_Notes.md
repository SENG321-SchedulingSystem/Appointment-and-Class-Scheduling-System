# Release Notes: Sprint 3 Delivery (`sprint-3`)

**Release Tag:** `sprint-3`
**Target Branch:** `main` (merged from `develop`)
**Delivery Date:** December 9, 2026
**API Contract Version:** `openapi.yaml` `v0.3.0`
**Runtime Standard:** Node.js 22 LTS (ADR-02)

## 1. Executive Summary

Sprint 3 delivers the complete end-to-end Minimum Viable Product (MVP) for the **Appointment and Class Scheduling System**, integrating full backend business logic, transactional double-booking prevention, a responsive React + Vite + Tailwind CSS v4 frontend (Screens 1–4), automated CI/CD test and build pipelines, one-command Docker orchestration, comprehensive QA/UAT verification, and a hardened live production deployment across Vercel, Render, and Cloud Firestore.

## 2. Key Deliverables by Workstream

- **Backend Core, Auth & User Pairing (`backend/`, PRs `#92`, `#93`, `#95`, `#97`, `#101`):** Implemented `POST /auth/login` (bcrypt verification and signed Bearer JWT), admin user creation and listing (`POST /users`, `GET /users?role=`) with race-safe email uniqueness (`409 EMAIL_ALREADY_EXISTS`), student-instructor assignment (`POST /assignments`), student availability queries (`GET /availability` with `403 INSTRUCTOR_NOT_ASSIGNED`), CORS configuration (`CORS_ORIGINS`), idempotent seed script (`npm run seed`), and Jest coverage thresholds.
- **Backend Appointment & Concurrency Engine (`backend/`, PRs `#98`, `#102`, `#113`):** Implemented instructor availability management (`POST /availability`, `GET /availability`, `DELETE /availability/{id}`) and transactional student appointment booking (`POST /appointments`) with atomic Firestore slot locking (`409 Conflict: SLOT_UNAVAILABLE`), past-slot rejection (`400 PAST_START_TIME`), in-memory test repositories, and dynamic timestamp handling for deterministic CI runs.
- **Frontend MVP — Screens 1 to 4 (`frontend/`, PRs `#90`, `#104`, `#106`, `#109`, `#118`, `#124`, `#140`):** Built the React 19 + Vite + Tailwind CSS v4 + React Router v7 application with role-based `ProtectedRoute`, centralized `callApi` session expiration handling, Screen 1 (Login), Screen 2 (Admin user creation & pairing), Screen 3 (Instructor availability), Screen 4 (Student calendar booking & conflict handling), button pointer styling, and mobile semantic refinements.
- **DevOps, CI/CD & Live Production Deployment (`.github/workflows/`, `docker-compose.yml`, `frontend/Dockerfile`, `frontend/vercel.json`, PRs `#96`, `#111`, `#116`, `#121`):** Configured automated backend Jest coverage and frontend Vite production build CI gates; delivered one-command local containerized startup (`docker compose up`); provisioned live production services on Vercel, Render, and Cloud Firestore; added SPA fallback rewrites (`frontend/vercel.json`) to resolve nested route reload `404`s; and documented live runtime notes in `README.md`.
- **QA, Testing & UAT Evidence (`docs/Test_Report.md`, `docs/test-evidence/`, `docs/QA_Strategy.md`, PRs `#132`, `#135`, `#136`, `#138`):** Executed automated backend unit, integration, and high-concurrency stress tests alongside full end-to-end User Acceptance Testing (UAT) across live and local environments, backed by archived evidence in `docs/test-evidence/`.
- **Scrum Governance, Contributions & Submission Docs (`docs/RACI_Matrix.md`, `docs/sprint-3-retrospective.md`, `CONTRIBUTIONS.md`, `README.md`, PRs `#88`, `#115`, `#120`, `#126`, `#128`, `#130`, `#141`, `#143`, `#146`, `#147`, `#149`, `#151`, `#153`):** Completed Sprint 3 RACI matrix, retrospective, UI/UX error message alignment, full individual traceability logs across Sprints 1–3, and updated `README.md` submission map.

## 3. Live Production & Local Execution

- **Live Frontend (Vercel):** [seng321-scheduling.vercel.app](https://seng321-scheduling.vercel.app)
- **Live Backend API (Render):** [appointment-and-class-scheduling-system.onrender.com](https://appointment-and-class-scheduling-system.onrender.com)
- **Runtime Notes:** The Render free-tier container spins down after 15 minutes of inactivity (~50s cold-start delay on the first request). Direct navigation to the backend root URL intentionally returns HTTP `404` (`ROUTE_NOT_FOUND`); all endpoints are served at the root paths documented in `openapi.yaml` (e.g., `/auth/login`, `/health`).
- **One-Command Local Startup:** Run `docker compose up --build` from the repository root to start the containerized frontend, backend API, and local Firebase Emulator Suite with zero cloud credentials required.

## 4. Security & Architectural Highlights

- **Atomic Double-Booking Prevention:** Firestore transactions enforce mutual exclusion on concurrent bookings, guaranteeing a single `201 Created` response and deterministic `409 Conflict` (`SLOT_UNAVAILABLE`) for competing requests.
- **Environment & Secret Isolation:** Production credentials are strictly isolated from local `seed.js` defaults; local Firebase Admin `.json` service account files were purged post-seeding, and backend `CORS_ORIGINS` is locked exclusively to the production Vercel origin.
- **Infrastructure Access Hardening:** TOTP Two-Factor Authentication (2FA) is enforced on both Vercel and Render production control planes.

## 5. Verification Checklist (Pre-Tag Sign-Off)

- [x] All Sprint 3 feature, frontend, QA, and contribution PRs are approved and merged into `develop`.
- [x] Live production deployment (Vercel + Render + Cloud Firestore) and UAT scenarios are verified end-to-end.
- [x] `README.md` submission links and `CONTRIBUTIONS.md` traceability records are aligned.
- [x] All GitHub Actions CI checks pass on the final `develop` to `main` Release PR.
- [x] Annotated Git tag `sprint-3` is pushed to `main` and published under GitHub Releases.