# Refined Product Backlog (Sprint 4 – Final Submission)

This backlog specifies the functional requirements, user stories, sub-tasks, Gherkin (`Given-When-Then`) acceptance criteria, effort estimates, dependencies, and assigned engineering owners for the **Appointment and Class Scheduling System**.

**Document Version:** 3.2 (Sprint 4 – Final Release Acceptance)  
**SRS Reference:** `docs/SRS.md` (`FR-00` - `FR-11`)  
**API Contract Reference:** `openapi.yaml` (`v0.4.0` — MVP delivered under `v0.3.0`)  
**Product Owner:** Miraç Burak Esentürk  
**Last Updated:** December 19, 2026

---

## 1. Epics & Feature Overview

The product backlog is organized into two primary architectural epics covering the delivered Sprint 3 MVP (`US-01`–`US-05`) and the finalized Sprint 4 read-only visibility enhancements (`US-06`, `US-07`):

- **Epic 1: Identity, User Provisioning & Authorization (`US-01`, `US-02`, `US-07`)**
  - Governs authentication (`POST /auth/login`), administrative user onboarding, user listing by role (`GET /users`), role integrity, exclusive **1-to-1** student-instructor pairing authorization (`POST /assignments`), and read-only assignment listing for instructors and administrators (`GET /assignments`).
- **Epic 2: Availability & Atomic Appointment Engine (`US-03`, `US-04`, `US-05`, `US-06`)**
  - Governs forward-looking calendar availability declarations, instructor slot management (viewing own slots and deleting unbooked slots), privacy-filtered student search queries, atomic concurrent appointment reservation (`POST /appointments`), and role-based read-only appointment visibility (`GET /appointments`).

---

## 2. Product Backlog Matrix

| Priority | ID | Issue | Epic | User Story | Mapped SRS | Estimate (SP) | Dependencies | Assigned Owner | Status |
| :---: | :---: | :---: | :--- | :--- | :---: | :---: | :--- | :--- | :--- |
| **1** | **US-01** | `#19` | Epic 1: Identity & Provisioning | As an **Admin**, I want to add new instructors and students to the system so that I can manage authorized users. | `FR-00` - `FR-03` | **5** | None (Root Story) | Furkan Çelebi (`@furkancelebi06`) | Done |
| **2** | **US-02** | `#20` | Epic 1: Identity & Provisioning | As an **Admin**, I want to list users by role and assign a student to a single instructor (and update it if needed) so that I can establish exclusive 1-to-1 authorization for taking lessons. | `FR-01`, `FR-02`, `FR-04`, `FR-09` | **3** | US-01 | Furkan Çelebi (`@furkancelebi06`) | Done |
| **3** | **US-03** | `#21` | Epic 2: Availability & Booking | As an **Instructor**, I want to add my available teaching hours, view my own slots, and delete unbooked slots so that my assigned students can book appointments with me. | `FR-01`, `FR-02`, `FR-05`, `FR-06`, `FR-07` | **5** | US-01 | Eren Okat (`@erenokt3`) & Miraç Burak Esentürk (`@mburakesenturk`) | Done |
| **4** | **US-04** | `#22` | Epic 2: Availability & Booking | As a **Student**, I want to view only the available lesson hours of my single assigned instructor so that I can plan an appointment without seeing other students' private bookings. | `FR-01`, `FR-02`, `FR-07` | **3** | US-02, US-03 | Furkan Çelebi (`@furkancelebi06`) & Miraç Burak Esentürk (`@mburakesenturk`) | Done |
| **5** | **US-05** | `#23` | Epic 2: Availability & Booking | As a **Student**, I want to book an appointment for an available slot of my assigned instructor so that I can complete my lesson reservation safely. | `FR-01`, `FR-02`, `FR-08` | **8** | US-02, US-03, US-04 | Eren Okat (`@erenokt3`) & Miraç Burak Esentürk (`@mburakesenturk`) | Done |
| **6** | **US-06** | `#205` / `#221` | Epic 2: Availability & Booking | As a **Student** or **Instructor**, I want to view my scheduled appointments with participant details so that students can track their booked lessons and instructors can see which student booked each slot. | `FR-01`, `FR-02`, `FR-10` | **3** | US-03, US-05 | Furkan Çelebi (`@furkancelebi06`) & Miraç Burak Esentürk (`@mburakesenturk`) | Done |
| **7** | **US-07** | `#205` / `#221` | Epic 1: Identity & Provisioning | As an **Instructor** or **Admin**, I want to view existing student-instructor assignments so that instructors can see their assigned students and administrators can review current pairings. | `FR-01`, `FR-02`, `FR-11` | **2** | US-02 | Furkan Çelebi (`@furkancelebi06`) & Miraç Burak Esentürk (`@mburakesenturk`) | Done |

