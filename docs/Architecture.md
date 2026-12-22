# Software Architecture Specification (C4 Model, Database Schema & ADRs)
## SENG 321 / BM 321 Software Engineering Project — Final Architecture

**Project Name:** Appointment and Class Scheduling System  
**Lead Architect & Technical Lead:** Eren Okat ([@erenokt3](https://github.com/erenokt3) — Student ID: 230204008)  
**Academic Term:** Fall 2026  
**Institution:** Ankara Science University — Department of Computer Engineering  
**API Specification Source:** [`openapi.yaml`](../openapi.yaml) (OpenAPI 3.1.0 — Contract v0.4.0)  

---

## 1. Architectural Overview & Design Philosophy

The **Appointment and Class Scheduling System** is implemented as a **Contract-First, Layered Modular Monolith** with a decoupled Single-Page Application (SPA) frontend and a stateless REST API backend. It establishes deterministic scheduling boundaries for private tutoring and academic mentoring, eliminating operational communication overhead and double-booking collisions.

### Core Architectural Principles
1. **Contract-Driven Single Source of Truth:** The OpenAPI 3.1.0 contract (`openapi.yaml`, v0.4.0) defines all endpoints, data schemas, HTTP status codes, and RFC 7807 error codes before client or backend implementation commences.
2. **Layered Decoupling:** Presentation, API routing, validation, business domain services, and repository persistence layers are strictly isolated. Repositories are injected via `createApp({ userRepo, assignmentRepo, availabilityRepo, appointmentRepo })`, enabling fast in-memory unit/integration tests alongside Cloud Firestore and the Local Emulator.
3. **Deterministic Concurrency & Atomicity:** Appointment booking enforces ACID transaction locks at the database engine level (`db.runTransaction()` in Firestore) to guarantee zero double-bookings under simultaneous requests, while user registration guarantees race-safe email uniqueness via atomic batched writes to `users` and `userEmails`.
4. **Stateless Zero-Trust Security:** Client identity (`userId`) and authorization (`role`) are derived exclusively from cryptographically signed Bearer JSON Web Tokens (JWT) via server-side middleware, prohibiting caller ID spoofing in request bodies.

---

## 2. C4 Architecture Model

The system architecture is documented using the **C4 model** (Context, Containers, Components, and Deployment — see [`Deployment_Architecture.md`](Deployment_Architecture.md) for C4 Level 4).

### 2.1 C4 Level 1: System Context Diagram

The System Context diagram illustrates the platform's boundaries, human actors, and external platform services.

```mermaid
graph TD
  subgraph Actors [Human Users & Roles]
    Admin["<b>Admin (Operator)</b><br/>[Person]<br/>Creates instructor/student accounts and manages student-instructor pairings"]
    Instructor["<b>Instructor (Tutor)</b><br/>[Person]<br/>Publishes/deletes availability slots, views assigned students and booked lessons"]
    Student["<b>Student (Mentee)</b><br/>[Person]<br/>Views assigned instructor's open slots, books lessons, and views booked appointments"]
  end

  subgraph SystemScope [Core System Boundary]
    SchedulingSystem["<b>Appointment and Class Scheduling Platform</b><br/>[Software System]<br/>Provides authenticated calendar publication, role-based queries, and atomic appointment booking"]
  end

  subgraph ExternalSystems [External Platforms & Services]
    FirebaseService["<b>Google Cloud Firestore</b><br/>[External Managed Database]<br/>Provides document persistence, batched unique-email writes, and ACID transaction locks"]
    HostingPlatforms["<b>Vercel & Render</b><br/>[Cloud Hosting Providers]<br/>Serves the React SPA over HTTPS CDN (Vercel) and hosts the Express API container (Render)"]
  end

  Admin -->|HTTPS / Manages users & pairings| SchedulingSystem
  Instructor -->|HTTPS / Manages slots & views bookings| SchedulingSystem
  Student -->|HTTPS / Views availability & books lessons| SchedulingSystem

  SchedulingSystem -->|Firebase Admin SDK / gRPC TLS| FirebaseService
  SchedulingSystem -.->|Deployed & served via| HostingPlatforms
```

---

### 2.2 C4 Level 2: Container Diagram

The Container diagram illustrates the runtime containers, protocols, and ports in both production (Vercel + Render + Cloud Firestore) and local Docker evaluation (`docker compose up --build`).

```mermaid
graph TD
  subgraph ClientSide [Client Runtime - Browser]
    SPA["<b>Single-Page Application (SPA)</b><br/>[Container: React 19 / Vite / Tailwind CSS v4]<br/>Delivers responsive role-based screens (Screens 1-4) with React Router v7 and native fetch client (src/api/client.js)."]
  end

  subgraph ServerSide [Backend API Runtime - Node.js 22 Container]
    APIServer["<b>REST API Server</b><br/>[Container: Node.js 22 LTS / Express 5]<br/>Implements OpenAPI 3.1 v0.4.0 endpoints, validates inputs via validators.js, enforces JWT RBAC, and executes atomic Firestore transactions."]
  end

  subgraph DataLayer [Database Engine]
    FirestoreDB[("<b>Cloud Firestore / Local Emulator</b><br/>[Container: Google Cloud Firestore or Firebase Emulator]<br/>Stores users, userEmails, assignments, availabilities, and appointments with ACID transactions.")]
  end

  SPA -->|HTTPS / REST JSON / RFC 6750 Bearer JWT| APIServer
  APIServer -->|Firebase Admin SDK / gRPC TLS or Local Port 8080| FirestoreDB
```

#### Container Responsibilities & Technology Stack
| Container | Actual Implementation Stack | Packaging / Hosting Target | Protocol / Port | Operational Responsibility |
|:---|:---|:---|:---|:---|
| **Frontend SPA** | React 19 (JSX), Vite, Tailwind CSS v4, React Router v7, native `fetch` API client (`frontend/src/api/client.js`) | Production: Vercel (`seng321-scheduling.vercel.app`)<br/>Local Docker: `public.ecr.aws/docker/library/node:22-alpine` build + `public.ecr.aws/nginx/nginx-unprivileged:1.27-alpine` | HTTPS (443) / Local HTTP (`5173`) | Client-side routing, `ProtectedRoute` role guards, `sessionStorage` JWT persistence, automatic logout on `401`. Zero direct database access. |
| **Backend API** | Node.js 22 LTS, Express 5, `jsonwebtoken`, `bcryptjs`, `firebase-admin`, custom `validators.js` | Production: Render (`appointment-and-class-scheduling-system.onrender.com`)<br/>Local Docker: `public.ecr.aws/docker/library/node:22-alpine` non-root container | HTTPS (443) / Local HTTP (`3000`) | Request validation, JWT issuance & RBAC enforcement, domain business logic, atomic Firestore transaction coordination, RFC 7807 error responses. |
| **Database (Production)** | Google Cloud Firestore (Native Mode, project `seng321-scheduling`) | Managed Google Cloud | gRPC / TLS (443) | Persistent storage for all 5 collections with pessimistic server-side transaction locking. |
| **Database (Local Demo)** | Firebase Local Emulator Suite (`firebase-tools@14`) | Docker (`docker/firebase-emulator/Dockerfile`: `public.ecr.aws/docker/library/node:22-alpine` + Java 21) | HTTP (`8080` Firestore, `4000` Emulator UI) | Zero-credential offline persistence container for `docker compose up --build` evaluation, automated CI smoke tests, and E2E testing. |
| **Demo Seed Job (Local)** | `backend/scripts/seed.js` (`npm run seed`) | Docker one-shot container (`backend-seed`) | Internal Docker network | Automatically provisions local demo accounts (`admin@example.com`, `instructor@example.com`, `student@example.com`) on stack startup; idempotent. |

> **Note on Developer Mocking Tooling:** During Sprints 1–2 (before backend implementation existed), Stoplight Prism CLI on **port `4010`** (`npx @stoplight/prism-cli@5 mock openapi.yaml -p 4010`) was used as an optional local contract-mocking server. It is not part of the deployed runtime stack.

#### Local Evaluation & Docker-Compose Architecture
To satisfy single-command reproducible evaluation:
- **Single-Command Orchestration:** `docker compose up --build` launches `firebase-emulator`, `backend-seed`, `backend`, and `frontend` on an isolated bridge network with healthchecks and readiness ordering.
- **Offline Zero-Credential Grading:** Evaluators and juries can run the entire platform locally with zero cloud keys or billing setup while preserving full Firestore transaction semantics.

---

### 2.3 C4 Level 3: Component Diagram (Backend API Container)

The Component diagram maps directly to the implemented directory structure in `backend/src/`.

```mermaid
graph TD
  subgraph ExpressApp [Node.js 22 / Express 5 API Server - backend/src/]
    subgraph RoutingLayer [Routing Layer - src/routes/]
      HealthRouter["<b>Health Router</b><br/>[health.routes.js]<br/>GET /health, GET /health/ready"]
      ApiRouter["<b>API Router</b><br/>[api.routes.js]<br/>POST /auth/login<br/>GET & POST /users<br/>GET & POST /assignments<br/>GET, POST & DELETE /availability<br/>GET & POST /appointments"]
    end

    subgraph SecurityMiddleware [Middleware & Validation - src/middleware/ & src/validation/]
      CorsMiddleware["<b>CORS Middleware</b><br/>[cors.js]<br/>Enforces CORS_ORIGINS allowlist"]
      AuthMiddleware["<b>Auth & RBAC Middleware</b><br/>[auth.js]<br/>Verifies Bearer JWT, sets req.user, enforces requireRole()"]
      RequestValidators["<b>Request Validators</b><br/>[validators.js]<br/>Zero-dependency schema, email, ID, and ISO-8601 validators"]
      ErrorHandler["<b>RFC 7807 Error Handler</b><br/>[errorHandler.js & ApiError.js]<br/>Formats all failures as application/problem+json"]
    end

    subgraph BusinessLogicLayer [Domain Services - src/services/]
      AuthService["<b>Auth Service</b><br/>[authService.js & password.js]<br/>bcrypt verification, HS256 JWT signing"]
      UserService["<b>User Service</b><br/>[userService.js]<br/>Account creation, role filtering, hash stripping"]
      AssignmentService["<b>Assignment Service</b><br/>[assignmentService.js]<br/>Student-instructor pairing upsert & role-scoped listing"]
      AvailabilityService["<b>Availability Service</b><br/>[availabilityService.js]<br/>Future slot validation, overlap check, deletion guards"]
      AppointmentService["<b>Appointment Service</b><br/>[appointmentService.js]<br/>Coordinates atomic booking & role-scoped appointment listing"]
    end

    subgraph PersistenceLayer [Repositories - src/repositories/]
      UserRepo["<b>User Repository</b><br/>[userRepository.js]<br/>users + userEmails atomic batch"]
      AssignmentRepo["<b>Assignment Repository</b><br/>[assignmentRepository.js]<br/>assignments keyed by studentId"]
      AvailRepo["<b>Availability Repository</b><br/>[availabilityRepository.js]<br/>availabilities CRUD & overlap queries"]
      ApptRepo["<b>Appointment Repository</b><br/>[appointmentRepository.js]<br/>Firestore runTransaction() booking & listing"]
    end
  end

  ClientApp[React 19 Frontend SPA] -->|HTTPS REST JSON| CorsMiddleware
  CorsMiddleware --> HealthRouter
  CorsMiddleware --> ApiRouter
  ApiRouter --> AuthMiddleware

  ApiRouter --> AuthService
  ApiRouter --> UserService
  ApiRouter --> AssignmentService
  ApiRouter --> AvailabilityService
  ApiRouter --> AppointmentService

  AuthService --> RequestValidators
  UserService --> RequestValidators
  AssignmentService --> RequestValidators
  AvailabilityService --> RequestValidators
  AppointmentService --> RequestValidators

  AuthService --> UserRepo
  UserService --> UserRepo
  AssignmentService --> UserRepo
  AssignmentService --> AssignmentRepo
  AvailabilityService --> AvailRepo
  AvailabilityService --> AssignmentRepo
  AppointmentService --> ApptRepo
  AppointmentService --> AvailRepo
  AppointmentService --> UserRepo

  ErrorHandler -.->|application/problem+json| ClientApp
```

---

## 3. Concurrency Architecture & Double-Booking Mitigation

Double-booking is the highest-severity domain risk in lesson scheduling. The system eliminates race conditions through a **Distributed Atomic Read-Modify-Write** transaction in `backend/src/repositories/appointmentRepository.js`.

### Concurrency Sequence Model
When two or more students simultaneously request `POST /appointments` for the same open slot, Firestore's pessimistic transaction locking enforces strict serializability:

```mermaid
sequenceDiagram
  autonumber
  actor StudentA as Student A (Client)
  actor StudentB as Student B (Client)
  participant API as Appointment Engine (appointmentRepository.js)
  participant DB as Cloud Firestore Transaction Engine

  Note over StudentA,StudentB: Both students submit POST /appointments for avail_101 simultaneously

  StudentA->>+API: POST /appointments {availabilityId: "avail_101"} [JWT: StudentA]
  StudentB->>+API: POST /appointments {availabilityId: "avail_101"} [JWT: StudentB]

  API->>+DB: Begin Transaction A (db.runTransaction)
  API->>+DB: Begin Transaction B (db.runTransaction)

  DB-->>API: Tx A: Read availabilities/avail_101 -> status = "AVAILABLE"
  DB-->>API: Tx A: Read assignments/stu_A -> instructorId matches
  Note over DB: Transaction A holds lock and commits first

  API->>DB: Tx A: Set appointments/apt_701 (status: SCHEDULED)
  API->>DB: Tx A: Update availabilities/avail_101 -> status = "BOOKED"
  DB-->>API: Tx A: Commit SUCCESS
  API-->>StudentA: 201 Created (Appointment Confirmed)

  Note over DB: Transaction B executes / retries against committed snapshot

  DB-->>API: Tx B: Read availabilities/avail_101 -> status = "BOOKED"
  API->>API: Check fails: status !== "AVAILABLE"
  API-->>DB: Tx B: Abort (no writes)
  API-->>-StudentB: 409 Conflict: SLOT_UNAVAILABLE (RFC 7807)
```

### Concurrency Guarantees & Verified Evidence
- **Atomic Booking (ADR-03):** Slot read (`availabilities/{id}`), past-time check (`400 PAST_START_TIME`), assignment check (`assignments/{studentId}` → `403 INSTRUCTOR_NOT_ASSIGNED`), availability status check (`409 SLOT_UNAVAILABLE`), appointment creation, and slot update to `BOOKED` execute inside a single `db.runTransaction()`.
- **Race-Safe Email Uniqueness:** User creation (`userRepository.js`) writes `users/{userId}` and `userEmails/{sha256(normalizedEmail)}` in one atomic Firestore `batch().create()` call, returning `409 EMAIL_ALREADY_EXISTS` on concurrent duplicate registrations without query-inside-transaction lock contention.
- **Empirical Verification:** Verified via 2-way and 5-way Jest stress tests (`backend/tests/appointments.test.js`) and **100/100 rounds of 10 parallel bookings** on the Firestore Emulator (`docs/test-evidence/qa_results.md`), yielding exactly **1 `201 Created`**, **9 `409 SLOT_UNAVAILABLE`**, and **0 double bookings** per round.

---

## 4. Database Schema (Cloud Firestore Persistence Model)

The database layer uses **Google Cloud Firestore** (Native Mode) with **5 top-level collections** defined in `backend/src/config/collections.js`. No sub-collections are used, keeping queries flat and transaction reads predictable.

### 4.1 Entity-Collection Relationship Overview

```mermaid
erDiagram
  USERS ||--|| USER_EMAILS : "uniqueness index (sha256)"
  USERS ||--o| ASSIGNMENTS : "student (doc id = studentId)"
  USERS ||--o{ ASSIGNMENTS : "instructor (instructorId)"
  USERS ||--o{ AVAILABILITIES : "publishes (instructorId)"
  AVAILABILITIES ||--o| APPOINTMENTS : "reserved by (availabilityId)"
  USERS ||--o{ APPOINTMENTS : "books (studentId)"

  USERS {
    string id PK "Auto-generated Firestore ID"
    string name "Full display name"
    string email "Normalized lowercase unique email"
    string passwordHash "bcrypt hash (never returned by API)"
    string role "ADMIN | INSTRUCTOR | STUDENT"
    timestamp createdAt "Server timestamp"
  }

  USER_EMAILS {
    string emailHash PK "Document ID = sha256(lowercase email)"
    string userId FK "References users/{id}"
    timestamp createdAt "Server timestamp"
  }

  ASSIGNMENTS {
    string studentId PK "Document ID = studentId (1 instructor max)"
    string instructorId FK "References users/{id} (INSTRUCTOR)"
    string assignedBy FK "Admin userId from JWT"
    timestamp assignedAt "Server timestamp"
  }

  AVAILABILITIES {
    string id PK "Auto-generated Firestore ID"
    string instructorId FK "References users/{id} (INSTRUCTOR)"
    string startTime "ISO-8601 UTC date-time"
    string endTime "ISO-8601 UTC date-time (> startTime)"
    string status "AVAILABLE | BOOKED"
    timestamp createdAt "Server timestamp"
    timestamp updatedAt "Server timestamp (on status change)"
  }

  APPOINTMENTS {
    string id PK "Auto-generated Firestore ID"
    string availabilityId FK "References availabilities/{id}"
    string studentId FK "References users/{id} (STUDENT)"
    string status "SCHEDULED | CANCELLED | COMPLETED"
    timestamp createdAt "Server timestamp"
  }
```

### 4.2 Detailed Collection Specifications

| Collection (`collections.js`) | Document ID Strategy | Fields & Types | Structural Invariants & Access Pattern |
|:---|:---|:---|:---|
| `users` | Auto-generated Firestore ID | `name` (`string`), `email` (`string`, trimmed lowercase), `passwordHash` (`string`, bcrypt), `role` (`ADMIN` \| `INSTRUCTOR` \| `STUDENT`), `createdAt` (`Timestamp`) | Queried by `email` on login (`findByEmail`), by `role` on `GET /users`, and by document ID (`findById`). `passwordHash` is stripped before every API response (NFR-S4). |
| `userEmails` | `sha256(normalizedEmail)` | `userId` (`string`), `createdAt` (`Timestamp`) | Companion uniqueness index written atomically with `users/{id}` in a single `batch().create()`. Duplicate registrations fail deterministically with gRPC `ALREADY_EXISTS` → HTTP `409 EMAIL_ALREADY_EXISTS`. |
| `assignments` | `studentId` | `studentId` (`string`), `instructorId` (`string`), `assignedBy` (`string`), `assignedAt` (`Timestamp`) | Keying by `studentId` structurally enforces **at most one active instructor per student** (SRS FR-04): re-assigning overwrites the same document (`upsert`). Queried by `studentId` (direct doc lookup in transactions) and by `instructorId` (`GET /assignments`). |
| `availabilities` | Auto-generated Firestore ID | `instructorId` (`string`), `startTime` (`string`, ISO-8601), `endTime` (`string`, ISO-8601), `status` (`AVAILABLE` \| `BOOKED`), `createdAt` (`Timestamp`), `updatedAt` (`Timestamp`, optional) | Queried by `instructorId` with chronological sorting and overlap checks (`a.start < b.end && a.end > b.start`). Deletion is permitted only when `status === 'AVAILABLE'`; booked slots return `409 SLOT_ALREADY_BOOKED`. |
| `appointments` | Auto-generated Firestore ID | `id` (`string`), `availabilityId` (`string`), `studentId` (`string`), `status` (`SCHEDULED` \| `CANCELLED` \| `COMPLETED`), `createdAt` (`Timestamp`) | Created exclusively inside `db.runTransaction()` alongside setting `availabilities/{availabilityId}.status = 'BOOKED'`. Queried by `studentId` (`STUDENT` view) or resolved against instructor `availabilities` (`INSTRUCTOR` view) in `GET /appointments`. |

---

## 5. Layered Architecture & Data Flow

The platform enforces a **4-Layer Architecture** with strict dependency direction (top-to-bottom):

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ 1. PRESENTATION LAYER (Client: React 19 + Vite + Tailwind CSS v4 SPA)    │
│    - Role-based screens: Login (1), Admin (2), Instructor (3), Student(4)│
│    - ProtectedRoute guards, AuthProvider (sessionStorage + 401 logout)   │
│    - Shared native fetch client (frontend/src/api/client.js)             │
└───────────────────────────────────┬──────────────────────────────────────┘
                                    │ HTTPS / REST JSON (Bearer JWT)
┌───────────────────────────────────▼──────────────────────────────────────┐
│ 2. API & MIDDLEWARE LAYER (Node.js 22 / Express 5 — src/routes, middleware)
│    - CORS allowlist enforcement (cors.js)                                │
│    - RFC 6750 Bearer JWT verification & role guards (auth.js)            │
│    - Zero-dependency input validation (src/validation/validators.js)     │
│    - RFC 7807 Problem Details global error handler (errorHandler.js)     │
└───────────────────────────────────┬──────────────────────────────────────┘
                                    │ Service Method Invocations
┌───────────────────────────────────▼──────────────────────────────────────┐
│ 3. BUSINESS LOGIC & DOMAIN LAYER (src/services/)                         │
│    - AuthService, UserService, AssignmentService                         │
│    - AvailabilityService (future/overlap/delete guards)                  │
│    - AppointmentService (booking & role-scoped listing)                  │
└───────────────────────────────────┬──────────────────────────────────────┘
                                    │ Repository Interface (DI)
┌───────────────────────────────────▼──────────────────────────────────────┐
│ 4. DATA ACCESS & PERSISTENCE LAYER (src/repositories/ -> Cloud Firestore)│
│    - 5 Collections: users, userEmails, assignments, availabilities,      │
│      appointments (swappable with in-memory stand-ins for Jest tests)    │
│    - Atomic batch().create() & db.runTransaction() locking               │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 6. Architectural Decision Records (ADRs)

### ADR-01: Adoption of Contract-First Architecture (OpenAPI 3.1.0)
- **Status:** Accepted (Sprint 1, Updated to v0.4.0 in Sprint 4)
- **Context:** Parallel frontend, backend, and QA development risks integration drift across field names, status codes, and error payloads.
- **Decision:** Maintain [`openapi.yaml`](../openapi.yaml) (OpenAPI 3.1.0) as the single source of truth, automatically linted by Redocly CLI in CI on every Pull Request. During Sprints 1–2, Stoplight Prism (port `4010`) served contract mocks prior to backend completion.
- **Consequences:** Eliminated API integration mismatches across all 10 contract operations and enabled 100% status-code scenario traceability in QA.

### ADR-02: Technology Stack & Multi-Environment Deployment Strategy
- **Status:** Accepted (Implemented in Sprint 3, Aligned in Sprint 4)
- **Context:** The platform requires responsive role-based screens, zero cloud budget (free-tier hosting), native document-level ACID transactions, and single-command offline local reproducibility (`docker compose up --build`).
- **Decision:**
  - **Frontend:** React 19 (JSX) + Vite + Tailwind CSS v4 + React Router v7, hosted on **Vercel** in production (with `frontend/vercel.json` SPA rewrites) and packaged as a multi-stage Docker container (`public.ecr.aws/docker/library/node:22-alpine` → non-root `public.ecr.aws/nginx/nginx-unprivileged:1.27-alpine` on port `5173`) locally.
  - **Backend:** Node.js 22 LTS + Express 5, hosted on **Render** in production and packaged as a non-root `public.ecr.aws/docker/library/node:22-alpine` container on port `3000` locally.
  - **Database:** **Google Cloud Firestore** in production (`seng321-scheduling`) and **Firebase Local Emulator Suite** (`firebase-tools@14` on `public.ecr.aws/docker/library/node:22-alpine` + Java 21) via `docker-compose.yml` for zero-credential local execution and CI smoke tests.
- **Consequences:** Evaluators can launch the full system offline with one command while also testing a live HTTPS production deployment. Trade-off: Render's free tier sleeps after 15 minutes of inactivity (~50 s cold start), documented in `README.md`.

### ADR-03: Concurrency Control via Firestore Transactions & Atomic Batches
- **Status:** Accepted (Verified 100/100 in Sprint 3 QA)
- **Context:** Simultaneous booking attempts on the same slot or concurrent registrations with the same email can corrupt state under non-atomic read-then-write logic.
- **Decision:**
  1. Execute appointment booking inside `db.runTransaction()`, reading `availabilities/{id}` and `assignments/{studentId}` directly by document ID (avoiding emulator query-in-transaction lock issues) before atomically writing the appointment and marking the slot `BOOKED`.
  2. Enforce case-insensitive email uniqueness using a companion `userEmails/{sha256(email)}` document written in one atomic `batch().create()` with `users/{id}`.
- **Consequences:** Zero double bookings (`409 SLOT_UNAVAILABLE`) and zero duplicate emails (`409 EMAIL_ALREADY_EXISTS`) under concurrent load, verified across unit tests and 10×100 emulator stress runs.

### ADR-04: Stateless JWT Authentication & Server-Side Claims Derivation
- **Status:** Accepted (Implemented in Sprint 3)
- **Context:** Protected endpoints must authenticate callers without server-side session storage and prevent horizontal/vertical privilege escalation or caller ID spoofing.
- **Decision:** `AuthService` signs HS256 Bearer JWTs (`sub` = `userId`, `role` = uppercase role) upon `POST /auth/login`. `auth.js` verifies the token on every protected route and attaches `req.user`. Client-supplied identity fields (such as `studentId` in `POST /appointments` or `assignedBy` in `POST /assignments`) are ignored in favor of `req.user.id`.
- **Consequences:** Stateless horizontal scalability on Render, zero session synchronization overhead, and verified immunity against ID spoofing (NFR-S3).

### ADR-05: Zero-Dependency Request Validators & Anti-Enumeration Access Control
- **Status:** Accepted (Sprint 3 Implementation, Formalized in Sprint 4)
- **Context:** Two architectural trade-offs emerged during implementation and QA:
  1. Adding a runtime JSON-schema engine (Ajv) for 8–10 small payloads added unnecessary dependency weight and custom error-formatting boilerplate compared to domain-tailored RFC 7807 messages.
  2. QA Issue #133 identified that `GET /availability?instructorId=<nonexistent>` returned `403 INSTRUCTOR_NOT_ASSIGNED` rather than `404 RESOURCE_NOT_FOUND`.
- **Decision:**
  1. Implement lightweight, zero-dependency validators in `backend/src/validation/validators.js` with full unit test coverage (96.7% statements), keeping the API container minimal and error codes explicit (`VALIDATION_ERROR`, `PAST_START_TIME`, `INVALID_TIME_RANGE`, `SLOT_OVERLAP`, `ROLE_MISMATCH`).
  2. Retain `403 INSTRUCTOR_NOT_ASSIGNED` uniformly for any `instructorId` other than the student's assigned instructor (including nonexistent IDs) to prevent instructor ID enumeration and avoid an unnecessary extra Firestore read.
- **Consequences:** Faster cold starts, smaller dependency surface (zero `npm audit` vulnerabilities), stronger privacy/security boundaries, and 100% alignment across `openapi.yaml`, backend code, and QA scenarios.

---

## 7. Traceability to Final Submission Deliverables & Rubric Alignment

| BM321 Final Requirement | Architectural Implementation | Reference Location |
|:---|:---|:---|
| **C4 Context, Container & Component Models** | C4 Levels 1–3 aligned 100% with React 19 SPA, Express 5 API (`validators.js`), and Firestore | Sections 2.1 – 2.3 |
| **C4 Deployment Architecture** | Production (Vercel + Render + Cloud Firestore) & Local (`docker-compose.yml`) topology | [`docs/Deployment_Architecture.md`](Deployment_Architecture.md) |
| **Database Schema Documentation** | Complete 5-collection Firestore ER model (`users`, `userEmails`, `assignments`, `availabilities`, `appointments`) | Section 4 & [`docs/UML_Diagrams.md`](UML_Diagrams.md) §5.2 |
| **Concurrency & Reliability Guarantees** | Atomic `runTransaction()` booking + batched `userEmails` uniqueness, verified 100/100 | Section 3 & [`docs/Test_Report.md`](Test_Report.md) §6 |
| **Architectural Decision Records & Trade-offs** | ADR-01 through ADR-05 documenting key decisions and trade-offs for jury defense | Section 6 |
| **OpenAPI Contract Synchronization** | OpenAPI 3.1.0 (`v0.4.0`) with all 10 operations, RFC 7807 `400` codes, and 0 Redocly lint errors | [`openapi.yaml`](../openapi.yaml) |
