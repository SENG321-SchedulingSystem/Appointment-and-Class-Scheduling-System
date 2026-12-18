# Quality Assurance and Testing Strategy - Sprint 4

## Role Owner: Merve Öksüz (Quality Assurance & Test Automation Engineer)

## 1. Definition of Ready (DoR) for User Stories
A user story is considered "Ready" for implementation and testing only if it meets the following criteria:
- Clear user role and objective defined (As a [Role], I want [Feature] so that [Benefit]).
- Acceptance criteria are explicitly written and agreed upon with the Product Owner.
- Technical dependencies and API contracts (`openapi.yaml`) are defined.
- Test scenarios (including edge cases and error codes) are outlined by QA.
- The story is small enough to be completed within a single sprint.

## 2. QA Strategy & Testing Framework
- **Testing Levels:** Unit testing, Integration testing (including concurrency tests), API contract validation, and end-to-end (E2E) testing of the user interface.
- **Coverage Goal:** Maintain a mandatory minimum of **50% unit-test coverage** across all modules.
- **Test Tools:** Jest and Supertest for the backend unit tests, which run in the CI/CD pipeline via GitHub Actions; Jest with the Firestore Emulator for the backend integration tests (`npm run test:integration`); Vitest and React Testing Library for the frontend unit tests; Playwright for the E2E tests in `e2e/`, which run in their own GitHub Actions workflow. The results are reported in [`Test_Report.md`](Test_Report.md).
- **Defect Tracking:** GitHub Issues with a bug report template and labels. Every defect found during testing is reported as an issue.
- **Contract Rule:** All test scenarios are derived from the status codes defined in `openapi.yaml`. A scenario is added to the table only after the code exists in the merged contract.
- **Non-Functional Verification:** Performance, concurrency, security and accessibility targets are defined in [`NFR_Quality_Measures.md`](NFR_Quality_Measures.md) and verified with the measures listed there.

## 3. Expected Error Codes
- **400 Bad Request:** Invalid input, such as a past date or missing/invalid fields.
- **401 Unauthorized:** The user is not logged in (missing or invalid token).
- **403 Forbidden:** The user is logged in but is not allowed to perform the action (e.g. a non-admin creating a user, or a student accessing an instructor who is not assigned to them).
- **404 Not Found:** The referenced resource does not exist (e.g. a nonexistent user, instructor or availability slot).
- **409 Conflict:** The resource already exists or is already taken (occupied time slot, duplicate email, deleting an already booked slot).

