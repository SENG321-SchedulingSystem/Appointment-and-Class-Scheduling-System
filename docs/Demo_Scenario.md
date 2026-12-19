# Sprint 4 Live Jury Demo Scenario

This document defines the end-to-end live demonstration script, pre-demo verification checklist, fault-injection recovery procedure, time-boxed speaker allocation, and architectural defense notes for the **Appointment and Class Scheduling System** final jury presentation.

**Document Version:** 2.0 (Sprint 4 – Final Release, Post-PR `#206` Live UI Update)  
**Target Release:** `v1.0.0` (`US-01`–`US-07`, 29/29 SP Delivered)  
**API Contract Reference:** `openapi.yaml` (`v0.4.0`)  
**Product Owner:** Miraç Burak Esentürk (`@mburakesenturk`)  
**Last Updated:** December 19, 2026

---

## 1. Demo Environments & Access URLs

| Environment | Component | URL / Command | Notes |
| :--- | :--- | :--- | :--- |
| **Production (Primary)** | Frontend (Vercel) | `https://seng321-scheduling.vercel.app` | Deployed from `develop` / release branch (includes PR `#206` UI) |
| **Production (Primary)** | Backend API (Render) | `https://appointment-and-class-scheduling-system.onrender.com` | Express/Node.js API connected to Cloud Firestore |
| **Production (Health)** | Readiness Probe | `https://appointment-and-class-scheduling-system.onrender.com/health/ready` | Must return `200 OK` (`{"status":"ready","firestore":"reachable"}`) |
| **Local Fallback / Ops** | Full Stack (Docker) | `docker compose up -d --build` | Used for local backup and one-command fault recovery demo |

---

## 2. Pre-Demo Checklist (T-15 Minutes)

Complete all checks before the jury enters the room:

