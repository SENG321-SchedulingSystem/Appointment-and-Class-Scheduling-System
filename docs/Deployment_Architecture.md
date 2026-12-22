# C4 Deployment Architecture (Diagram 4)

## 1. Overview
This document defines the **C4 Level 4 (Deployment) Architecture** for the **Appointment and Class Scheduling System**. Aligned with [`openapi.yaml`](../openapi.yaml) (`v0.4.0`), [`Architecture.md`](Architecture.md), and **ADR-02 (Node.js 22 LTS)**, it maps the actual runtime infrastructure across **Local / Demo (`docker-compose.yml`)**, **Pull Request Preview (Vercel Preview + GitHub Actions CI)**, and **Live Production (Vercel + Render + Cloud Firestore)**.

## 2. Deployment Topology Diagram

```mermaid
flowchart TB
    subgraph Client_Layer["Client Devices (End Users & Evaluators)"]
        Browser["Web Browser<br/>React 19 SPA (ADMIN / INSTRUCTOR / STUDENT)"]
    end

    subgraph DevOps_Layer["CI/CD & Source Control (GitHub)"]
        Repo["GitHub Repository<br/>Git-Flow: main & develop"]
        Actions["GitHub Actions CI/CD (Node.js 22 LTS)<br/>Jest Coverage, Vite Lint/Build, Docker Smoke Test,<br/>Playwright E2E, SonarQube Cloud, OpenAPI & Docs Lint"]
        Repo --> Actions
    end

    subgraph Local_Env["Local / Demo Environment (docker compose up --build)"]
        Local_FE["Frontend Container (Nginx Unprivileged)<br/>React 19 SPA - localhost:5173"]
        Local_API["Backend Container (Node.js 22 / Express 5)<br/>REST API - localhost:3000"]
        Local_Seed["One-Shot Seed Container (backend-seed)<br/>npm run seed (demo accounts)"]
        Local_DB[("Firebase Emulator Container<br/>Firestore :8080 | Emulator UI :4000")]

        Local_FE -->|"HTTP / REST JSON<br/>Bearer JWT"| Local_API
        Local_API -->|"Firebase Admin SDK<br/>FIRESTORE_EMULATOR_HOST"| Local_DB
        Local_Seed -->|"Seeds demo users on boot"| Local_DB
    end

    subgraph Preview_Env["PR Preview & Verification (develop / feature/* PRs)"]
        Preview_FE["Vercel Preview Deployment<br/>Auto-built per Pull Request"]
    end

    subgraph Prod_Env["Live Production Environment"]
        subgraph Prod_Edge["Frontend Hosting (Vercel)"]
            Prod_FE["React 19 SPA & Global CDN<br/>https://seng321-scheduling.vercel.app<br/>SPA rewrites via frontend/vercel.json"]
        end

        subgraph Prod_Compute["Backend Compute (Render)"]
            Prod_API["Dockerized Node.js 22 / Express 5 API<br/>https://appointment-and-class-scheduling-system.onrender.com<br/>AuthService JWT, RBAC & Atomic Transactions"]
        end

        subgraph Prod_Data["Managed Database (Google Firebase)"]
            Prod_DB[("Cloud Firestore (Native Mode)<br/>Project: seng321-scheduling<br/>5 Collections - ACID Transactions")]
        end

        Prod_FE -->|"HTTPS / REST JSON<br/>Bearer JWT + Strict CORS"| Prod_API
        Prod_API -->|"Firebase Admin SDK (gRPC/TLS)<br/>Transactional Locks"| Prod_DB
    end

    Browser -->|"HTTPS (TLS 1.3)"| Prod_FE
    Browser -.->|"PR Visual Review"| Preview_FE
    Browser -.->|"Local Demo (localhost:5173)"| Local_FE
    Repo -->|"Auto-Deploy on Push"| Prod_FE
    Repo -->|"Auto-Deploy on Push"| Prod_API
    Repo -.->|"Auto-Preview per PR"| Preview_FE
```

## 3. Infrastructure Nodes & Responsibilities

| Deployment Node | Provider / Runtime | Hosted Container / Artifact | Responsibility & Operational Notes |
| :--- | :--- | :--- | :--- |
| **Local / Demo Stack** | Docker Engine (`docker compose up --build`) | `firebase-emulator` (`:8080`, UI `:4000`), `backend-seed`, `backend` (`:3000`), `frontend` (`:5173`) | Enables single-command local execution, recovery demonstration, and offline grading without external internet access or cloud credentials. |
| **Frontend Edge / CDN** | **Vercel** | React 19 + Vite + Tailwind CSS v4 SPA (`https://seng321-scheduling.vercel.app`) | Serves static production bundles globally over HTTPS (TLS 1.3). Uses `frontend/vercel.json` catch-all rewrite (`/(.*) -> /index.html`) so reloading nested routes (`/admin/users`, `/instructor`, `/student`) never returns `404`. |
| **Backend Compute Node** | **Render** (Free Tier) | Dockerized Node.js 22 LTS + Express 5 API (`https://appointment-and-class-scheduling-system.onrender.com`) | Runs stateless REST API hosting `AuthService` (HS256 JWT), RBAC guards, custom `validators.js`, and Firestore transaction logic. Spins down after 15 minutes of inactivity (~50 s cold start on first wake-up request). |
| **Primary Data Store** | **Google Cloud Firestore** | Managed NoSQL Document Database (`seng321-scheduling`) | Persists `users`, `userEmails`, `assignments`, `availabilities`, and `appointments`. Enforces atomic `runTransaction()` booking locks and batched unique-email creation. |
| **CI/CD Automation** | **GitHub Actions** | Workflow Runners (`ubuntu-latest`, Node.js 22 LTS) | Enforces automated quality gates on every PR: `ci.yml` (Jest ≥ 50% coverage + Vite lint/build), `docker-verify.yml` (full Docker Compose build + health/seed smoke test), `e2e.yml` (Playwright E2E suite against the Docker stack), `sonarcloud.yml` (SonarQube Cloud static analysis & quality gate), `openapi-lint.yml` (Redocly lint), and `docs-validation.yml` (markdownlint + YAML integrity). |

