# Software Requirements & Foundation Specification
**Course:** SENG 321 – Software Engineering Project  
**Project:** Appointment and Class Scheduling System  
**Current Milestone:** Sprint 4 – Final Release (`v1.1.0` / `sprint-4`)  
**API Contract Reference:** `openapi.yaml` (`v0.4.0`)  
**Last Updated:** December 21, 2026

---

## 1. Project Proposal & Problem Definition

### 1.1 Project Title
Appointment and Class Scheduling System

### 1.2 Problem Statement & Supporting Evidence
Nowadays, instructors and students primarily coordinate private tutoring, office hours, and academic mentoring sessions via instant messaging platforms (WhatsApp, Telegram, etc.) and direct phone calls. Relying on unstructured communication channels introduces recurring operational failures:
- **High Operational Overhead & Lost Time:** Finding a mutually suitable time slot involves extensive back-and-forth messaging, causing unnecessary friction and delayed scheduling.
- **Double-Booking & Concurrency Conflicts:** Manually maintained calendars and paper agendas frequently lead to scheduling conflicts (double-bookings), especially when multiple students request the same slot simultaneously.
- **Lack of Authorization & Audit Trails:** Instructors often manage bookings without formal pairing or institutional oversight, leading to untracked cancellations, lost lesson history, and zero traceability.
- **Absence of Centralized Validation:** Manual booking processes fail to enforce core operational rules programmatically (e.g., preventing availability creation in the past or enforcing authorization boundaries).

### 1.3 Stakeholder Identification & Analysis
The proposed system directly engages three primary operational stakeholders and institutional supervisors:

| Stakeholder | Role / Description | Core Needs & Expectations | System Impact |
| :--- | :--- | :--- | :--- |
| **Admin** | System Operator & Coordinator | Centralized user provisioning, role-filtered user listing, 1-to-1 student-instructor pairing management, and active pairing visibility. | Eliminates manual account handling and enforces verified academic pairings. |
| **Instructor** | Academic Tutor / Lecturer | Clear calendar visibility, availability slot creation/deletion, assigned student visibility (`My Students`), booking participant details, and prevention of double-bookings. | Automates schedule sharing and guarantees zero past-dated or conflicting bookings. |
| **Student** | Learner / Mentee | Real-time visibility into their single assigned instructor's available hours, one-click conflict-free reservation, and personal appointment tracking (`My Appointments`). | Removes messaging delays and eliminates reservation uncertainty. |
| **Course Supervisors** | SENG 321 Instructors & Evaluators | Strict adherence to SE best practices (Git-Flow, C4, OpenAPI, CI/CD, SonarQube Cloud, traceability). | Transparent grading through versioned artifacts, automated test suites, and clear role ownership. |

### 1.4 Proposed Solution & Expected Outcomes
The **Appointment and Class Scheduling System** provides a centralized, role-based platform built on an API-first architecture. The system automates the booking lifecycle through strict server-side validation and atomic concurrency controls.

- **Zero Double-Bookings (100% Conflict Prevention):** Utilizing atomic database transactions (Firebase Firestore transactions) to guarantee that simultaneous requests for the same slot strictly resolve with one success (`201 Created`) and subsequent conflicts (`409 Conflict`).
- **Rapid Booking Lifecycle:** Reducing the average appointment scheduling cycle from several hours of intermittent messaging down to under **15 seconds** of end-to-end user interaction.
- **Contract-Driven Consistency:** 100% adherence to the OpenAPI 3.1.0 specification (`openapi.yaml` `v0.4.0`), ensuring deterministic schema validation and decoupled frontend-backend workflows.
- **Strict Role Boundaries:** Enforcing JWT-based authorization where students only access their single assigned instructor's open slots and their own bookings, and cannot alter slot structures or view other students' private bookings.

### 1.5 Feasibility Assessment
- **Technical Feasibility:** The tech stack comprises proven technologies: **React** for a responsive single-page frontend, **Node.js/Express** for API routing and business logic execution, and **Firebase Firestore** as a managed document database offering atomic transaction guarantees. Contract linting (Redocly), mock servers (Prism), and automated test tooling (Jest, Vitest, Playwright, Firestore Emulator) support full-lifecycle verification.
- **Operational & Schedule Feasibility:** The project follows Agile/Scrum methodologies across four sprints. The delivered scope covers the Sprint 3 MVP (`US-01`–`US-05`, 24 SP) and Sprint 4 read-only appointment/assignment visibility enhancements (`US-06`–`US-07`, 5 SP; **29/29 SP total**), deliberately deferring non-critical features (lesson credits, payments, video conferencing, appointment cancellation) to Future Work.
- **Resource Feasibility:** The team consists of six distinct engineering roles. Development and deployment utilize free-tier and open-source tooling (GitHub Actions, SonarQube Cloud, Vercel, Render, Firebase Firestore, Docker Compose), requiring zero infrastructure budget.

