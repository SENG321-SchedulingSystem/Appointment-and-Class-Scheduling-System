# SENG 321 - Appointment and Class Scheduling System

SENG 321 Term Project: A centralized appointment and class scheduling system with role-based access for administrators, instructors, and students.

## Live Deployment

- **Frontend (Web App):** https://seng321-scheduling.vercel.app
- **Backend (API Base URL):** https://appointment-and-class-scheduling-system.onrender.com

> **Note:** The backend runs on Render's free tier and spins down after 15 minutes of inactivity. The first request after an idle period may take up to 50 seconds to wake the service up. Visiting the API base URL directly returns a standard JSON `404` (`ROUTE_NOT_FOUND`), as only defined API endpoints are served.

## Code Quality (SonarQube Cloud)

[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=SENG321-SchedulingSystem_Appointment-and-Class-Scheduling-System&metric=alert_status)](https://sonarcloud.io/project/overview?id=SENG321-SchedulingSystem_Appointment-and-Class-Scheduling-System)

- **Public Quality Dashboard:** [SonarQube Cloud Overview](https://sonarcloud.io/project/overview?id=SENG321-SchedulingSystem_Appointment-and-Class-Scheduling-System)

## System Vision
To provide a scalable and reliable scheduling infrastructure that eliminates loss of time and operational communication overhead, centralizes private lesson scheduling processes by offering secure role management (Admin, Instructor, Student) and a seamless calendar experience in its initial release.

Details: [System Vision](docs/system-vision.md)

## System Boundary

```mermaid
graph TD
  Admin[Admin] -->|Creates users & assigns roles| System(Scheduling System)
  Instructor[Instructor] -->|Submits availability| System
  Student[Student] -->|Books / Views appointments| System
  System -->|Reads/Writes Data| DB[(Firebase Database)]
```

In-scope and deferred features: [System Boundary](docs/system-boundary.md)

## Running with Docker

Launch the entire stack (Firestore Local Emulator, automatic demo seed, Backend API, and Frontend SPA) with a single command—no cloud credentials required:

```bash
docker compose up --build
```

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:3000` (readiness check: `http://localhost:3000/health/ready`)
- **Firestore Emulator UI:** `http://localhost:4000`
- **Demo Accounts (auto-seeded on startup):**
  - Admin: `admin@example.com` / `Admin12345`
  - Instructor: `instructor@example.com` / `Instructor123`
  - Student: `student@example.com` / `Student123`

> **Note:** The local Firestore emulator runs without a persistent volume, so data is cleared on `docker compose down` and demo accounts are automatically re-seeded on the next startup.

## Running Tests

Run `npm ci` in the related folder first.

| Suite | Folder | Command |
| :--- | :--- | :--- |
| Backend unit tests (Jest) | `backend/` | `npm test` |
| Backend integration tests (Firestore Emulator) | `backend/` | `npm run test:integration` |
| Frontend unit tests (Vitest) | `frontend/` | `npm test` |
| End-to-end tests (Playwright) | `e2e/` | `npm test` |

* **Integration tests:** start the emulator with `npm run emulator` and set `FIRESTORE_EMULATOR_HOST=localhost:8080` first.
* **End-to-end tests:** start the system with `docker compose up --build` and run `npx playwright install chromium` once. Details: [e2e/README.md](e2e/README.md)

## Documentation

| Artifact | Link |
| :--- | :--- |
| Project Proposal | [docs/project-proposal.md](docs/project-proposal.md) |
| System Vision | [docs/system-vision.md](docs/system-vision.md) |
| System Boundary | [docs/system-boundary.md](docs/system-boundary.md) |
| Product Backlog | [docs/product-backlog.md](docs/product-backlog.md) |
| Combined Requirements | [REQUIREMENTS.md](REQUIREMENTS.md) |
| RACI Matrix | [docs/RACI_Matrix.md](docs/RACI_Matrix.md) |
| Individual Contributions | [CONTRIBUTIONS.md](CONTRIBUTIONS.md) |
| API Contract | [openapi.yaml](openapi.yaml) |
| API Integration Strategy | [docs/API_Integration_Strategy.md](docs/API_Integration_Strategy.md) |
| QA & Test Strategy | [docs/QA_Strategy.md](docs/QA_Strategy.md) |
| Test Report | [docs/Test_Report.md](docs/Test_Report.md) |
| Test Evidence | [docs/test-evidence/README.md](docs/test-evidence/README.md) |
| End-to-End Tests (Playwright) | [e2e/README.md](e2e/README.md) |
| SonarQube & Technical Debt Report | [docs/SonarQube_Technical_Debt_Report.md](docs/SonarQube_Technical_Debt_Report.md) |
| Live Demo Scenario | [docs/Demo_Scenario.md](docs/Demo_Scenario.md) |
| UML Sequence & Domain Diagrams | [docs/UML_Diagrams.md](docs/UML_Diagrams.md) |
| Backend API (setup & run) | [backend/README.md](backend/README.md) |
| Software Requirements Specification | [docs/SRS.md](docs/SRS.md) |
| Software Architecture (C4 & ADRs) | [docs/Architecture.md](docs/Architecture.md) |
| Non-Functional Requirements & Quality Measures | [docs/NFR_Quality_Measures.md](docs/NFR_Quality_Measures.md) |
| UI/UX Specification & User Flows | [docs/UI_UX_Specification.md](docs/UI_UX_Specification.md) |
| Deployment Architecture | [docs/Deployment_Architecture.md](docs/Deployment_Architecture.md) |
| Git Workflow & Release Process | [docs/Git_Workflow.md](docs/Git_Workflow.md) |
| Sprint 2 Release Notes | [docs/Sprint_2_Release_Notes.md](docs/Sprint_2_Release_Notes.md) |
| Sprint 3 Release Notes | [docs/Sprint_3_Release_Notes.md](docs/Sprint_3_Release_Notes.md) |
| Sprint 4 Release Notes | [docs/Sprint_4_Release_Notes.md](docs/Sprint_4_Release_Notes.md) |
| Sprint 1 Retrospective | [docs/sprint-1-retrospective.md](docs/sprint-1-retrospective.md) |
| Sprint 2 Retrospective | [docs/sprint-2-retrospective.md](docs/sprint-2-retrospective.md) |
| Sprint 3 Retrospective | [docs/sprint-3-retrospective.md](docs/sprint-3-retrospective.md) |
| Sprint 4 Retrospective | [docs/sprint-4-retrospective.md](docs/sprint-4-retrospective.md) |

## Team Roles
For the detailed responsibility distribution, see the [RACI Matrix](docs/RACI_Matrix.md).

* **Miraç Burak Esentürk** (@mburakesenturk) - Product Owner & Requirements Engineer
* **Eren Okat** (@erenokt3) - Lead Software Architect & Technical Lead
* **Furkan Çelebi** (@furkancelebi06) - Implementation & Integration Engineer
* **Ayşe Nida Yalçınkaya** (@anykaya06-cloud) - Scrum Master & Agile Process Coach
* **Merve Öksüz** (@MRVMerve) - QA & Test Automation Engineer
* **Şükrü Kağan Demir** (@kagandemir03) - DevOps & CI/CD Infrastructure Engineer

## Repository Workflow (Git-Flow)
* `main`: Contains assessed or released versions only (e.g., tagged sprint-1).
* `develop`: Integrates completed work intended for the next sprint release.
* `feature/*`: Short-lived branches for a single user story, technical task, or defect.

Full branching, review and release rules: [Git Workflow](docs/Git_Workflow.md)

## Team Rules
* **Issue First:** Every change starts with a GitHub Issue, and the PR references it.
* **Pull Requests:** Direct pushes to main and develop are blocked.
* **Merge Requirements:** Every PR needs at least **1 peer review** and **green CI checks** before merging. The backend tests, the frontend lint and build, and the OpenAPI lint are required by the branch rules. SonarQube Cloud, Playwright E2E, the Docker Compose smoke test and Markdown/YAML validation also run when they apply to the change.

## License
This project is licensed under the [MIT License](LICENSE). The rationale is given in the [Project Proposal](docs/project-proposal.md).

## Sprint 1 Submission
* **Release Tag:** [sprint-1](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/releases/tag/sprint-1)
* **Pull Request:** [Sprint 1 Merged PRs](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/pulls?q=is%3Apr+is%3Amerged+base%3Amain)
* **Project Board (Issues):** [SENG 321 Project Board](https://github.com/orgs/SENG321-SchedulingSystem/projects/2)

## Sprint 2 Submission
* **Release Tag:** [sprint-2](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/releases/tag/sprint-2)
* **Release Notes:** [Sprint 2 Release Notes](docs/Sprint_2_Release_Notes.md)
* **Retrospective:** [Sprint 2 Retrospective](docs/sprint-2-retrospective.md)
* **Project Board (Issues):** [SENG 321 Project Board](https://github.com/orgs/SENG321-SchedulingSystem/projects/2)

## Sprint 3 Submission
* **Release Tag:** [sprint-3](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/releases/tag/sprint-3)
* **Release Notes:** [Sprint 3 Release Notes](docs/Sprint_3_Release_Notes.md)
* **Retrospective:** [Sprint 3 Retrospective](docs/sprint-3-retrospective.md)
* **Test Report:** [Sprint 3 Test Report](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/blob/sprint-3/docs/Test_Report.md)
* **Live Deployment:** [Web App](https://seng321-scheduling.vercel.app) and [Backend API](https://appointment-and-class-scheduling-system.onrender.com)
* **CI Pipeline:** [GitHub Actions](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/actions)
* **Project Board (Issues):** [SENG 321 Project Board](https://github.com/orgs/SENG321-SchedulingSystem/projects/2)

## Sprint 4 (Final) Submission
* **Release Tag:** [sprint-4](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/releases/tag/sprint-4)
* **Patch Release:** [v1.1.1](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/releases/tag/v1.1.1)
* **Release Notes:** [Sprint 4 Release Notes](docs/Sprint_4_Release_Notes.md)
* **Retrospective:** [Sprint 4 Retrospective](docs/sprint-4-retrospective.md)
* **Test Report:** [Final Test Report](docs/Test_Report.md)
* **SonarQube & Technical Debt Report:** [SonarQube & Technical Debt Report](docs/SonarQube_Technical_Debt_Report.md)
* **Live Demo Scenario:** [Demo Scenario](docs/Demo_Scenario.md)
* **Individual Contributions:** [CONTRIBUTIONS.md](CONTRIBUTIONS.md)
* **Live Deployment:** [Web App](https://seng321-scheduling.vercel.app) and [Backend API](https://appointment-and-class-scheduling-system.onrender.com)
* **CI Pipeline:** [GitHub Actions](https://github.com/SENG321-SchedulingSystem/Appointment-and-Class-Scheduling-System/actions)
* **Project Board (Issues):** [SENG 321 Project Board](https://github.com/orgs/SENG321-SchedulingSystem/projects/2)
