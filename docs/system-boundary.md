# System Boundary Specification

This document defines the architectural boundary, operational context, external interfaces, in-scope deliverables, and explicit out-of-scope exclusions for the **Appointment and Class Scheduling System**.

**Release Version:** Sprint 4 – Final Release (`v1.1.0` / `sprint-4`)  
**API Contract Reference:** `openapi.yaml` (`v0.4.0`)  
**Last Updated:** December 21, 2026

---

## 1. System Context & External Interactions
The scheduling system acts as a centralized application layer interacting with internal users and cloud/local infrastructure services.

### Context Diagram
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

### External System Interactions
- **Database Engine (Firebase Firestore / Firestore Emulator):** The backend interacts with Firestore for persistent document storage (`users`, `userEmails`, `assignments`, `availabilities`, `appointments`) and relies on atomic transactions to prevent race conditions during booking. The frontend **never** connects directly to the database.
- **Contract Mocking Tooling (Prism):** During development and contract verification, mock endpoints can be served directly from `openapi.yaml` (`v0.4.0`) to keep frontend and backend workflows decoupled.

---

## 2. In-Scope Features (Sprint 4 / Release `v1.1.0`)
- **User, Role & Assignment Management (`US-01`, `US-02`, `US-07`):**
  - Role-based account definitions (`ADMIN`, `INSTRUCTOR`, `STUDENT`) and JWT authentication (`POST /auth/login`).
  - Admin user provisioning (`POST /users`) with duplicate email checks returning `409 Conflict` (`EMAIL_ALREADY_EXISTS`) and role-filtered user listing (`GET /users`).
  - Exclusive 1-to-1 student-to-instructor assignment (`POST /assignments`) persisted in the database.
  - Role-scoped read-only assignment listing (`GET /assignments`): instructors view their assigned students (**My Students**), administrators review all active pairings, and students receive `403 Forbidden`.
- **Calendar & Availability Management (`US-03`, `US-04`):**
  - Forward-looking availability slot creation by instructors (`POST /availability`) with strict validation disallowing past start times, invalid date ranges, or overlapping intervals (`400 Bad Request`).
  - Deletion of unbooked (`AVAILABLE`) slots (`DELETE /availability/{id}` returning `204 No Content`), while protecting `BOOKED` slots (`409 Conflict` – `SLOT_ALREADY_BOOKED`).
  - Role-scoped availability queries (`GET /availability`) supporting optional `from`/`to` time bounds (`400` on invalid range), hiding booked slots from students, and returning `403 INSTRUCTOR_NOT_ASSIGNED` for unassigned students or unauthorized `instructorId` queries.
- **Appointment Booking & Visibility (`US-05`, `US-06`):**
  - Atomic booking of available slots (`POST /appointments`) returning `201 Created` (`SCHEDULED`) and deterministic race-condition handling returning `409 Conflict` (`SLOT_UNAVAILABLE`).
  - Role-scoped read-only appointment visibility (`GET /appointments`) with optional `from`/`to` filtering: students view their own booked lessons (**My Appointments** and own-booked calendar indicators), instructors see booking student details on their `BOOKED` slots, and administrators receive `403 Forbidden`.
  - Automatic identity and role derivation from JWT claims (callers cannot spoof user IDs in request bodies).

---

## 3. Out-of-Scope / Deferred Features (Future Work)
The following capabilities are deliberately excluded from release `v1.1.0` (`sprint-4`) to maintain architectural focus, protect atomic booking integrity, and meet semester delivery timelines:
- **Lesson Credit / Quota Management & Payment Processing:** No lesson credit balances, quota enforcement during booking, invoicing, or external payment gateways (Stripe, Iyzico, etc.).
- **Appointment Cancellation & Rescheduling:** No cancellation or rescheduling endpoints (`DELETE /appointments/{id}`) for confirmed bookings.
- **Multi-Instructor Assignment:** Each student remains limited to a single active instructor in `v1.1.0`.
- **Automated Messaging & Notification Gateways:** No direct integration with WhatsApp Business API, Telegram bots, email, or SMS carriers; feedback remains client-side and HTTP response-based.
- **Live Video Conferencing, Online Meeting Links & Whiteboards:** No proprietary WebRTC, video/audio streaming, virtual whiteboards, or external meeting link storage/sharing.
- **File Management & Assignment Submissions:** No cloud bucket storage for homework uploads, lecture notes, or syllabus distribution.

---

## 4. System Constraints & Assumptions

### Constraints
- **Architectural Constraint (API-First):** All client-server communication must strictly conform to `openapi.yaml` (`v0.4.0`); backend endpoints and client services cannot deviate from the defined schema.
- **Security Constraint:** Except for `POST /auth/login` and health probes (`/health/live`, `/health/ready`), all routes require a valid Bearer JWT. User roles are validated server-side on every protected request.
- **Temporal Constraint:** All timestamps must be represented in ISO-8601 UTC format (`YYYY-MM-DDTHH:mm:ssZ`) to prevent timezone inconsistencies across clients.
- **Platform Constraint:** Release `v1.1.0` targets responsive modern desktop and mobile web browsers; native mobile wrappers are not supported.

### Assumptions
- Instructors and students are provisioned by an Admin (or the local development seed script) prior to entering the scheduling workflow.
- Users maintain reliable internet connectivity (or access to the local Docker Compose stack) during scheduling actions.
- Each private lesson appointment occupies exactly one contiguous availability slot created by the instructor.