### 1.6 Assumptions & Potential Risks

| Category | Risk Description | Likelihood / Impact | Mitigation Strategy |
| :--- | :--- | :---: | :--- |
| **Concurrency** | Multiple students booking the exact same availability slot concurrently. | Medium / High | Implemented via Firestore atomic transactions; server returns standard `409 SLOT_UNAVAILABLE` on race conditions (verified under 100 rounds × 10 concurrent requests). |
| **Authentication** | Unauthorized access or token tampering across role endpoints. | Low / High | Bearer JWT validation enforced globally on backend; caller identity and role are extracted directly from token claims rather than request payloads. |
| **Scope Creep** | Demands for video conferencing, payment/credit gateways, cancellation flows, or multi-channel notifications. | High / Medium | Formalized System Boundary specification (`docs/system-boundary.md`); out-of-scope items explicitly deferred to Future Work. |
| **Integration** | Discrepancies between frontend expectations and backend implementations. | Medium / High | Strict API-First design; `openapi.yaml` (`v0.4.0`) acts as the single source of truth, verified by automated linting, unit/integration, and E2E tests in CI. |

### 1.7 Open Source License Selection
This project is licensed under the **MIT License**. The MIT License is preferred because it is lightweight, flexible, and grants unrestricted rights to use, modify, and distribute the codebase without restrictive copyleft requirements.

---

## 2. System Vision Specification

### 2.1 Vision Statement
To provide a scalable, deterministic, and contract-driven scheduling infrastructure that eliminates operational communication overhead and appointment uncertainty. The system centralizes the private tutoring workflow by delivering strict role-based access control (Admin, Instructor, Student), automated calendar validations, read-only appointment and pairing visibility, and a zero-conflict reservation experience.

### 2.2 Target Users & Problem Context
- **Platform Administrators (Admins):** Operators requiring centralized governance over user credentials, institutional role assignments, 1-to-1 student-instructor pairings, and active assignment visibility.
- **Academic Mentors & Tutors (Instructors):** Educators seeking an automated scheduling interface that prevents overlapping or past-dated availability, protects booked slots from deletion, lists assigned students (`My Students`), and displays booking student details on booked slots.
- **Learners & Mentees (Students):** Students who require transparent, real-time calendar access to their single assigned instructor and a clear overview of their own scheduled appointments (`My Appointments`) without relying on erratic messaging threads.

### 2.3 System Responsibilities & Core Capabilities
- **Identity & Role Enforcement:** Authenticate users via JWT (`POST /auth/login`) and enforce endpoint-level RBAC permissions (`ADMIN`, `INSTRUCTOR`, `STUDENT`).
- **Pairing Governance & Visibility:** Enforce exclusive 1-to-1 student-instructor assignments (`POST /assignments`) and provide role-scoped assignment listings (`GET /assignments`).
- **Temporal Availability Management:** Allow instructors to create future availability slots (`POST /availability`), view their own slots (`GET /availability`), and delete only unbooked slots (`DELETE /availability/{id}`) while validating against past dates, overlaps, and chronological errors.
- **Atomic Concurrency Control & Appointment Visibility:** Manage simultaneous appointment reservations via Firestore transactions (`POST /appointments`) and expose role-scoped scheduled appointment details with optional time filtering (`GET /appointments`).
- **Standardized Error Semantics:** Deliver predictable, machine-readable JSON error codes (`UNAUTHORIZED`, `EMAIL_ALREADY_EXISTS`, `INSTRUCTOR_NOT_ASSIGNED`, `SLOT_UNAVAILABLE`, `SLOT_ALREADY_BOOKED`, `PAST_START_TIME`, `INVALID_TIME_RANGE`, `SLOT_OVERLAP`) across all endpoints.

---

## 3. System Boundary Specification

### 3.1 System Context & External Interactions
The scheduling system acts as a centralized application layer interacting with internal users and cloud/local infrastructure services.

