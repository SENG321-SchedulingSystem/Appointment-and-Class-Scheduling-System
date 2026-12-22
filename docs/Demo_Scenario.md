# Sprint 4 Live Jury Demo Scenario

This document defines the step-by-step live demonstration script for the **SENG 321 – Appointment and Class Scheduling System** final jury presentation (Issue `#175`, Sprint 4 Final Release `v1.1.0` / `sprint-4`). Every URL, credential, UI label, HTTP status/error code, Firestore collection name, and Docker command is aligned with `README.md`, `docker-compose.yml`, `backend/scripts/seed.js`, `backend/src/config/collections.js`, `docs/product-backlog.md`, `docs/Deployment_Architecture.md`, `docs/Test_Report.md`, `openapi.yaml` (`v0.4.0`), and the React frontend on `develop` (including PR `#206`).

## 1. Environments and Pre-Demo Setup Checklist

### 1.1 Access Endpoints

| Environment | Component | URL | Health / Verification Endpoint |
| :--- | :--- | :--- | :--- |
| **Local Docker (Primary Live Demo & Recovery)** | Frontend (SPA) | `http://localhost:5173` | `http://localhost:5173/healthz` |
| **Local Docker (Primary Live Demo & Recovery)** | Backend API | `http://localhost:3000` | `http://localhost:3000/health/ready` |
| **Local Docker (Primary Live Demo & Recovery)** | Firestore Emulator UI | `http://localhost:4000` | Collections (`users`, `userEmails`, `assignments`, `availabilities`, `appointments`) visible |
| **Production (Cloud Deployment Showcase)** | Frontend (Vercel) | [https://seng321-scheduling.vercel.app](https://seng321-scheduling.vercel.app) | Login screen renders (`Sign in`) |
| **Production (Cloud Deployment Showcase)** | Backend API (Render) | [https://appointment-and-class-scheduling-system.onrender.com](https://appointment-and-class-scheduling-system.onrender.com) | [/health/ready](https://appointment-and-class-scheduling-system.onrender.com/health/ready) returns `200 OK` |

> **Demo Environment Strategy & Render Cold-Start Note:** Because `backend/scripts/seed.js` auto-seeds all three demo roles (`ADMIN`, `INSTRUCTOR`, `STUDENT`) only in `development` mode (local Docker Compose) while `production` intentionally seeds only the `ADMIN` account, the end-to-end interactive walkthrough (Section 3) and fault-recovery steps (Section 4) run on the **Local Docker** stack (`http://localhost:5173`). The live **Vercel + Render** deployment is showcased directly to verify production availability and `/health/ready`. Note that Render's free tier spins down after 15 minutes of inactivity (first request may take up to 50 seconds), and visiting the API root URL directly returns a standard JSON `404` (`ROUTE_NOT_FOUND`).

### 1.2 Pre-Demo Checklist (T-15 Minutes)

1. **Start and verify the local Docker stack (Primary demo environment):** Run `docker compose up --build -d` and confirm `firebase-emulator`, `backend-seed` (exited `0`), `backend` (`http://localhost:3000/health/ready` → `200 OK`), and `frontend` (`http://localhost:5173/healthz`) are all healthy.
2. **Prepare two browser profiles (or one normal + one Incognito window) on `http://localhost:5173`:** Needed to demonstrate live concurrent double-booking protection (`409 SLOT_UNAVAILABLE`) with two students side-by-side without logging out, plus Sprint 4 UI features (**My Appointments**, own-booked calendar indicators, **My Students**, and instructor `Booked` student details from PR `#206`).
3. **Wake up and open the live production deployment (Cloud showcase):** Open [https://appointment-and-class-scheduling-system.onrender.com/health/ready](https://appointment-and-class-scheduling-system.onrender.com/health/ready) (confirm `200 OK`) and keep [https://seng321-scheduling.vercel.app](https://seng321-scheduling.vercel.app) open in a dedicated tab to showcase the live cloud deployment to the jury.
4. **Keep Firestore Emulator UI (`http://localhost:4000`) ready in a background tab** to inspect real-time database writes across `users`, `userEmails`, `assignments`, `availabilities`, and `appointments` during the local Docker demo if the jury asks.
5. **Open evidence tabs in background:** GitHub Actions CI status, SonarQube Cloud dashboard (**Quality Gate Passed, A ratings**), and UAT Issues (`#139`, `#221`). *(Keep a terminal ready only if the jury requests raw `curl` inspection for Admin-scope `GET /assignments` or RBAC `403` responses.)*

## 2. Demo Accounts and Seed Data

In `development` mode (local Docker Compose), the `backend-seed` service automatically runs `node scripts/seed.js` once `firebase-emulator` is healthy. In `production`, `seed.js` creates only the `ADMIN` account using `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`.

| Role | Display Name | Email | Password | Initial Seed State |
| :--- | :--- | :--- | :--- | :--- |
| `ADMIN` | System Admin | `admin@example.com` | `Admin12345` | Auto-seeded |
| `INSTRUCTOR` | Demo Instructor | `instructor@example.com` | `Instructor123` | Auto-seeded (no slots yet) |
| `STUDENT` | Demo Student | `student@example.com` | `Student123` | Auto-seeded (unassigned initially) |
| `STUDENT` (created live) | Second Student | `student2@example.com` | `Student234` | Created during Step 3.2 |

> **Why initial assignments and slots are empty:** `seed.js` intentionally seeds only base user accounts so the jury sees every end-to-end state transition—including unassigned student protection (`403 INSTRUCTOR_NOT_ASSIGNED`), 1-to-1 assignment, **My Students** population, slot publishing, booking, **My Appointments** tracking, and live concurrency conflict—happen from a clean state.

## 3. End-to-End Live Walkthrough (`US-01` – `US-07`)

### 3.1 Authentication & Unassigned Student Guard (Screen 1 & Screen 4)

- **Goal:** Prove JWT authentication (`POST /auth/login`), invalid credential handling (`401 UNAUTHORIZED`), role-based routing, and unassigned-student isolation (`403 INSTRUCTOR_NOT_ASSIGNED`).
- **Steps:**
  1. Open `/login` (`Sign in` screen). Enter `admin@example.com` with an intentionally wrong password (`WrongPass1`) and click **Sign in**.
  2. **Expected Result (`401 Unauthorized` – `UNAUTHORIZED`):** Red error box displays `Invalid email or password`.
  3. *(Optional quick guard check)* Sign in as `student@example.com` / `Student123`.
  4. **Expected Result (`403 Forbidden` – `INSTRUCTOR_NOT_ASSIGNED`):** Redirects to `Student workspace` (`Book appointment`) and displays the informational banner: `You have not been assigned to an instructor yet. Please contact the administrator.` Click **Logout**.

### 3.2 Admin: User Provisioning & Duplicate Protection (`US-01`, Screen 2a)

- **Goal:** Demonstrate Admin-only user creation (`POST /users`), password policy enforcement (`FR-03`), and duplicate email rejection (`409 EMAIL_ALREADY_EXISTS`).
- **Steps:**
  1. Sign in as **Admin** (`admin@example.com` / `Admin12345`). Verify automatic redirect to `Admin workspace` (`/admin/users`, **Users** tab, heading **Create user**).
  2. Enter `Second Student`, `student2@example.com`, password `Student234` (at least 8 characters), role **Student**, and click **Create user**.
  3. **Expected Result (`201 Created`):** Green banner displays `User created: Second Student (STUDENT)` and the form resets.
  4. Re-enter `student2@example.com` with valid name/password and click **Create user** again.
  5. **Expected Result (`409 Conflict` – `EMAIL_ALREADY_EXISTS`):** Inline email error displays `This email is already in use` (enforced atomically via the `userEmails` uniqueness collection using `sha256(email)` document IDs).

### 3.3 Admin: 1-to-1 Student–Instructor Assignment (`US-02`, `US-07`, Screen 2b)

- **Goal:** Assign both demo students to `Demo Instructor` (`POST /assignments`) and establish the active pairings shown in `GET /assignments` (`US-07`).
- **Steps:**
  1. Click **Pairings** in the left sidebar (`/admin/pairings`, heading **Assign student**).
  2. Point out the on-screen business rule note: `A student has one instructor. Assigning again replaces the current instructor.`
  3. Select **Student:** `Demo Student (student@example.com)` and **Instructor:** `Demo Instructor (instructor@example.com)`, then click **Assign**.
  4. **Expected Result (`201 Created`):** Green banner displays `Demo Student is now assigned to Demo Instructor`.
  5. Repeat for `Second Student (student2@example.com)` → `Demo Instructor (instructor@example.com)` and click **Assign**.
  6. **Expected Result (`201 Created`):** Green banner displays `Second Student is now assigned to Demo Instructor`.
  7. *(Optional Admin-scope API verification for `US-07`)* If requested by the jury, query `GET /assignments` with the Admin JWT to show all active `AssignmentDetail` records (`studentName`, `studentEmail`, `instructorName`, `instructorEmail`) stored in the `assignments` collection (keyed by `studentId`).
  8. Click **Logout** in the sidebar.

### 3.4 Instructor: "My Students" UI & Availability Management (`US-03`, `US-07`, Screen 3)

- **Goal:** Demonstrate the live **My Students** panel (`GET /assignments`, `US-07`, PR `#206`), publish availability slots (`POST /availability`), test validation guards (`PAST_START_TIME` / `INVALID_TIME_RANGE` / `SLOT_OVERLAP`), and delete an unbooked slot (`DELETE /availability/{id}`).
- **Steps:**
  1. Sign in as **Instructor** (`instructor@example.com` / `Instructor123`). Verify redirect to `Instructor workspace` (**My availability**).
  2. **Verify Sprint 4 UI (`US-07` – Instructor scope):** Direct attention to the **My Students** card on the right panel (powered by `GET /assignments`).
     - **Expected Result (`200 OK`):** Displays count badge **`2`** and lists both assigned students with full name and email: `Demo Student (student@example.com)` and `Second Student (student2@example.com)`. *(Before assignments are created, this card renders count `0` and `No students assigned yet.`)*
  3. **Validation check (negative test):** In the **Add availability** card on the right, pick a past date/time (or set **End time** before **Start time**) and click **Add slot**.
  4. **Expected Result:** Client-side guard displays `Start time cannot be in the past` (or `End time must be after start time`); the backend also enforces `400 Bad Request` (`PAST_START_TIME`, `INVALID_TIME_RANGE`, and `SLOT_OVERLAP` for overlapping slots).
  5. **Publish Slot 1 (for live booking):** Select tomorrow's date (or the next weekday), **Start time** `10:00`, **End time** `11:00`, and click **Add slot**. *(Rehearsal note: if the selected date falls in next week—for example, when demoing on a weekend and choosing next Monday—use the calendar **Next** button to switch to next week.)*
  6. **Expected Result (`201 Created`):** Banner displays `Slot added` and a dark-navy `Available` card (`10:00–11:00`) appears on the weekly calendar.
  7. **Publish Slot 2 (for deletion demo):** Select the same date, **Start time** `14:00`, **End time** `15:00`, and click **Add slot**.
  8. **Delete unbooked slot:** Click the trash icon (`Delete slot`) on the `14:00–15:00` `Available` card.
  9. **Expected Result (`204 No Content`):** Banner displays `Slot deleted` and the `14:00–15:00` slot disappears from the calendar, leaving `10:00–11:00` ready for students.
  10. Click **Logout**.

### 3.5 Student: Booking, "My Appointments" UI & Live Concurrency Conflict (`US-04`, `US-05`, `US-06`, Screen 4)

- **Goal:** Prove atomic double-booking prevention (`409 SLOT_UNAVAILABLE` via Firestore transaction) across two simultaneous student sessions and demonstrate real-time **My Appointments** and calendar `Booked` visibility (`GET /appointments`, `US-06`, PR `#206`).
- **Steps:**
  1. **Window A (Normal browser):** Sign in as `student@example.com` / `Student123` (`Demo Student`).
  2. **Window B (Incognito browser):** Sign in as `student2@example.com` / `Student234` (`Second Student`).
  3. **Verify initial state in both windows (`US-04` & `US-06`):**
     - Both students see the **Your assigned instructor** card and the `10:00–11:00` `Available` slot via `GET /availability` (and no other instructor's slots). *(If the slot is in next week, click **Next** on the calendar.)*
     - Both **My Appointments** cards show count badge **`0`** and the empty state `You have no booked appointments yet.`
  4. **Select the same slot in both windows:** Click the `10:00–11:00` slot in **Window A** and in **Window B** so both **Selected appointment** cards show the `10:00–11:00` slot.
  5. **Window A books first (`US-05` & `US-06`):** Click **Book appointment** in **Window A**.
  6. **Expected Result (`201 Created` + Live `GET /appointments` refresh):**
     - Green banner displays `Appointment booked for <Day Date Mon>, 10:00–11:00`.
     - Even with zero open slots remaining, the calendar stays visible and transitions `10:00–11:00` into a non-interactive green **`10:00–11:00 · Booked ✓`** indicator.
     - **My Appointments** updates immediately with badge **`1`**, date/time (`10:00–11:00`), `Instructor: Demo Instructor`, and the **`SCHEDULED`** status badge.
     - *(Optional persistence check)* Press **`F5`** in Window A to prove SPA fallback routing avoids `404` (local container routing in Docker; `vercel.json` on Vercel) and Firestore persistence retains both **My Appointments** and the calendar **`Booked`** indicator.
  7. **Window B attempts to book the same stale slot (`409 Conflict`):** Click **Book appointment** in **Window B** (without refreshing first).
  8. **Expected Result (`409 Conflict` – `SLOT_UNAVAILABLE`):**
     - Backend Firestore transaction rejects the second write atomically.
     - Red error banner displays: `This slot has just been taken by another student. The calendar has been refreshed.`
     - Window B automatically refreshes and displays `Your instructor has no available slots yet. Please check back later.`, while its **My Appointments** card remains at **`0`**.
  9. Click **Logout** in both windows.

### 3.6 Instructor Verification: Booked Student Details & Booked Slot Protection (`US-03`, `US-06`, Screen 3)

- **Goal:** Confirm the booked slot displays the booking student's identity directly on the instructor's calendar (`GET /appointments`, `US-06`, PR `#206`) and prove a `BOOKED` slot cannot be deleted (`409 Conflict` – `SLOT_ALREADY_BOOKED`).
- **Steps:**
  1. Sign in again as **Instructor** (`instructor@example.com` / `Instructor123`).
  2. **Verify UI slot state & participant details (`US-03` & `US-06`):** On the weekly calendar, the `10:00–11:00` slot now renders in slate/grey as **`Booked · Demo Student`**.
     - Hover over the desktop slot card to display the tooltip with the booking student's full name and email (`Demo Student (student@example.com)`). *(On mobile screens, both name and email appear directly inside the card.)*
  3. **Booked-slot deletion guard:** Click the trash icon (`Delete slot`) on the `10:00–11:00` **Booked** card.
  4. **Expected Result (`409 Conflict` – `SLOT_ALREADY_BOOKED`):** Red error banner displays `This slot has already been booked and cannot be deleted` (enforced by both the `InstructorPage.jsx` UI guard and the backend `409 SLOT_ALREADY_BOOKED` contract response in `openapi.yaml`).

## 4. DevOps & Recovery Demo (Docker Compose)

This segment proves one-command clean deployment, fault recovery without data loss, and idempotent re-seeding using `docker-compose.yml` (aligned with `docs/Deployment_Architecture.md` and `docs/test-evidence/docker-recovery-log.txt`).

### 4.1 One-Command Startup & Startup Chain

Run from the repository root:

```bash
docker compose up --build -d
docker compose ps
```

- **What to highlight to the jury:**
  - `firebase-emulator` starts first and passes its port `8080` healthcheck.
  - `backend-seed` runs `node scripts/seed.js` (`restart: "no"`) and exits `0` (`service_completed_successfully`).
  - `backend` starts only after both emulator health and seed completion, exposing `/health/ready` on port `3000`.
  - `frontend` starts once `backend` is healthy, serving the SPA on port `5173` (`/healthz`).

### 4.2 Fault Injection & Zero-Data-Loss Recovery

1. **Create a verifiable record before fault injection:** Sign in on `http://localhost:5173` (or create a user/slot/appointment in the local stack) so there is live state in Firestore Emulator to verify after recovery.
2. **Simulate backend API crash:**

   ```bash
   docker compose stop backend
   ```

3. **Show graceful UI handling:** Perform an action in the frontend (e.g., login or load availability). The UI displays `Cannot reach the server, please try again` without crashing the SPA.
4. **Recover the backend container:**

   ```bash
   docker compose start backend
   curl -i http://localhost:3000/health/ready
   ```

5. **Verify zero data loss:** `/health/ready` returns `200 OK`. Refresh the browser (`http://localhost:5173`) and confirm the record created in Step 1 (users, assignments, slots, and appointments) is still present and operational because `firebase-emulator` stayed running on `scheduling-net`.

### 4.3 Idempotent Re-Seed & Clean Reset

- **Prove seed idempotency (safe repeated execution):**

  ```bash
  docker compose run --rm backend-seed
  ```

  **Expected Output:** Logs `exists` for `admin@example.com`, `instructor@example.com`, and `student@example.com` (catches `EMAIL_ALREADY_EXISTS` cleanly and exits `0`).

- **Full clean-slate reset (optional):**

  ```bash
  docker compose down && docker compose up -d
  ```

  **Expected Result:** Because the local Firestore emulator intentionally runs without a persistent volume, all demo mutations are wiped and the 3 default accounts are automatically re-seeded.

## 5. Time-Boxed Presentation & Speaker Flow (12–15 Minutes)

| Time | Segment | Lead Speaker | Key Artifact / Screen Shown |
| :--- | :--- | :--- | :--- |
| `00:00 – 01:30` | Problem Vision, Scope & Sprint 4 Finalization (`v1.1.0` / `sprint-4`) | **Miraç Burak Esentürk** (PO) | `docs/system-vision.md`, `docs/product-backlog.md` |
| `01:30 – 03:30` | Architecture, OpenAPI Contract & Concurrency Design | **Eren Okat** (Architect) | `docs/Architecture.md`, `openapi.yaml` (`v0.4.0`) |
| `03:30 – 07:30` | Live End-to-End Demo (Steps 3.1 – 3.6) & Cloud Deployment Showcase | **Furkan Çelebi** (Dev) & **Miraç Burak Esentürk** | Local Docker (`http://localhost:5173`, 2 browser windows, `US-01`–`US-07`) + live Vercel/Render showcase |
| `07:30 – 09:30` | QA Strategy, Automated Tests & Evidence | **Merve Öksüz** (QA) | Jest, Vitest, Playwright E2E, `docs/Test_Report.md` |
| `09:30 – 11:30` | CI/CD, SonarQube Cloud & Docker Recovery Demo (Section 4) | **Şükrü Kağan Demir** (DevOps) | GitHub Actions, SonarQube Cloud (Quality Gate Passed, A ratings), local Docker CLI |
| `11:30 – 12:30` | Agile Process, Sprint Velocity & Retrospectives | **Ayşe Nida Yalçınkaya** (SM) | Project Board, Sprint 1–4 (`sprint-4`) release progression |
| `12:30 – 15:00` | Jury Q&A & Architectural Defense | **All Team Members** | Live Firestore Emulator UI / OpenAPI / Codebase |

## 6. Jury Q&A Defense Notes

- **Why is the lesson credit / quota system not implemented in release `v1.1.0` (`sprint-4`)?**
  Per Section 5 (*Out of Scope & Future Work*) of `docs/product-backlog.md` and `docs/system-boundary.md`, lesson credits/quotas are explicitly deferred to **Future Work**. Sprint 4 prioritized architectural reliability, read-only visibility (`US-06` `GET /appointments`, `US-07` `GET /assignments`), automated E2E/unit/integration test coverage, SonarQube Cloud (**Quality Gate Passed, A ratings**), and one-command Docker recovery over introducing multi-document transaction risk to the verified `US-05` booking path right before final submission.
- **How do you guarantee no two students can book the same slot simultaneously, and how is it proven?**
  `POST /appointments` executes inside a Firestore transaction on the `availabilities` and `appointments` collections that atomically verifies `slot.status === 'AVAILABLE'`, transitions it to `'BOOKED'`, and writes the appointment record (`status: 'SCHEDULED'`). Any competing request receives `409 Conflict` (`SLOT_UNAVAILABLE`), and `StudentPage` automatically refreshes the calendar. Beyond the live 2-window demo, `docs/Test_Report.md` records automated load/concurrency verification via `qa_measure.mjs` running **100 rounds of 10 concurrent booking requests**, where every round deterministically produced exactly **1 × `201 Created`** and **9 × `409 Conflict`**.
- **How is role-based access control (RBAC) enforced on `GET /assignments`, `GET /appointments`, and `GET /availability`?**
  Per `openapi.yaml` (`v0.4.0`), least-privilege authorization is enforced server-side from the signed JWT:
  - `GET /assignments` (`US-07`) is restricted to `ADMIN` (all active pairings) and `INSTRUCTOR` (only their own assigned students); calling it as a `STUDENT` is explicitly rejected with `403 Forbidden`.
  - `GET /appointments` (`US-06`) is restricted to `STUDENT` (own booked lessons with instructor details) and `INSTRUCTOR` (bookings on their own slots with student details); calling it as an `ADMIN` is explicitly rejected with `403 Forbidden`.
  - `GET /availability` (`US-04`) returns only `AVAILABLE` slots of the student's single assigned instructor; if the student is unassigned or queries another/nonexistent `instructorId`, the backend returns `403 INSTRUCTOR_NOT_ASSIGNED` in both cases to prevent user enumeration.
- **How is production seeding secured compared to local development?**
  In `backend/scripts/seed.js`, `NODE_ENV=production` refuses to seed default demo credentials (`instructor@example.com`, `student@example.com`) and requires explicit `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` environment variables.