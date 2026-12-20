# Non-Functional Requirements and Quality Measures - Sprint 4

**Project:** Appointment and Class Scheduling System
**Role Owner:** Merve Öksüz (QA & Test Automation Engineer)
**API Contract Reference:** `openapi.yaml` (v0.4.0)
**Related Documents:** [`QA_Strategy.md`](QA_Strategy.md), [`Architecture.md`](Architecture.md), [`product-backlog.md`](product-backlog.md), [`SRS.md`](SRS.md), [`UI_UX_Specification.md`](UI_UX_Specification.md), [`Test_Report.md`](Test_Report.md)

This document defines the non-functional requirements (NFRs) of the system and the measurable quality measures used to verify them. Every requirement has an ID, a target value and a verification method, so that it can be tested objectively. Targets were agreed in the Sprint 2 team plan. Verification was automated in Sprint 3 and extended in Sprint 4; the results are reported in [`Test_Report.md`](Test_Report.md).

---

## 1. Non-Functional Requirements

### 1.1 Performance

| ID | Requirement | Measurable Target | Verification Method |
|---|---|---|---|
| NFR-P1 | API response time | 95% of API requests respond in **< 200 ms** (measured in the local Docker Compose environment with the Firebase Emulator, 50 sequential requests per endpoint plus 10 parallel requests on `POST /appointments`) | Timing measurement script, p95 calculated from the recorded response times: `docs/test-evidence/qa_measure.mjs` on the local emulator (Sprint 3) and `docs/test-evidence/live_measure.mjs` on the deployed system (Sprint 4) |
| NFR-P2 | Appointment completion speed | A student completes the flow from the booking screen (frame 4a) to the confirmation (frame 4b) in **< 15 seconds** | Timed usability check with 3 testers on the Figma prototype / final UI |

### 1.2 Consistency and Concurrency

| ID | Requirement | Measurable Target | Verification Method |
|---|---|---|---|
| NFR-C1 | No double booking | **100%** race-condition prevention: for N simultaneous `POST /appointments` requests on the same slot, exactly one returns `201` and all others return `409 SLOT_UNAVAILABLE` | Concurrency test with N = 10 requests, repeated 100 times, 0 double bookings allowed (`docs/test-evidence/qa_measure.mjs`), plus the Jest and emulator integration tests of `POST /appointments` |
| NFR-C2 | Atomic booking | The appointment record and the slot status change (`AVAILABLE` -> `BOOKED`) are written in a single Firestore transaction; no appointment exists without a booked slot | Integration test + code review (ADR-03 in `Architecture.md`) |

### 1.3 Security

| ID | Requirement | Measurable Target | Verification Method |
|---|---|---|---|
| NFR-S1 | Authentication | All endpoints except `POST /auth/login` require a valid Bearer JWT; a missing or invalid token returns `401` (`UNAUTHORIZED`) | Contract test for every endpoint |
| NFR-S2 | Role-based authorization | Role rules are enforced on the backend: non-admin cannot call `POST /users`, `POST /assignments` or `GET /users`; `GET /appointments` is only for students and instructors (admin gets `403`); `GET /assignments` is only for instructors and admins (student gets `403`); a student can only access their assigned instructor (`403 INSTRUCTOR_NOT_ASSIGNED`) | Contract test for every `403` in `openapi.yaml` |
| NFR-S3 | No ID spoofing | The student identity is always taken from the JWT claims, never from the request body; a `studentId` sent in the payload has **0 effect** on the stored appointment | Test: send a foreign `studentId` in the body, verify the stored `studentId` equals the token's user |
| NFR-S4 | Password protection | Passwords are stored only as hashes and are **never** returned in any response | Test on `POST /users` and `GET /users` responses |

### 1.4 Reliability and Error Handling

| ID | Requirement | Measurable Target | Verification Method |
|---|---|---|---|
| NFR-R1 | Standard error format | **100%** of error responses use `application/problem+json` with the fields `title`, `status`, `code`, `detail` | Contract test on every documented error response |
| NFR-R2 | No server errors for domain failures | Expected failures (invalid input, missing resource, conflict, forbidden) return the documented `4xx` code, never `500` | Negative test per endpoint |
| NFR-R3 | Valid time slots | A slot in the past or with `endTime` <= `startTime` is always rejected with `400` | Unit and contract test on `POST /availability` |

### 1.5 Usability and Accessibility

| ID | Requirement | Measurable Target | Verification Method |
|---|---|---|---|
| NFR-U1 | Accessibility | The user interface complies with **WCAG 2.1 Level AA**: text contrast >= 4.5:1, all functions usable with the keyboard, visible focus indicator, form fields have labels, buttons and headings have meaningful names for screen readers (ARIA where needed) | Automated check (axe / Lighthouse accessibility score >= 90) + manual keyboard and screen-reader check |
| NFR-U2 | Responsive design | All screens (4 core flows, 13 Figma frames) are usable without horizontal scrolling at **1280 px** (desktop); the student and instructor screens are also usable at **360 px** (mobile, frames 3m and 4m) and **768 px** (tablet) | Manual check in browser dev tools at the three breakpoints |
| NFR-U3 | Clear conflict feedback | If a booking fails with `409`, the UI shows an understandable message and the updated slot list | Check against Figma frame 4c (Slot taken) |