```mermaid
graph TD
  subgraph Users [System Users]
    Admin[Admin]
    Instructor[Instructor]
    Student[Student]
  end

  subgraph SystemBoundary [Scheduling System Boundary]
    WebApp[React Frontend Client]
    APIServer[Node.js / Express Backend]
  end

  subgraph ExternalServices [External Infrastructure & Tooling]
    FirebaseDB[(Firebase Firestore / Local Emulator)]
    PrismMock[Prism Contract Mock Server]
  end

  Admin -->|HTTPS / REST API| WebApp
  Instructor -->|HTTPS / REST API| WebApp
  Student -->|HTTPS / REST API| WebApp

  WebApp -->|OpenAPI 3.1 Contract Requests| APIServer
  WebApp -.->|Development / Contract Testing| PrismMock

  APIServer -->|JWT Validation & Atomic Transactions| FirebaseDB
```

- **Database Engine (Firebase Firestore / Firestore Emulator):** The backend interacts with Firestore for persistent document storage (`users`, `userEmails`, `assignments`, `availabilities`, `appointments`) and relies on atomic transactions to prevent double-booking race conditions. The frontend **never** connects directly to the database.
- **Contract Mocking Tooling (Prism):** During development and contract verification, mock endpoints can be served directly from `openapi.yaml` (`v0.4.0`).

### 3.2 In-Scope Features (Sprint 4 / Release `v1.1.0`)
- **User, Role & Assignment Management (`US-01`, `US-02`, `US-07`):** JWT authentication (`POST /auth/login`); Admin user provisioning (`POST /users`) with duplicate email protection (`409 EMAIL_ALREADY_EXISTS`); role-filtered user listing (`GET /users`); exclusive 1-to-1 student-instructor assignment (`POST /assignments`); and role-scoped assignment visibility (`GET /assignments` for `INSTRUCTOR` "My Students" and `ADMIN` pairing overview).
- **Calendar & Availability Management (`US-03`, `US-04`):** Forward-looking slot creation (`POST /availability`) with past-date, time-range, and overlap validation; role-scoped availability queries (`GET /availability` with `from`/`to` filtering and `403 INSTRUCTOR_NOT_ASSIGNED` protection); and unbooked slot deletion (`DELETE /availability/{id}` with `409 SLOT_ALREADY_BOOKED` guard).
- **Appointment Booking & Visibility (`US-05`, `US-06`):** Atomic conflict-free booking (`POST /appointments` returning `201 Created` or `409 SLOT_UNAVAILABLE`); and role-scoped scheduled appointment visibility (`GET /appointments` with optional `from`/`to` filtering, Student **My Appointments** list & own-booked calendar indicators, and Instructor booked-slot student details).

### 3.3 Out-of-Scope / Deferred Features (Future Work)
- Lesson credit / quota management and balance enforcement during booking.
- Appointment cancellation and rescheduling (`DELETE /appointments/{id}`).
- Assigning multiple active instructors to a single student simultaneously.
- Direct integrations with WhatsApp, Telegram, email, or SMS notification gateways.
- Payment processing and billing modules.
- Built-in video calling, online meeting link management/sharing, screen sharing, or virtual whiteboard engines.
- File uploading, past lesson material storage, and homework assignment tracking.

### 3.4 Constraints & Assumptions
- **Architectural Constraint:** Strict API-first development conforming to `openapi.yaml` (`v0.4.0`).
- **Security Constraint:** Global Bearer JWT authentication required for all routes except `POST /auth/login` and health probes (`/health/live`, `/health/ready`).
- **Temporal Constraint:** All timestamps must use standard ISO-8601 UTC format.
- **Assumptions:** Users maintain active internet connectivity (or access to the local Docker Compose stack); user accounts are provisioned by an Admin (or local development seed script) before entering operational flows.

---

## 4. Product Backlog & Engineering Traceability

### 4.1 Epics Overview
- **Epic 1: Identity, User Provisioning & Authorization (`US-01`, `US-02`, `US-07`)**
- **Epic 2: Availability & Atomic Appointment Engine (`US-03`, `US-04`, `US-05`, `US-06`)**

### 4.2 Backlog Matrix