---

## 3. Detailed User Stories, Sub-Tasks & Gherkin Acceptance Criteria

### US-01: Admin User Provisioning (`#19`) — `Done`
- **User Story:** As an **Admin**, I want to add new instructors and students to the system so that I can manage authorized users.
- **Mapped SRS & Endpoints:** `FR-00`, `FR-01`, `FR-02`, `FR-03` (`POST /auth/login`, `POST /users`)

#### Sub-Tasks
- [x] **Task 1.1:** Design Login (Screen 1) and Admin User Provisioning form with required password input (Screen 2a) in Figma (Owner: Nida `@anykaya06-cloud`).
- [x] **Task 1.2:** Implement `POST /auth/login` returning `token`, `userId`, `name`, and `role`, and `POST /users` with mandatory password validation/hashing and unique email enforcement.
- [x] **Task 1.3:** Apply JWT authentication (`401 Unauthorized`) and `ADMIN` role guard middleware (`403 Forbidden`).
- [x] **Task 1.4:** Add automated contract and integration tests for `200`, `201`, `400`, `401`, `403`, and `409` responses, and verify live production UAT (`#139`).

#### Acceptance Criteria (Given-When-Then)
    Scenario 1: Successful user login
      Given a user exists with valid email and password
      When the user sends a POST request to "/auth/login" with their credentials
      Then the system should return HTTP 200 OK with a valid JWT "token", "userId", "name", and "role"

    Scenario 2: Successful user account creation by Admin
      Given I am authenticated with a valid JWT as a user with role "ADMIN"
      When I send a POST request to "/users" with valid name, unique email, required password, and role ("STUDENT" or "INSTRUCTOR")
      Then the system should securely hash the password and persist the user account
      And return HTTP 201 Created with the created user metadata ("id", "name", "email", "role")

    Scenario 3: Duplicate email registration attempt
      Given I am authenticated as an "ADMIN"
      And a user with email "student@example.com" already exists in the database
      When I send a POST request to "/users" with email "student@example.com"
      Then the system should reject the registration with HTTP 409 Conflict ("EMAIL_ALREADY_EXISTS")

    Scenario 4: Missing or invalid request parameters
      Given I am authenticated as an "ADMIN"
      When I send a POST request to "/users" with missing required fields (such as missing/weak password) or malformed email
      Then the system should reject the request with HTTP 400 Bad Request

    Scenario 5: Unauthenticated or unauthorized access
      Given I send a POST request to "/users" without a valid JWT token
      Then the system should return HTTP 401 Unauthorized
      When I send the request with a valid "INSTRUCTOR" or "STUDENT" token instead
      Then the system should reject the request with HTTP 403 Forbidden

---

### US-02: Admin 1-to-1 Student-Instructor Assignment (`#20`) — `Done`
- **User Story:** As an **Admin**, I want to list users by role and assign a student to a single instructor (and update that assignment if needed) so that I can establish exclusive 1-to-1 authorization for taking lessons.
- **Mapped SRS & Endpoints:** `FR-01`, `FR-02`, `FR-04`, `FR-09` (`GET /users`, `POST /assignments`)