### 1.6 Maintainability and Portability

| ID | Requirement | Measurable Target | Verification Method |
|---|---|---|---|
| NFR-M1 | Contract as single source of truth | `openapi.yaml` passes the Redocly lint with **0 errors** on every pull request | GitHub Actions `openapi-lint` workflow |
| NFR-M2 | Test coverage | Unit-test coverage of at least **50%** across all modules | Backend: Jest coverage report with a 50% threshold, enforced in CI. Frontend: Vitest coverage report (`npm run test:coverage`), run in the SonarQube workflow without a threshold |
| NFR-M3 | Reproducible setup | The full system (frontend, backend, Firebase Emulator) starts with a single `docker compose up` | Fresh clone start test (ADR-02 in `Architecture.md`) |

---

## 2. Quality Measures

| ID | Quality Measure | Target | Source / Tool | Checked |
|---|---|---|---|---|
| QM-01 | API response time (95th percentile) | < 200 ms | `qa_measure.mjs` (local), `live_measure.mjs` (deployed system) | Sprint 3, Sprint 4 |
| QM-02 | Booking completion time | < 15 s | Usability check, 3 testers | Sprint 3 |
| QM-03 | Double bookings under concurrency | 0 (100% prevention) | Concurrency test (10 requests x 100 runs) | Sprint 3 |
| QM-04 | OpenAPI lint errors | 0 | Redocly in GitHub Actions | Every PR |
| QM-05 | Unit-test coverage | >= 50% | Jest coverage (backend), Vitest coverage (frontend) | Sprint 3, Sprint 4 |
| QM-06 | Contract-test traceability | 100% of status codes in `openapi.yaml` have a test scenario | `QA_Strategy.md` traceability table | Every contract change |
| QM-07 | Accessibility score | >= 90 (Lighthouse), 0 critical axe violations | Lighthouse / axe | Sprint 3, Sprint 4 |
| QM-08 | Merged PRs with red CI | 0 | GitHub branch rules | Every PR |
| QM-09 | Open critical defects at release | 0 | GitHub Issues (`bug.yml` template) | Each release |

The measured results of the quality measures are in [`Test_Report.md`](Test_Report.md), section 9.

---

## 3. Story-to-NFR Traceability

Shows which NFRs protect each user story of the backlog (`product-backlog.md`).

| Story | Issue | Protecting NFRs |
|---|---|---|
| US-01 Admin user provisioning | #19 | NFR-S1, NFR-S2, NFR-S4, NFR-R1, NFR-R2, NFR-P1, NFR-U1 |
| US-02 Admin student-instructor assignment | #20 | NFR-S1, NFR-S2, NFR-R1, NFR-R2, NFR-P1, NFR-U1 |
| US-03 Instructor availability and slot deletion | #21 | NFR-S1, NFR-S2, NFR-R1, NFR-R2, NFR-R3, NFR-P1, NFR-U1, NFR-U2 |
| US-04 Student views instructor availability | #22 | NFR-S1, NFR-S2, NFR-R1, NFR-P1, NFR-U1, NFR-U2 |
| US-05 Concurrency-safe appointment booking | #23 | NFR-C1, NFR-C2, NFR-S1, NFR-S2, NFR-S3, NFR-R1, NFR-R2, NFR-P1, NFR-P2, NFR-U1, NFR-U2, NFR-U3 |
| US-06 Role-based appointment visibility | #205, #221 | NFR-S1, NFR-S2, NFR-R1, NFR-R2, NFR-P1, NFR-U1, NFR-U2 |
| US-07 Role-based assignment listing | #205, #221 | NFR-S1, NFR-S2, NFR-R1, NFR-P1, NFR-U1, NFR-U2 |
| All stories (project level) | - | NFR-M1, NFR-M2, NFR-M3 |

---

## 4. Defect Management

- Every defect found during testing is reported as a GitHub Issue using the `bug.yml` template.
- Severity: **Critical** (system unusable, double booking, security hole), **Major** (feature fails), **Minor** (cosmetic or low impact).
- A critical defect blocks the release; the release tag of a sprint is created only when QM-08 and QM-09 are satisfied.
- Each fix goes through a pull request with a linked issue, one peer review and a green CI check.

## 5. Assumptions and Open Points

- Performance targets are measured locally with the Firebase Emulator (Sprint 3). In Sprint 4 the response times of the deployed system were also measured and reported in `Test_Report.md` (section 6.3); no target is defined for cloud latency.
- The automated verification of NFR-P1, NFR-C1, NFR-S3 and the accessibility checks was done in Sprint 3 and partly repeated in Sprint 4 (response times and Lighthouse); the results are in `Test_Report.md`, section 9.
- Viewing own appointments and assignments is in scope since Sprint 4 (US-06 and US-07, see section 3). Appointment cancellation, lesson credits and profile editing remain out of scope (see `UI_UX_Specification.md`, section 2), so no NFR is defined for them.