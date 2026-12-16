# Sprint 4 Live Jury Demo Scenario

This document defines the step-by-step live demonstration script for the **SENG 321 – Appointment and Class Scheduling System** final jury presentation (Issue `#175`, Sprint 4 Final Submission). Every URL, credential, UI label, HTTP status/error code, Firestore collection name, and Docker command is aligned with `README.md`, `docker-compose.yml`, `backend/scripts/seed.js`, `backend/src/config/collections.js`, `docs/product-backlog.md`, `openapi.yaml` (`v0.4.0`), and the current React frontend on `develop`.

## 1. Environments and Pre-Demo Setup Checklist

### 1.1 Access Endpoints

| Environment | Component | URL | Health / Verification Endpoint |
| :--- | :--- | :--- | :--- |
| **Production (Primary)** | Frontend (Vercel) | [https://seng321-scheduling.vercel.app](https://seng321-scheduling.vercel.app) | Login screen renders (`Sign in`) |
| **Production (Primary)** | Backend API (Render) | [https://appointment-and-class-scheduling-system.onrender.com](https://appointment-and-class-scheduling-system.onrender.com) | [/health/ready](https://appointment-and-class-scheduling-system.onrender.com/health/ready) returns `200 OK` |
| **Local Docker (Fallback & Recovery)** | Frontend (SPA) | `http://localhost:5173` | `http://localhost:5173/healthz` |
| **Local Docker (Fallback & Recovery)** | Backend API | `http://localhost:3000` | `http://localhost:3000/health/ready` |
| **Local Docker (Fallback & Recovery)** | Firestore Emulator UI | `http://localhost:4000` | Collections (`users`, `userEmails`, `assignments`, `availabilities`, `appointments`) visible |

> **Render Cold-Start Note:** The production backend runs on Render's free tier and spins down after 15 minutes of inactivity (first request may take up to 50 seconds). Visiting the API root URL directly returns a standard JSON `404` (`ROUTE_NOT_FOUND`), which is expected behavior.

### 1.2 Pre-Demo Checklist (T-15 Minutes)

1. **Wake up Render production backend:** Open [https://appointment-and-class-scheduling-system.onrender.com/health/ready](https://appointment-and-class-scheduling-system.onrender.com/health/ready) in a browser tab and confirm a `200 OK` response before entering the jury room.
2. **Prepare two browser profiles (or one normal + one Incognito window):** Needed to demonstrate concurrent double-booking protection (`409 SLOT_UNAVAILABLE`) with two students side-by-side without logging out.
3. **Keep a terminal (`curl`) ready for Sprint 4 read-only API verification:** `GET /appointments` (`US-06`) and `GET /assignments` (`US-07`) are live on the backend and exposed in `frontend/src/api/client.js`; until dedicated UI panels are merged, these two endpoints are demonstrated directly via `curl` (or browser DevTools) using the logged-in JWT.
4. **Pre-pull and verify local Docker stack (for DevOps & Recovery section):** Confirm Docker Desktop is running and images are built so `docker compose up --build` executes smoothly during the live recovery segment.
5. **Keep Firestore Emulator UI (`http://localhost:4000`) ready in a background tab** when running locally to inspect real-time database writes across `users`, `userEmails`, `assignments`, `availabilities`, and `appointments` if the jury asks.

## 2. Demo Accounts and Seed Data

In `development` mode (local Docker Compose), the `backend-seed` service automatically runs `node scripts/seed.js` once `firebase-emulator` is healthy. In `production`, `seed.js` creates only the `ADMIN` account using `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD`.

| Role | Display Name | Email | Password | Initial Seed State |
| :--- | :--- | :--- | :--- | :--- |
| `ADMIN` | System Admin | `admin@example.com` | `Admin12345` | Auto-seeded |
| `INSTRUCTOR` | Demo Instructor | `instructor@example.com` | `Instructor123` | Auto-seeded (no slots yet) |
| `STUDENT` | Demo Student | `student@example.com` | `Student123` | Auto-seeded (unassigned initially) |
| `STUDENT` (created live) | Second Student | `student2@example.com` | `Student234` | Created during Step 3.2 |

> **Why initial assignments and slots are empty:** `seed.js` intentionally seeds only base user accounts so the jury sees every end-to-end state transition—including unassigned student protection (`403 INSTRUCTOR_NOT_ASSIGNED`), 1-to-1 assignment, slot publishing, booking, and concurrency conflict—happen live from a clean state.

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

- **Goal:** Assign both demo students to `Demo Instructor` (`POST /assignments`) and verify the persisted 1-to-1 pairings via `GET /assignments` (`US-07`).
- **Steps:**
  1. Click **Pairings** in the left sidebar (`/admin/pairings`, heading **Assign student**).
  2. Point out the on-screen business rule note: `A student has one instructor. Assigning again replaces the current instructor.`
  3. Select **Student:** `Demo Student (student@example.com)` and **Instructor:** `Demo Instructor (instructor@example.com)`, then click **Assign**.
  4. **Expected Result (`201 Created`):** Green banner displays `Demo Student is now assigned to Demo Instructor`.
  5. Repeat for `Second Student (student2@example.com)` → `Demo Instructor (instructor@example.com)` and click **Assign**.
  6. **Expected Result (`201 Created`):** Green banner displays `Second Student is now assigned to Demo Instructor`.
  7. **Verify Sprint 4 Read-Only API (`US-07` – Admin scope):** Call `GET /assignments` with the Admin JWT:

     ```bash
     curl -s -H "Authorization: Bearer $ADMIN_TOKEN" "$API_URL/assignments"
     ```

     **Expected Result (`200 OK`):** Returns both `AssignmentDetail` records (`studentName`, `studentEmail`, `instructorName`, `instructorEmail`) stored in the `assignments` collection (keyed by `studentId`).
  8. Click **Logout** in the sidebar.

### 3.4 Instructor: Assigned Students API & Availability Management (`US-03`, `US-07`, Screen 3)

- **Goal:** Verify instructor-scoped student listings via `GET /assignments` (`US-07`), publish availability slots (`POST /availability`), test validation guards (`PAST_START_TIME` / `INVALID_TIME_RANGE` / `SLOT_OVERLAP`), and delete an unbooked slot (`DELETE /availability/{id}`).
- **Steps:**
  1. Sign in as **Instructor** (`instructor@example.com` / `Instructor123`). Verify redirect to `Instructor workspace` (**My availability**).
  2. **Verify Sprint 4 Read-Only API (`US-07` – Instructor scope):** Call `GET /assignments` with the Instructor JWT:

     ```bash
     curl -s -H "Authorization: Bearer $INSTRUCTOR_TOKEN" "$API_URL/assignments"
     ```

     **Expected Result (`200 OK`):** Returns only the students assigned to `Demo Instructor` (`Demo Student` and `Second Student`, with `studentId`, `studentName`, and `studentEmail`). Calling the same endpoint with a `STUDENT` token returns `403 Forbidden`.
  3. **Validation check (negative test):** In the **Add availability** card on the right, pick a past date/time (or set **End time** before **Start time**) and click **Add slot**.
  4. **Expected Result:** Client-side guard displays `Start time cannot be in the past` (or `End time must be after start time`); the backend also enforces `400 Bad Request` (`PAST_START_TIME`, `INVALID_TIME_RANGE`, and `SLOT_OVERLAP` for overlapping slots).
  5. **Publish Slot 1 (for live booking):** Select tomorrow's date, **Start time** `10:00`, **End time** `11:00`, and click **Add slot**.
  6. **Expected Result (`201 Created`):** Banner displays `Slot added` and a dark-navy `Available` card (`10:00–11:00`) appears on the weekly calendar.
  7. **Publish Slot 2 (for deletion demo):** Select tomorrow's date, **Start time** `14:00`, **End time** `15:00`, and click **Add slot**.
  8. **Delete unbooked slot:** Click the trash icon (`Delete slot`) on the `14:00–15:00` `Available` card.
  9. **Expected Result (`204 No Content`):** Banner displays `Slot deleted` and the `14:00–15:00` slot disappears from the calendar, leaving `10:00–11:00` ready for students.
  10. Click **Logout**.

### 3.5 Student: Booking, Appointments API & Concurrency Conflict (`US-04`, `US-05`, `US-06`, Screen 4)

- **Goal:** Prove atomic double-booking prevention (`409 SLOT_UNAVAILABLE` via Firestore transaction) and verify Sprint 4's read-only student appointments query via `GET /appointments` (`US-06`).
- **Steps:**
  1. **Window A (Normal browser):** Sign in as `student@example.com` / `Student123` (`Demo Student`).
  2. **Window B (Incognito browser):** Sign in as `student2@example.com` / `Student234` (`Second Student`).
  3. **Verify visibility in both windows (`US-04`):** Both students see the **Your assigned instructor** card and the `10:00–11:00` `Available` slot on tomorrow's date via `GET /availability` (and no other instructor's slots).
  4. **Select the same slot in both windows:** Click the `10:00–11:00` slot in **Window A** and in **Window B** so both **Selected appointment** cards show tomorrow's `10:00–11:00` slot.
  5. **Window A books first (`US-05`):** Click **Book appointment** in **Window A**.
  6. **Expected Result (`201 Created`):**
     - Green banner displays `Appointment booked for <Day Date Mon>, 10:00–11:00`.
     - The slot is immediately removed from the available slots calendar in `StudentPage.jsx`.
  7. **Verify Sprint 4 Read-Only API (`US-06` – Student scope):** Call `GET /appointments` with `Demo Student`'s JWT:

     ```bash
     curl -s -H "Authorization: Bearer $STUDENT_TOKEN" "$API_URL/appointments"
     ```

     **Expected Result (`200 OK`):** Returns `Demo Student`'s `SCHEDULED` `AppointmentDetail` record with `instructorId`, `instructorName`, `startTime`, and `endTime` (chronologically ordered).
  8. **Window B attempts to book the same stale slot:** Click **Book appointment** in **Window B** (without refreshing first).
  9. **Expected Result (`409 Conflict` – `SLOT_UNAVAILABLE`):**
     - Backend Firestore transaction rejects the second write atomically.
     - Red error banner displays: `This slot has just been taken by another student. The calendar has been refreshed.`
     - Window B automatically refreshes and displays `Your instructor has no available slots yet. Please check back later.`
  10. Click **Logout** in both windows.

### 3.6 Instructor Verification & Booked Slot Protection (`US-03`, `US-06`, Screen 3)

- **Goal:** Confirm the booked slot updates to `Booked` on the instructor's calendar, verify participant details via `GET /appointments` (`US-06`), and prove a `BOOKED` slot cannot be deleted (`409 Conflict` – `SLOT_ALREADY_BOOKED`).
- **Steps:**
  1. Sign in again as **Instructor** (`instructor@example.com` / `Instructor123`).
  2. **Verify UI slot state (`US-03`):** On tomorrow's weekly calendar, the `10:00–11:00` slot now renders in slate/grey with status label **Booked**.
  3. **Verify Sprint 4 Read-Only API (`US-06` – Instructor scope):** Call `GET /appointments` with the Instructor JWT:

     ```bash
     curl -s -H "Authorization: Bearer $INSTRUCTOR_TOKEN" "$API_URL/appointments"
     ```

     **Expected Result (`200 OK`):** Returns the `SCHEDULED` booking with `studentName` (`Demo Student`), `studentEmail` (`student@example.com`), `startTime`, and `endTime`. Calling the same endpoint with an `ADMIN` token returns `403 Forbidden`.
  4. **Booked-slot deletion guard:** Click the trash icon (`Delete slot`) on the `10:00–11:00` **Booked** card.
  5. **Expected Result (`409 Conflict` – `SLOT_ALREADY_BOOKED`):** Red error banner displays `This slot has already been booked and cannot be deleted` (enforced by both the `InstructorPage.jsx` UI guard and the backend `409 SLOT_ALREADY_BOOKED` contract response in `openapi.yaml`).

## 4. DevOps & Recovery Demo (Docker Compose)

This segment proves one-command clean deployment, fault recovery without data loss, and idempotent re-seeding using `docker-compose.yml`.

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

1. **Simulate backend API crash:**

   ```bash
   docker compose stop backend
   ```

2. **Show graceful UI handling:** Perform an action in the frontend (e.g., login or load availability). The UI displays `Cannot reach the server, please try again` without crashing the SPA.
3. **Recover the backend container:**

   ```bash
   docker compose start backend
   curl -i http://localhost:3000/health/ready
   ```

4. **Expected Result:** `/health/ready` returns `200 OK`. Refreshing the browser restores normal operation, and previously created users/slots/appointments remain intact because `firebase-emulator` stayed running on `scheduling-net`.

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
| `00:00 – 01:30` | Problem Vision, Scope & Sprint 4 Finalization | **Miraç Burak Esentürk** (PO) | `docs/system-vision.md`, `docs/product-backlog.md` |
| `01:30 – 03:30` | Architecture, OpenAPI Contract & Concurrency Design | **Eren Okat** (Architect) | `docs/Architecture.md`, `openapi.yaml` (`v0.4.0`) |
| `03:30 – 07:30` | Live End-to-End Demo (Steps 3.1 – 3.6) | **Furkan Çelebi** (Dev) & **Miraç** | Live Vercel app (2 browser windows) + API `curl` checks |
| `07:30 – 09:30` | QA Strategy, Automated Tests & Evidence | **Merve Öksüz** (QA) | Jest, Playwright E2E, `docs/Test_Report.md` |
| `09:30 – 11:30` | CI/CD, SonarCloud & Docker Recovery Demo (Section 4) | **Şükrü Kağan Demir** (DevOps) | GitHub Actions, SonarCloud, local Docker CLI |
| `11:30 – 12:30` | Agile Process, Sprint Velocity & Retrospectives | **Ayşe Nida Yalçınkaya** (SM) | Project Board, Sprint 1–4 release progression |
| `12:30 – 15:00` | Jury Q&A & Architectural Defense | **All Team Members** | Live Firestore Emulator UI / OpenAPI / Codebase |

## 6. Jury Q&A Defense Notes

- **Why is the lesson credit / quota system not implemented in this release?**
  Per Section 5 (*Out of Scope & Future Work*) of `docs/product-backlog.md` and `docs/system-boundary.md`, lesson credits/quotas are explicitly deferred to **Future Work**. Sprint 4 prioritized architectural reliability, read-only visibility (`US-06` `GET /appointments`, `US-07` `GET /assignments`), automated E2E/integration test coverage, SonarCloud quality gates, and one-command Docker recovery over introducing multi-document transaction risk to the verified `US-05` booking path right before final submission.
- **How do you guarantee no two students can book the same slot simultaneously?**
  `POST /appointments` executes inside a Firestore transaction on the `availabilities` and `appointments` collections that atomically verifies `slot.status === 'AVAILABLE'`, transitions it to `'BOOKED'`, and writes the appointment record (`status: 'SCHEDULED'`). Any concurrent second request receives `409 Conflict` (`SLOT_UNAVAILABLE`), and `StudentPage` automatically refreshes the calendar.
- **How is role-based access control (RBAC) enforced on `GET /assignments`, `GET /appointments`, and `GET /availability`?**
  Per `openapi.yaml` (`v0.4.0`), least-privilege authorization is enforced server-side from the signed JWT:
  - `GET /assignments` (`US-07`) is restricted to `ADMIN` (all active pairings) and `INSTRUCTOR` (only their own assigned students); calling it as a `STUDENT` is explicitly rejected with `403 Forbidden`.
  - `GET /appointments` (`US-06`) is restricted to `STUDENT` (own booked lessons with instructor details) and `INSTRUCTOR` (bookings on their own slots with student details); calling it as an `ADMIN` is explicitly rejected with `403 Forbidden`.
  - `GET /availability` (`US-04`) returns only `AVAILABLE` slots of the student's single assigned instructor (or `403 INSTRUCTOR_NOT_ASSIGNED` if unassigned or querying another/nonexistent `instructorId`, preventing user enumeration).
- **How is production seeding secured compared to local development?**
  In `backend/scripts/seed.js`, `NODE_ENV=production` refuses to seed default demo credentials (`instructor@example.com`, `student@example.com`) and requires explicit `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` environment variables.