#### Sub-Tasks
- [x] **Task 2.1:** Design 1-to-1 Student-Instructor pairing panel in Admin Dashboard (Figma Screens 2a/2b) (Owner: Nida `@anykaya06-cloud`).
- [x] **Task 2.2:** Implement `GET /users?role=INSTRUCTOR` and `GET /users?role=STUDENT` for Admin dropdown selection.
- [x] **Task 2.3:** Implement `POST /assignments` enforcing a single active instructor per student, validating user existence (`404`) and strict role matching (`STUDENT` + `INSTRUCTOR`, `400`).
- [x] **Task 2.4:** Add automated Jest tests covering `200`, `201`, `400`, `401`, `403`, and `404` status codes, and verify live production UAT (`#139`).

#### Acceptance Criteria (Given-When-Then)
    Scenario 1: Admin lists instructors and students for assignment
      Given I am authenticated as an "ADMIN"
      When I send a GET request to "/users?role=INSTRUCTOR" or "/users?role=STUDENT"
      Then the system should return HTTP 200 OK with the filtered list of users

    Scenario 2: Successful 1-to-1 student-instructor assignment
      Given I am authenticated as an "ADMIN"
      And "studentId" exists with role "STUDENT" and "instructorId" exists with role "INSTRUCTOR"
      When I send a POST request to "/assignments" with "studentId" and "instructorId"
      Then the system should persist the exclusive 1-to-1 assignment relation in the database
      And return HTTP 201 Created

    Scenario 3: Missing or invalid request fields
      Given I am authenticated as an "ADMIN"
      When I send a POST request to "/assignments" with missing IDs or invalid role types
      Then the system should return HTTP 400 Bad Request

    Scenario 4: Unauthenticated or non-admin assignment attempt
      Given I send a POST request to "/assignments" without a valid JWT
      Then the system should return HTTP 401 Unauthorized
      When I send the request as a "STUDENT" or "INSTRUCTOR"
      Then the system should return HTTP 403 Forbidden

    Scenario 5: Nonexistent student or instructor ID
      Given I am authenticated as an "ADMIN"
      When I send a POST request to "/assignments" with a "studentId" or "instructorId" that does not exist
      Then the system should return HTTP 404 Not Found

---

### US-03: Instructor Availability Publishing & Slot Deletion (`#21`) — `Done`
- **User Story:** As an **Instructor**, I want to add my available teaching hours, view my own slots, and delete unbooked slots so that my assigned students can book appointments with me.
- **Mapped SRS & Endpoints:** `FR-01`, `FR-02`, `FR-05`, `FR-06`, `FR-07` (`POST /availability`, `GET /availability?instructorId={id}`, `DELETE /availability/{id}`)

#### Sub-Tasks
- [x] **Task 3.1:** Design Instructor Calendar View in Figma (Screen 3: add slot, view own slots, and delete `AVAILABLE` slots only) (Owner: Nida `@anykaya06-cloud`).
- [x] **Task 3.2:** Implement `POST /availability` with forward-looking UTC timestamp and chronological order checks.
- [x] **Task 3.3:** Support `GET /availability?instructorId={id}` for instructors viewing their own slots, implement `DELETE /availability/{id}` permitting deletion strictly when `status == "AVAILABLE"` (`204 No Content`), and deliver Screen 3 (`InstructorPage.jsx`, `#107` / PR `#109`).
- [x] **Task 3.4:** Add unit and integration tests for past dates (`400`), unauthenticated access (`401`), and deleting `BOOKED` slots (`409`), and verify live production UAT (`#139`).