## 4. Environment Isolation & Port Strategy

Environments and local tooling ports are strictly standardized to avoid conflicts:

| Environment | Trigger / Branch | Frontend Target | Backend Target | Database Target | Purpose |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Local / Demo (`docker-compose.yml`)** | Any local checkout (`docker compose up --build`) | `http://localhost:5173` (Nginx Docker container) | `http://localhost:3000` (Express Docker container) | Firebase Local Emulator (`localhost:8080`, UI `localhost:4000`) | One-command demo, E2E testing (Playwright), and isolated development with auto-seeded demo accounts. |
| **Optional Contract Mock (Dev Only)** | Manual developer CLI (`npx @stoplight/prism-cli@5 mock openapi.yaml -p 4010`) | `http://localhost:5173` (Vite dev) | `http://localhost:4010` (Prism mock server) | None (stateless OpenAPI mock) | Optional contract simulation on dedicated port `4010` so port `3000` remains reserved exclusively for the real Express backend. |
| **PR Preview (Vercel + CI)** | Every Pull Request targeting `develop` or `main` | Auto-generated Vercel Preview URL | Automated CI (in-memory Jest + Docker Compose smoke test) | In-memory repositories & ephemeral CI emulator | Automated verification and visual review before merging into protected branches. |
| **Live Production** | Deployed from repository (`main` / `develop` release) | `https://seng321-scheduling.vercel.app` (Vercel) | `https://appointment-and-class-scheduling-system.onrender.com` (Render) | Cloud Firestore (`seng321-scheduling`) | Live application accessible to teammates, evaluators, and grading jury. |

## 5. Security Boundaries & Secret Management

* **Transport Security & Strict CORS:** All production traffic uses **HTTPS (TLS 1.3)**. The Render backend configures `CORS_ORIGINS` strictly to the Vercel frontend origin (`https://seng321-scheduling.vercel.app`), while local Docker defaults to `http://localhost:5173`.
* **Backend-Issued JWT & RBAC:** The Express backend (`AuthService` via `POST /auth/login`) is the sole authority for signing and verifying HS256 Bearer JWTs containing uppercase role claims (`ADMIN`, `INSTRUCTOR`, `STUDENT`). Protected endpoints enforce `401 Unauthorized` and `403 Forbidden` server-side.
* **Zero Direct Client-to-DB Access:** The frontend never imports Firebase client SDKs or connects to Firestore directly; all reads and state mutations traverse the Express API via the Firebase Admin SDK.
* **Secret Isolation & Zero-Key Local Demo:** `JWT_SECRET`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, and Firebase Admin service-account credentials are stored exclusively in Render's encrypted environment variables and never committed to Git. Local Docker and CI smoke tests run exclusively against the **Firebase Local Emulator** (`FIREBASE_PROJECT_ID=demo-scheduling`), keeping the public repository completely free of secrets.
* **Least-Privilege CI/CD:** GitHub Actions workflows run on **Node.js 22 LTS** with `permissions: contents: read` and enforce branch protection (green CI checks + at least 1 peer approval) on both `develop` and `main`.

## 6. Local Docker Recovery & Idempotent Seed Verification

Local operational resilience was verified on `develop` at commit `588fb59` (`2026-12-16` UTC) against the full four-service Compose stack (`firebase-emulator`, `backend-seed`, `backend`, `frontend`). Raw command outputs are archived in [`docs/test-evidence/docker-recovery-log.txt`](test-evidence/docker-recovery-log.txt).

| Phase | Action Executed | Verified Outcome | Evidence |
| :--- | :--- | :--- | :--- |
| **1. Clean Startup & Health** | `docker compose down -v` followed by `docker compose up --build -d --wait` | `firebase-emulator`, `backend`, and `frontend` reached `healthy`; `backend-seed` exited `0` creating the 3 demo accounts; `/health/ready` (`{"status":"ready","firestore":"reachable"}`) and `/healthz` (`ok`) returned HTTP `200`. | [`docker-recovery-log.txt`](test-evidence/docker-recovery-log.txt) |
| **2. Fault Injection** | Created student `Recovery Test <recovery@example.com>`, then stopped `backend` (`docker compose stop backend`) while emulator and frontend remained up | `GET /health/ready` failed with `curl (7)`; the React Admin Pairings view degraded gracefully with `Cannot reach the server, please try again` and no unhandled crash. | [`docker-fault-ui-error.png`](test-evidence/screenshots/docker-fault-ui-error.png) |
| **3. Recovery & Zero Data Loss** | Restarted `backend` (`docker compose start backend`) and queried `GET /users?role=STUDENT` + reloaded the UI | `backend` returned to `healthy` (`200 OK` on `/health/ready`) and `Recovery Test <recovery@example.com>` persisted intact across both API and UI (`RPO = 0`). | [`docker-recovery-zero-dataloss.png`](test-evidence/screenshots/docker-recovery-zero-dataloss.png) |
| **4. Idempotent Re-Seed & Teardown** | Executed `docker compose run --rm backend-seed`, then `docker compose down -v` | All three demo accounts reported `exists` with `Exit Code: 0` (no duplicate creation or data overwrite), followed by clean container/network removal. | [`docker-recovery-log.txt`](test-evidence/docker-recovery-log.txt) |