1. **Wake Up Render Backend (Cold-Start Mitigation):**
   - Open `https://appointment-and-class-scheduling-system.onrender.com/health/ready` in a browser tab (Render's free tier spins down after 15 minutes of inactivity and takes ~50 seconds on first boot).
   - Confirm HTTP `200 OK` with payload `{"status": "ready", "firestore": "reachable"}`.
2. **Verify Production Frontend Deployment:**
   - Open `https://seng321-scheduling.vercel.app` and hard-refresh (`Ctrl + Shift + R`).
   - Confirm the login page loads cleanly with no console errors.
3. **Prepare Clean Demo Accounts & Tabs:**
   - Have Admin credentials ready.
   - Keep a fresh demo naming prefix ready (e.g., `demo.insta@example.com`, `demo.instb@example.com`, `demo.stu1@example.com`, password `Test12345`) so the walkthrough starts from clean empty states.
4. **Verify Local Docker Stack (For Section 4 Recovery Demo):**
   - Run `docker compose ps` in a terminal tab and confirm containers are healthy.
5. **Open Evidence Tabs in Background:**
   - GitHub Repository Actions / CI status (green checks)
   - SonarQube Cloud Dashboard (Quality Gate: **Grade A**)
   - GitHub UAT Issues (`#139` for `US-01`–`US-05`, `#221` for `US-06`–`US-07`)

---

## 3. End-to-End Live Walkthrough (`US-01`–`US-07`)

> All 7 user stories are demonstrated directly through the live production React UI (`https://seng321-scheduling.vercel.app`) with no temporary CLI/`curl` workarounds.

### 3.1 Admin Login & User Provisioning (`US-01`)
- **Objective:** Demonstrate JWT authentication (`POST /auth/login`) and Admin-only user creation (`POST /users`).
- **Steps:**
  1. Sign in as **Admin** on `/login`.
  2. In **Admin workspace → Users**, create:
     - **Instructor A:** `Demo Instructor A` (`demo.insta@example.com`)
     - **Instructor B:** `Demo Instructor B` (`demo.instb@example.com`)
     - **Student 1:** `Demo Student 1` (`demo.stu1@example.com`)
  3. *(Optional validation highlight)* Attempt creating a duplicate email to show the `409 Conflict` (`EMAIL_ALREADY_EXISTS`) error feedback handled gracefully in the UI.
  4. Click **Logout**.

### 3.2 Admin 1-to-1 Student-Instructor Pairing (`US-02`)
- **Objective:** Demonstrate role-filtered user retrieval (`GET /users`) and exclusive 1-to-1 student-instructor assignment (`POST /assignments`).
- **Steps:**
  1. Sign in briefly as **Demo Instructor A** (`demo.insta@example.com`) and point out the **My Students** card showing count `0` and the empty state (`No students assigned yet.`), confirming `US-07` empty-state handling. Click **Logout**.
  2. Sign in as **Admin** and navigate to **Pairings**.
  3. Select `Demo Student 1` and `Demo Instructor A`, then click **Assign**.
  4. Highlight the confirmation banner establishing the exclusive 1-to-1 authorization link. Click **Logout**.

### 3.3 Instructor Availability Management & Deletion Guard (`US-03`)
- **Objective:** Demonstrate forward-looking availability publishing (`POST /availability`), own-slot calendar listing (`GET /availability`), and unbooked slot deletion (`DELETE /availability/{id}`).
- **Steps:**
  1. Sign in as **Demo Instructor A**.
  2. In the **Add availability** panel, create two future slots (e.g., next Monday `10:00–11:00` and `11:00–12:00`).
  3. Confirm both appear on the weekly calendar as `Available`.
  4. Delete the `11:00–12:00` unbooked slot via the delete icon and confirm it is removed immediately (`204 No Content`).

### 3.4 Instructor Assigned Students Visibility — "My Students" UI (`US-07`)
- **Objective:** Demonstrate live React UI integration for `GET /assignments` (`InstructorPage.jsx`, PR `#206`).
- **Steps:**
  1. Remaining on **Demo Instructor A**'s workspace, direct attention to the **My Students** card on the right panel.
  2. Verify the count badge (`1`), student full name (`Demo Student 1`), and student email (`demo.stu1@example.com`) are rendered dynamically from `GET /assignments`.
  3. Click **Logout**.

### 3.5 Student Availability Viewing, Atomic Booking & "My Appointments" UI (`US-04`, `US-05`, `US-06`)
- **Objective:** Demonstrate privacy-filtered slot visibility (`GET /availability`), atomic appointment reservation (`POST /appointments`), and real-time student appointment tracking (`GET /appointments`, PR `#206`).
- **Steps:**
  1. Sign in as **Demo Student 1** (`demo.stu1@example.com`).
  2. Point out two elements before booking:
     - Only **Demo Instructor A**'s open `10:00–11:00` slot is visible (`US-04`).
     - The **My Appointments** card displays count `0` and `You have no booked appointments yet.` (`US-06` empty state).
  3. Click the `10:00–11:00` slot and press **Book appointment** (`US-05`).
  4. Without refreshing the page, highlight the immediate UI state updates:
     - Green confirmation banner (`Appointment booked for...`).
     - The calendar remains visible even with zero open slots left, transforming `10:00–11:00` into a non-interactive green **`Booked ✓`** indicator.
     - **My Appointments** updates live with badge `1`, date/time (`10:00–11:00`), `Instructor: Demo Instructor A`, and the **`SCHEDULED`** status badge.
  5. Press **`F5`** (hard reload) to prove SPA routing (`vercel.json`) prevents `404` errors and Cloud Firestore persistence retains both **My Appointments** and the calendar **`Booked`** indicator.
  6. Click **Logout**.

### 3.6 Instructor "Booked" Slot Participant Details & Reassignment Verification (`US-06`, `US-03`)
- **Objective:** Demonstrate instructor-side booked participant visibility (`GET /appointments`), booked-slot deletion protection (`409 Conflict`), and post-reassignment state integrity.
- **Steps:**
  1. Sign in as **Demo Instructor A**.
  2. Navigate to the `10:00–11:00` slot on the weekly calendar:
     - Confirm the slot has transitioned from `Available` to **`Booked · Demo Student 1`**.
     - Hover over the slot to show the tooltip displaying the student's full name and email address (`Demo Student 1 (demo.stu1@example.com)`).
     - Note that booked slots cannot be deleted (`409 Conflict` guard protecting confirmed lessons).
  3. Click **Logout**.
  4. *(Quick Reassignment Highlight)* Sign in as **Admin → Pairings**, reassign `Demo Student 1` to `Demo Instructor B`; sign in as **Demo Instructor B** and add a `14:00–15:00` slot; sign back in as **Demo Student 1**:
     - Show that the new `14:00–15:00` slot from Instructor B is now available.
     - Show that **Your assigned instructor** no longer displays stale Instructor A metadata, while **My Appointments** accurately preserves the scheduled `10:00–11:00` lesson with Instructor A.

---

## 4. Concurrency Safety & Fault-Injection Recovery Demo

### 4.1 Race Condition / Double-Booking Prevention (`US-05`)
- Explain how `POST /appointments` wraps slot validation, status transition (`AVAILABLE` → `BOOKED`), and appointment creation inside a single **atomic Firestore transaction**.
- Show the automated concurrency test output (or Jest/Emulator integration test report in `docs/Test_Report.md`) where two simultaneous booking requests targeting the same `availabilityId` deterministically resolve to **one `201 Created`** and **one `409 Conflict` (`SLOT_UNAVAILABLE`)**.

### 4.2 Local Docker Compose Fault Injection & One-Command Recovery
Demonstrate operational resilience on the local Docker environment:

```bash
# 1. Verify healthy local services (firebase-emulator, backend, frontend)
docker compose ps

# 2. Inject a backend container failure (firebase-emulator remains up)
docker compose stop backend

# 3. Confirm service interruption (health check fails)
curl -i http://localhost:3000/health/ready

# 4. Recover with one command and wait for healthchecks to pass
docker compose up -d --wait

# 5. Confirm full recovery and readiness (backend & frontend)
curl -i http://localhost:3000/health/ready
curl -i http://localhost:5173/healthz
```

---

## 5. Quality Assurance, CI/CD & Documentation Evidence

Briefly walk the jury through the engineering quality gates backing the release:

- **Automated Test Coverage:**
  - **Frontend (Vitest + React Testing Library):** **111/111 passing tests**, **92.15% overall line coverage** (`InstructorPage.jsx`: 92.74%, `StudentPage.jsx`: 91.42%).
  - **Backend (Jest + Firestore Emulator Integration):** Unit, contract, RBAC (`401`/`403`), and concurrent booking (`409`) suites.
  - **End-to-End (Playwright):** Automated multi-role browser scenarios across `US-01`–`US-07`.
- **Static Analysis:** SonarQube Cloud Quality Gate **Passed (Grade A)** with resolved reliability and code-smell findings.
- **Live Production UAT & Acceptance:** Full visual evidence and Product Owner sign-off documented in GitHub Issues **`#139`** (`US-01`–`US-05`) and **`#221`** (`US-06`–`US-07`, Final Release `v1.0.0`).

---

## 6. Time-Boxed Speaker Flow (12-Minute Target)

| Time | Duration | Segment | Lead Speaker |
| :---: | :---: | :--- | :--- |
| `00:00 – 01:30` | 1.5 min | Problem statement, Sprint 4 scope (`29/29 SP`), OpenAPI `v0.4.0` overview | Miraç Burak Esentürk (PO) |
| `01:30 – 03:00` | 1.5 min | System architecture, Cloud Firestore data model & atomic transaction design | Eren Okat |
| `03:00 – 06:30` | 3.5 min | Live Production Demo: `US-01`–`US-07` end-to-end React UI walkthrough | Miraç Burak Esentürk & Ayşe Nida Yalçınkaya |
| `06:30 – 08:30` | 2.0 min | Backend API implementation, RBAC guards & concurrency safety proof | Furkan Çelebi |
| `08:30 – 10:30` | 2.0 min | QA strategy, Vitest/Jest/Playwright reports, SonarQube Grade A & Docker recovery | Merve Öksüz |
| `10:30 – 12:00` | 1.5 min | Release wrap-up, Future Work rationale & Jury Q&A | Full Team |

---

## 7. Anticipated Jury Q&A & Architectural Defense Notes

1. **How do you guarantee two students cannot book the same slot at the exact same millisecond?**
   - `POST /appointments` executes inside a single **Cloud Firestore transaction** (`db.runTransaction`). It reads the availability document, verifies `status === "AVAILABLE"` and student-instructor authorization, updates the slot to `BOOKED`, and writes the `SCHEDULED` appointment atomically. Firestore detects concurrent writes via optimistic concurrency control and retries; the losing request observes `BOOKED` and returns `409 Conflict` (`SLOT_UNAVAILABLE`).
2. **Why is Lesson Credit / Quota Management excluded from `v1.0.0`?**
   - Documented in `docs/product-backlog.md` Section 5: enforcing credit deductions requires multi-document transactional locking across slots and credit ledgers (introducing regression risk to `US-05`), falls outside the approved `docs/SRS.md` system boundary, and was intentionally deferred to protect final quality gates (E2E/unit coverage, SonarQube Grade A, Docker recovery).
3. **Why can a student only see slots from one instructor and never see other students' bookings?**
   - Privacy and authorization are enforced server-side in `GET /availability` using the authenticated user's JWT `userId` to look up their single assigned instructor, strictly filtering by `status === "AVAILABLE"`. Even if a student tampers with query parameters, the backend returns `403 Forbidden` for unauthorized access or `403 INSTRUCTOR_NOT_ASSIGNED` if unassigned.
4. **Why did you add `US-06` and `US-07` in Sprint 4 as read-only endpoints?**
   - They close the biggest real-world usability gaps (students tracking their confirmed schedule and instructors seeing who booked each slot and who their assigned students are) without altering the verified atomic write path of `POST /appointments`.
5. **What happens if Render sleeps during evaluation or a container crashes locally?**
   - In production, `/health/ready` verifies both API responsiveness and live Firestore reachability (`{"status":"ready","firestore":"reachable"}`). Locally, `docker compose up -d --wait` restores failed containers in one command—preserving in-memory emulator data during a backend restart, or automatically re-seeding baseline demo data via `backend-seed` (`node scripts/seed.js`) on a clean stack rebuild.