#### Acceptance Criteria (Given-When-Then)
    Scenario 1: Instructor publishes a valid forward-looking availability slot
      Given I am authenticated as an "INSTRUCTOR"
      When I send a POST request to "/availability" with future ISO-8601 "startTime" and "endTime" ("endTime" > "startTime")
      Then the system should save the availability slot with status "AVAILABLE"
      And return HTTP 201 Created with the slot metadata ("id", "instructorId", "startTime", "endTime", "status")

    Scenario 2: Instructor views their own created availability slots
      Given I am authenticated as an "INSTRUCTOR" with ID "inst-1"
      When I send a GET request to "/availability?instructorId=inst-1"
      Then the system should return HTTP 200 OK containing my "AVAILABLE" and "BOOKED" slots

    Scenario 3: Slot entry for past dates or invalid chronological order
      Given I am authenticated as an "INSTRUCTOR"
      When I send a POST request to "/availability" with a past "startTime" or "endTime" <= "startTime"
      Then the system should reject the request with HTTP 400 Bad Request

    Scenario 4: Instructor deletes an unbooked availability slot
      Given I am authenticated as an "INSTRUCTOR"
      And I own an availability slot with "id" and status "AVAILABLE"
      When I send a DELETE request to "/availability/{id}"
      Then the system should remove the slot and return HTTP 204 No Content

    Scenario 5: Instructor attempts to delete a booked slot
      Given I am authenticated as an "INSTRUCTOR"
      And an availability slot has already been booked by a student (status "BOOKED")
      When I send a DELETE request to "/availability/{id}"
      Then the system should reject direct deletion and return HTTP 409 Conflict

---

### US-04: Student View Assigned Instructor Availability (`#22`) — `Done`
- **User Story:** As a **Student**, I want to view only the available lesson hours of my single assigned instructor so that I can plan an appointment without seeing other students' private bookings.
- **Mapped SRS & Endpoint:** `FR-01`, `FR-02`, `FR-07` (`GET /availability`)

#### Sub-Tasks
- [x] **Task 4.1:** Design Student Booking Panel in Figma (Screen 4: showing only `AVAILABLE` slots of the assigned instructor and empty/unassigned feedback for `403 INSTRUCTOR_NOT_ASSIGNED`) (Owner: Nida `@anykaya06-cloud`).
- [x] **Task 4.2:** Implement `GET /availability` resolving the student's single assigned instructor via JWT `userId`, returning `403 INSTRUCTOR_NOT_ASSIGNED` if no instructor is assigned.
- [x] **Task 4.3:** Filter records deterministically by `status == "AVAILABLE"` and optional `from` / `to` date-time boundary parameters, and deliver Screen 4 (`StudentPage.jsx`, `#108` / PR `#118`).
- [x] **Task 4.4:** Write tests verifying `BOOKED` slots and unassigned instructors are hidden, unassigned students receive `403 INSTRUCTOR_NOT_ASSIGNED`, and unauthorized roles receive `401`/`403`; verify live production UAT (`#139`).