| Priority | ID | Issue | Epic | User Story | Acceptance Criteria | Estimate (SP) | Dependencies | Assigned Owner | Status |
| :---: | :---: | :---: | :--- | :--- | :--- | :---: | :--- | :--- | :---: |
| **1** | **US-01** | `#19` | Epic 1: Identity & Provisioning | As an **Admin**, I want to add new instructors and students to the system so that I can manage authorized users. | • User account is created with valid parameters (`201 Created`).<br>• Duplicate emails return `409 Conflict` (`EMAIL_ALREADY_EXISTS`); unauthorized callers receive `401`/`403`. | **5** | None (Root Story) | Furkan Çelebi (`@furkancelebi06`) | Done |
| **2** | **US-02** | `#20` | Epic 1: Identity & Provisioning | As an **Admin**, I want to list users by role and assign a student to a single instructor so that I can establish exclusive 1-to-1 authorization for taking lessons. | • Role-filtered user listing (`GET /users`) returns `200 OK`.<br>• 1-to-1 assignment (`POST /assignments`) persists with `201 Created`; returns `400`/`401`/`403`/`404` on invalid input, auth failure, or missing users. | **3** | US-01 | Furkan Çelebi (`@furkancelebi06`) | Done |
| **3** | **US-03** | `#21` | Epic 2: Availability & Booking | As an **Instructor**, I want to add my available teaching hours, view my own slots, and delete unbooked slots so that my assigned students can book appointments with me. | • Future non-overlapping slots return `201 Created`; past, invalid, or overlapping slots return `400 Bad Request`.<br>• Unbooked slots delete with `204 No Content`; booked slots return `409 Conflict` (`SLOT_ALREADY_BOOKED`). | **5** | US-01 | Eren Okat (`@erenokt3`) & Miraç Burak Esentürk (`@mburakesenturk`) | Done |
| **4** | **US-04** | `#22` | Epic 2: Availability & Booking | As a **Student**, I want to view only the available lesson hours of my single assigned instructor so that I can plan an appointment without seeing other students' private bookings. | • Returns only `AVAILABLE` slots of the assigned instructor (`200 OK`, or `[]` if none), supporting `from`/`to` filtering.<br>• Unassigned students or unauthorized `instructorId` queries receive `403 INSTRUCTOR_NOT_ASSIGNED`. | **3** | US-02, US-03 | Furkan Çelebi (`@furkancelebi06`) & Miraç Burak Esentürk (`@mburakesenturk`) | Done |
| **5** | **US-05** | `#23` | Epic 2: Availability & Booking | As a **Student**, I want to book an appointment for an available slot of my assigned instructor so that I can complete my lesson reservation safely. | • Atomic Firestore transaction locks the slot as `BOOKED` and returns `201 Created` (`SCHEDULED`).<br>• Concurrent/occupied bookings return `409 Conflict` (`SLOT_UNAVAILABLE`). | **8** | US-02, US-03, US-04 | Eren Okat (`@erenokt3`) & Miraç Burak Esentürk (`@mburakesenturk`) | Done |
| **6** | **US-06** | `#205` / `#221` | Epic 2: Availability & Booking | As a **Student** or **Instructor**, I want to view my scheduled appointments with participant details so that students can track their booked lessons and instructors can see which student booked each slot. | • `GET /appointments` returns role-scoped `SCHEDULED` appointments (`200 OK`, optional `from`/`to` filter, `400` on invalid range, `403` for `ADMIN`).<br>• Rendered in Student **My Appointments** / own-booked calendar indicators and Instructor `BOOKED` slot student details. | **3** | US-03, US-05 | Furkan Çelebi (`@furkancelebi06`) & Miraç Burak Esentürk (`@mburakesenturk`) | Done |
| **7** | **US-07** | `#205` / `#221` | Epic 1: Identity & Provisioning | As an **Instructor** or **Admin**, I want to view existing student-instructor assignments so that instructors can see their assigned students and administrators can review current pairings. | • `GET /assignments` returns assigned students for `INSTRUCTOR` (rendered in **My Students**) and all active pairings for `ADMIN` (`200 OK`, `403` for `STUDENT`). | **2** | US-02 | Furkan Çelebi (`@furkancelebi06`) & Miraç Burak Esentürk (`@mburakesenturk`) | Done |

### 4.3 Engineering Traceability
- **OpenAPI & SRS Integration:** All functional requirements map directly to `docs/SRS.md` (`FR-00`–`FR-11`), `docs/product-backlog.md`, and `openapi.yaml` (`v0.4.0`) endpoints: `POST /auth/login`, `POST /users`, `GET /users`, `POST /assignments`, `GET /assignments`, `POST /availability`, `GET /availability`, `DELETE /availability/{id}`, `POST /appointments`, and `GET /appointments`.
- **QA Strategy & Verification Alignment:** Every acceptance condition maps to automated unit, integration, concurrency, and Playwright E2E test suites documented in `docs/QA_Strategy.md` and `docs/Test_Report.md`, plus live UAT sign-off (`#139`, `#221`).