## 4. Story-to-Test Traceability
Stories refer to the backlog issues (US-01 = #19 ... US-05 = #23). US-06 and US-07 were added in Sprint 4 and have no issue number in the backlog yet. Endpoints and status codes follow the API contract in `openapi.yaml` (v0.4.0). Login (`POST /auth/login`) is traced to US-01, user listing (`GET /users`) to US-02, slot deletion to US-03, listing of appointments (`GET /appointments`) to US-06 and listing of assignments (`GET /assignments`) to US-07, as in the product backlog.

| Story | Scenario | Endpoint | Expected |
|-------|----------|----------|----------|
| US-01 (#19) | Login with valid credentials (returns token, userId, name, role) | POST /auth/login | 200 |
| US-01 (#19) | Login with missing or malformed email or password | POST /auth/login | 400 |
| US-01 (#19) | Login with wrong credentials | POST /auth/login | 401 (code: UNAUTHORIZED) |
| US-01 (#19) | Create a user with valid credentials | POST /users | 201 |
| US-01 (#19) | Register with an already registered email | POST /users | 409 (code: EMAIL_ALREADY_EXISTS) |
| US-01 (#19) | Invalid or missing fields (e.g. missing password) | POST /users | 400 |
| US-01 (#19) | Create a user without a token | POST /users | 401 (code: UNAUTHORIZED) |
| US-01 (#19) | Non-admin user tries to create a user | POST /users | 403 (code: FORBIDDEN) |
| US-02 (#20) | Admin lists users filtered by role | GET /users | 200 |
| US-02 (#20) | Invalid role filter | GET /users | 400 |
| US-02 (#20) | List users without a token | GET /users | 401 (code: UNAUTHORIZED) |
| US-02 (#20) | Non-admin user tries to list users | GET /users | 403 (code: FORBIDDEN) |
| US-02 (#20) | Admin assigns a student to an instructor | POST /assignments | 201 |
| US-02 (#20) | Missing or invalid studentId / instructorId | POST /assignments | 400 |
| US-02 (#20) | Role mismatch (e.g. assigning a student to another student) | POST /assignments | 400 |
| US-02 (#20) | Assign a student without a token | POST /assignments | 401 (code: UNAUTHORIZED) |
| US-02 (#20) | Non-admin user tries to assign | POST /assignments | 403 (code: FORBIDDEN) |
| US-02 (#20) | Assign a nonexistent user | POST /assignments | 404 (code: RESOURCE_NOT_FOUND) |
| US-03 (#21) | Instructor adds a valid future time slot | POST /availability | 201 |
| US-03 (#21) | Instructor adds availability in the past | POST /availability | 400 |
| US-03 (#21) | Instructor adds a slot whose endTime is not after startTime | POST /availability | 400 |
| US-03 (#21) | Instructor adds a slot that overlaps an existing slot of theirs | POST /availability | 400 |
| US-03 (#21) | Add availability without a token | POST /availability | 401 (code: UNAUTHORIZED) |
| US-03 (#21) | Non-instructor tries to add availability | POST /availability | 403 (code: FORBIDDEN) |
| US-03 (#21) | Instructor lists their own slots (AVAILABLE and BOOKED) | GET /availability | 200 |
| US-03 (#21) | Instructor deletes an unbooked slot | DELETE /availability/{id} | 204 |
| US-03 (#21) | Delete with an invalid slot id | DELETE /availability/{id} | 400 |
| US-03 (#21) | Delete a slot without a token | DELETE /availability/{id} | 401 (code: UNAUTHORIZED) |
| US-03 (#21) | Delete a slot of another instructor or as a non-instructor | DELETE /availability/{id} | 403 (code: FORBIDDEN) |
| US-03 (#21) | Delete a nonexistent slot | DELETE /availability/{id} | 404 (code: SLOT_NOT_FOUND) |
| US-03 (#21) | Delete a slot that is already booked | DELETE /availability/{id} | 409 (code: SLOT_ALREADY_BOOKED) |
| US-04 (#22) | Assigned instructor has no availability | GET /availability | 200 + [] |
| US-04 (#22) | Student sees only AVAILABLE slots of the assigned instructor | GET /availability | 200, no BOOKED slots in the response |
| US-04 (#22) | Boundary date/time filtering (from/to) | GET /availability | 200, only slots inside the range |
| US-04 (#22) | Invalid from/to date-time format | GET /availability | 400 |
| US-04 (#22) | List availability without a token | GET /availability | 401 (code: UNAUTHORIZED) |
| US-04 (#22) | Student requests an instructor not assigned to them, or has no assigned instructor | GET /availability | 403 (code: INSTRUCTOR_NOT_ASSIGNED) |
| US-04 (#22) | Admin, or an instructor asking for another instructor's slots | GET /availability | 403 |
| US-04 (#22) | Nonexistent instructor | GET /availability | 403 (code: INSTRUCTOR_NOT_ASSIGNED) |
| US-05 (#23) | Book a free slot (slot becomes BOOKED, appointment is SCHEDULED) | POST /appointments | 201 |
| US-05 (#23) | studentId sent in the request body is ignored, token user is stored | POST /appointments | 201, studentId equals the token user |
| US-05 (#23) | Book an occupied slot | POST /appointments | 409 (code: SLOT_UNAVAILABLE) |
| US-05 (#23) | Two students book the same slot concurrently | POST /appointments | one 201, one 409 |
| US-05 (#23) | Book without logging in | POST /appointments | 401 (code: UNAUTHORIZED) |
| US-05 (#23) | Missing availabilityId | POST /appointments | 400 |
| US-05 (#23) | Book a slot of an instructor not assigned to the student | POST /appointments | 403 (code: INSTRUCTOR_NOT_ASSIGNED) |
| US-05 (#23) | Nonexistent availabilityId | POST /appointments | 404 (code: SLOT_NOT_FOUND) |
| US-06 | Student lists own appointments with the instructor details, ordered by start time | GET /appointments | 200 |
| US-06 | Instructor lists the booked slots with the student details | GET /appointments | 200 |
| US-06 | Student without a booking | GET /appointments | 200 + [] |
| US-06 | from/to filters limit the list | GET /appointments | 200, only appointments inside the range |
| US-06 | Invalid from/to date-time format | GET /appointments | 400 (code: VALIDATION_ERROR) |
| US-06 | List appointments without a token | GET /appointments | 401 (code: UNAUTHORIZED) |
| US-06 | Administrator lists appointments | GET /appointments | 403 (code: FORBIDDEN) |
| US-07 | Instructor lists only their own students | GET /assignments | 200 |
| US-07 | Administrator lists the pairings of all instructors | GET /assignments | 200 |
| US-07 | List assignments without a token | GET /assignments | 401 (code: UNAUTHORIZED) |
| US-07 | Student lists assignments | GET /assignments | 403 (code: FORBIDDEN) |

## 5. Contract Coverage
Every status code defined in `openapi.yaml` (v0.4.0) has at least one scenario in the table above (measure QM-06 in [`NFR_Quality_Measures.md`](NFR_Quality_Measures.md)). When the contract changes, this table is updated in the same sprint, and a scenario is added only after its status code exists in the merged contract.