#### Acceptance Criteria (Given-When-Then)
    Scenario 1: Student views available slots of their single assigned instructor
      Given I am authenticated as a "STUDENT" assigned to Instructor A
      And Instructor A has open "AVAILABLE" future slots and private "BOOKED" slots
      When I send a GET request to "/availability" (with optional "from" and "to" query parameters)
      Then the system should return HTTP 200 OK containing only the "AVAILABLE" slots matching the date boundaries
      And any "BOOKED" slots must be excluded from the response

    Scenario 2: Assigned instructor has no available slots
      Given I am authenticated as a "STUDENT" assigned to Instructor A
      And Instructor A currently has no open "AVAILABLE" slots
      When I send a GET request to "/availability"
      Then the system should return HTTP 200 OK with an empty list "[]"

    Scenario 3: Student has no assigned instructor
      Given I am authenticated as a "STUDENT" who has not been assigned to any instructor yet
      When I send a GET request to "/availability"
      Then the system should reject the request with HTTP 403 Forbidden ("INSTRUCTOR_NOT_ASSIGNED")

    Scenario 4: Unauthenticated or forbidden availability access
      Given I send a GET request to "/availability" without a valid JWT
      Then the system should return HTTP 401 Unauthorized
      When I am authenticated as an "ADMIN" (or as an "INSTRUCTOR" requesting another instructor's slots)
      Then the system should reject the request with HTTP 403 Forbidden

---

### US-05: Concurrency-Safe Appointment Booking (`#23`) — `Done`
- **User Story:** As a **Student**, I want to book an appointment for an available slot of my assigned instructor so that I can complete my lesson reservation safely.
- **Mapped SRS & Endpoint:** `FR-01`, `FR-02`, `FR-08` (`POST /appointments`)

#### Sub-Tasks
- [x] **Task 5.1:** Design one-click appointment booking confirmation and conflict alert states in Figma (Screen 4) (Owner: Nida `@anykaya06-cloud`).
- [x] **Task 5.2:** Implement `POST /appointments` accepting `availabilityId` wrapped in an atomic Firebase Firestore transaction and setting appointment status to `SCHEDULED`.
- [x] **Task 5.3:** Enforce JWT authentication (`401`) and authorization check ensuring the target `availabilityId` belongs to the student's assigned instructor (`403`), and integrate booking & `409 Conflict` UX in Screen 4 (`StudentPage.jsx`, `#108` / PR `#118`).
- [x] **Task 5.4:** Write concurrency tests firing simultaneous booking requests to verify one `201 Created` and one `409 Conflict`, and verify live production UAT (`#139`).

#### Acceptance Criteria (Given-When-Then)
    Scenario 1: Student successfully books an available slot
      Given I am authenticated as a "STUDENT" assigned to Instructor A
      And "avail-101" belongs to Instructor A with status "AVAILABLE"
      When I send a POST request to "/appointments" with "availabilityId": "avail-101"
      Then the system should atomically lock "avail-101" as "BOOKED" and create the appointment record with status "SCHEDULED"
      And return HTTP 201 Created with the confirmed appointment metadata ("id", "availabilityId", "studentId", "status")

    Scenario 2: Race condition / concurrent booking prevention
      Given Student 1 and Student 2 are both assigned to Instructor A
      And "avail-101" has status "AVAILABLE"
      When Student 1 and Student 2 send simultaneous POST requests to "/appointments" for "availabilityId": "avail-101"
      Then exactly one transaction shall succeed with HTTP 201 Created (status "SCHEDULED")
      And the competing request shall fail with HTTP 409 Conflict ("SLOT_UNAVAILABLE")

    Scenario 3: Student attempts to book a slot of an unassigned instructor or without authentication
      Given I send a POST request to "/appointments" without a valid JWT
      Then the system should return HTTP 401 Unauthorized
      When I am authenticated as a "STUDENT" assigned only to Instructor A and send "availabilityId": "avail-202" belonging to Instructor B
      Then the system should reject the booking with HTTP 403 Forbidden

---

### US-06: Role-Based Appointment Visibility (`GET /appointments`) — `Done`
- **User Story:** As a **Student** or **Instructor**, I want to view my scheduled appointments with participant details so that students can track their booked lessons ("My Appointments") and instructors can identify which student booked each slot.
- **Mapped SRS & Endpoint:** `FR-01`, `FR-02`, `FR-10` (`GET /appointments`)

#### Sub-Tasks
- [x] **Task 6.1:** Define `GET /appointments` schema and role-based response payloads in `openapi.yaml` (`v0.4.0`) (Owner: Eren `@erenokt3`, PR `#171`).
- [x] **Task 6.2:** Implement read-only `GET /appointments` for `STUDENT` (own appointments with instructor metadata) and `INSTRUCTOR` (booked slots with student metadata) with automated unit and integration tests (Owner: Furkan `@furkancelebi06`, PR `#180`).
- [x] **Task 6.3:** Integrate "My Appointments" list and own-booked slot calendar indicator in Screen 4 (`StudentPage.jsx`), display student details on `BOOKED` slots in Screen 3 (`InstructorPage.jsx`), and add Vitest unit test suites (Owner: Miraç `@mburakesenturk`, Issue `#205` / PR `#206`).
- [x] **Task 6.4:** Cover `GET /appointments` flows in automated E2E tests and live production UAT sign-off (Owners: Merve `@MRVMerve` [PR `#208`] & Miraç `@mburakesenturk` [Issue `#221`]).

#### Acceptance Criteria (Given-When-Then)
    Scenario 1: Student views their own booked appointments
      Given I am authenticated as a "STUDENT" with one or more booked appointments
      When I send a GET request to "/appointments"
      Then the system should return HTTP 200 OK with only my appointments including "id", "availabilityId", "startTime", "endTime", "instructorId", "instructorName", and "status"
      And Screen 4 displays them under "My Appointments" and highlights my booked slots on the calendar

    Scenario 2: Instructor views booked appointments on their own slots
      Given I am authenticated as an "INSTRUCTOR" with slots booked by assigned students
      When I send a GET request to "/appointments"
      Then the system should return HTTP 200 OK with my booked appointments including "id", "availabilityId", "startTime", "endTime", "studentId", "studentName", "studentEmail", and "status"
      And Screen 3 displays the booking student's name on each "BOOKED" slot

    Scenario 3: User has no scheduled appointments
      Given I am authenticated as a "STUDENT" or "INSTRUCTOR" with no booked appointments
      When I send a GET request to "/appointments"
      Then the system should return HTTP 200 OK with an empty list "[]"

    Scenario 4: Unauthenticated or unauthorized access
      Given I send a GET request to "/appointments" without a valid JWT
      Then the system should return HTTP 401 Unauthorized
      When I send the request as an "ADMIN"
      Then the system should return HTTP 403 Forbidden

---

### US-07: Role-Based Assignment Listing (`GET /assignments`) — `Done`
- **User Story:** As an **Instructor** or **Admin**, I want to view existing student-instructor assignments so that instructors can see their assigned students ("My Students") and administrators can review active pairings.
- **Mapped SRS & Endpoint:** `FR-01`, `FR-02`, `FR-11` (`GET /assignments`)

#### Sub-Tasks
- [x] **Task 7.1:** Define `GET /assignments` contract for `INSTRUCTOR` and `ADMIN` roles in `openapi.yaml` (`v0.4.0`) (Owner: Eren `@erenokt3`, PR `#171`).
- [x] **Task 7.2:** Implement read-only `GET /assignments` endpoint and automated Jest/integration tests (Owner: Furkan `@furkancelebi06`, PR `#180`).
- [x] **Task 7.3:** Add the "My Students" assigned-student list to Screen 3 (`InstructorPage.jsx`) with Vitest unit tests (Owner: Miraç `@mburakesenturk`, Issue `#205` / PR `#206`).
- [x] **Task 7.4:** Cover `GET /assignments` in automated E2E tests and live production UAT verification (Owners: Merve `@MRVMerve` [PR `#208`] & Miraç `@mburakesenturk` [Issue `#221`]).

#### Acceptance Criteria (Given-When-Then)
    Scenario 1: Instructor views their assigned students
      Given I am authenticated as an "INSTRUCTOR" with one or more assigned students
      When I send a GET request to "/assignments"
      Then the system should return HTTP 200 OK with the list of assigned students including "studentId", "studentName", and "studentEmail"
      And Screen 3 displays the assigned students in the "My Students" section

    Scenario 2: Admin lists all active student-instructor pairings
      Given I am authenticated as an "ADMIN"
      When I send a GET request to "/assignments"
      Then the system should return HTTP 200 OK with all active student-instructor pairing records

    Scenario 3: Instructor has no assigned students
      Given I am authenticated as an "INSTRUCTOR" with no assigned students
      When I send a GET request to "/assignments"
      Then the system should return HTTP 200 OK with an empty list "[]"

    Scenario 4: Unauthenticated or unauthorized access
      Given I send a GET request to "/assignments" without a valid JWT
      Then the system should return HTTP 401 Unauthorized
      When I send the request as a "STUDENT"
      Then the system should return HTTP 403 Forbidden

---

## 4. Estimation & Sizing Rationale
- **Fibonacci Scale:** Estimates represent relative effort, technical complexity, and architectural uncertainty rather than raw calendar hours.
- **High-Complexity Factor (`US-05` - 8 SP):** Highest point allocation due to concurrent race condition mitigation, distributed database transactions (Firebase transactions), and atomicity guarantees under simultaneous requests.
- **Baseline MVP Stories (`US-02`, `US-04` - 3 SP; `US-01`, `US-03` - 5 SP):** Core provisioning, availability CRUD, and role-scoped queries delivered and verified in Sprint 3 (**24 SP Done**).
- **Sprint 4 Read-Only Additions (`US-06` - 3 SP, `US-07` - 2 SP):** Scoped strictly to read-only query endpoints (`GET /appointments`, `GET /assignments`) and corresponding frontend visibility panels leveraging existing repository patterns with zero modification to the atomic booking transaction (**5 SP Done; 29 SP Total Delivered**).

---

## 5. Out of Scope & Future Work (Sprint 4 Final Submission)
- **Lesson Credit / Quota Management System (Deferred to Future Work):** Adding instructor-managed lesson credits and balance enforcement during booking is intentionally excluded from Sprint 4 for three engineering reasons:
  1. **Concurrency & Regression Risk:** Enforcing credit balances requires locking both the availability slot and the student's credit document inside the same atomic Firestore transaction, introducing regression risk to the verified `US-05` double-booking prevention suite.
  2. **System Boundary Alignment:** Introduces a new financial/credit accounting domain outside the approved `docs/SRS.md` and `docs/system-boundary.md` scope.
  3. **Final Submission Priority (December 27, 2026):** Protects delivery quality for high-weight final criteria (E2E and Integration test reports, SonarQube technical debt remediation, one-command Docker recovery, and jury architectural defense).
- **Appointment Cancellation / Rescheduling:** Canceling or modifying confirmed appointments (`DELETE /appointments/{id}`) is deferred to future releases.
- **Multi-Instructor Assignment:** Each student remains restricted to a single active instructor in `v1.1.0`.

---

## 6. Traceability, Quality Assurance & Final Release Sign-Off
- **SRS & API Contract Mapping:** Every user story maps directly to functional requirements in `docs/SRS.md` (`FR-00` - `FR-11`) and operations in `openapi.yaml` (`v0.4.0`: `POST /auth/login`, `POST /users`, `GET /users`, `POST /assignments`, `GET /assignments`, `POST /availability`, `DELETE /availability/{id}`, `GET /availability`, `POST /appointments`, `GET /appointments`).
- **Quality Assurance:** Every Gherkin acceptance criterion corresponds directly to automated Jest unit/integration tests, Firestore Emulator integration tests, Vitest frontend unit tests (111 passing tests, 92.15% line coverage), Playwright E2E scenarios (PR `#208`), SonarQube Cloud checks (Quality Gate Passed, A ratings), and live production UAT verification (`#139`, `#221`, `docs/Test_Report.md`, `docs/QA_Strategy.md`).
- **Architectural Scope:** Aligns strictly with the system boundary and component definitions documented in `docs/system-boundary.md`, `docs/Architecture.md`, and `docs/Deployment_Architecture.md`.
- **Final Release Acceptance Sign-Off (Product Owner):** All 7 scoped user stories (`US-01`–`US-07`, 29/29 SP) meet their Gherkin acceptance criteria, OpenAPI `v0.4.0` contract definitions, automated CI and SonarQube Cloud checks (Quality Gate Passed, A ratings), and live production UAT verification (`#139` & `#221`). Approved for Sprint 4 final release (`v1.1.0` / `sprint-4`) by **Miraç Burak Esentürk** (`@mburakesenturk`) on **December 19, 2026**.