# Sprint 4 Retrospective

**Date:** December 20, 2026
**Facilitator:** Ayşe Nida Yalçınkaya (Scrum Master & Agile Process Coach)
**Sprint Goal:** Deliver the final product for the jury and close the remaining gaps from Sprints 1–3 (Sprint 4 planning, #160).

## Sprint 4 Deliverables

| Deliverable | Owner | Issue | Pull Request |
|---|---|---|---|
| Sprint 4 planning, board, RACI matrix and stand-ups | Nida | #160, #161 | #162 |
| Final scope decision and backlog update | Miraç | #167, #203 | #168, #204 |
| `openapi.yaml` v0.4.0 with `GET /appointments` and `GET /assignments` | Eren | #169 | #171 |
| Architecture, deployment, UML and database schema aligned with the code | Eren | #170 | #172 |
| US-06 and US-07: backend endpoints | Furkan | #179 | #180 |
| US-06 and US-07: "My Appointments" and "My Students" screens with unit tests | Miraç | #205 | #206 |
| SonarQube Cloud analysis in CI, with backend and frontend coverage | Kağan | #177, #183, #201 | #178, #184, #202 |
| SonarQube Cloud fixes | Furkan, Nida | #181, #213 | #182, #214 |
| SonarQube and technical debt report | Furkan | #197 | #198 |
| End-to-end tests (Playwright) | Merve | #163, #207 | #164, #208 |
| Frontend unit tests (Vitest) | Merve | #187 | #188 |
| Integration tests on the Firestore Emulator | Merve | #189 | #190 |
| Live response times and Lighthouse at 360 px | Merve | #193, #195 | #194, #196 |
| Final test report, `QA_Strategy.md` and NFR updates | Merve | #209, #211, #227 | #210, #212, #228 |
| End-to-end tests in CI on the Docker Compose stack | Kağan | #185 | #186 |
| Docker Compose recovery evidence | Kağan | #191 | #192 |
| Base images moved to AWS ECR Public | Kağan | #199 | #200 |
| Frontend `npm audit` fixes | Furkan | #165 | #166 |
| Live demo scenario | Miraç | #175 | #176 |
| UI/UX specification update for US-06 and US-07 | Nida | #215 | #216 |
| README test commands and Sprint 4 document links | Nida | #217 | #218 |
| Acceptance testing of US-06 and US-07 on the live system, final backlog and `SRS.md` | Miraç | #221 | #222 |
| Release notes (Sprint 2 correction and Sprint 4) | Kağan | #173, #231 | #174, #232 |
| Individual contributions (`CONTRIBUTIONS.md`) | All members | #219, #221, #223, #225, #229, #231 | #220, #222, #224, #226, #230, #232 |

The release from `develop` to `main` with the `sprint-4` tag (v1.1.0) and the Teams submission come after this retrospective.

## Sprint 4 in Numbers

* **7 of 7** user stories done (29 of 29 story points). US-06 and US-07 were built in this sprint and accepted by the Product Owner on the live system (#221).
* **36** pull requests merged into `develop` before this retrospective, each linked to an issue and approved by at least one teammate.
* **382** automated tests passing: 195 backend unit, 38 integration, 111 frontend unit and 38 end-to-end tests. Sprint 3 ended with 157.
* **94.69%** backend statement coverage and **92.15%** frontend line coverage. The frontend had no unit tests in Sprint 3.
* **58 of 58** test scenarios of US-01 to US-07 verified, covering all **44** status codes of `openapi.yaml` v0.4.0.
* **8** findings in the first full SonarQube Cloud analysis, all fixed in #182. Three more showed up later and were fixed in #214, so `develop` now has **0** open findings.
* **60–132 ms** median response time on the live system, except login (551 ms). The first request after an idle period took 14.8 s.

## What Went Well (Successes)
* **The scope was fixed early:** On the second day the Product Owner limited the new scope to two read-only lists and moved the lesson credit system to future work. The booking transaction of US-05 did not have to change.
* **Contract first worked again:** `openapi.yaml` v0.4.0 was merged before the backend, and the backend before the screens.
* **Reviews found real problems:** In #206 the student page showed the name of the previous instructor after a re-assignment. In #210 the test report still listed `npm audit` findings that were already fixed. Both were corrected before the merge.
* **Testing covers every layer now:** Unit, integration, end-to-end and live measurements exist, and the end-to-end tests run in CI on the same Docker Compose stack that is used in the demo.
* **Most of the Sprint 3 action items were completed,** including the frontend unit tests, the live measurements and the dependency update.

## Impediments

| Impediment | Effect | How it was resolved |
|---|---|---|
| Docker Hub rate limit (`429` / `401`) in GitHub Actions | The end-to-end and Docker checks failed before any test started, on several pull requests | Kağan moved the base images to AWS ECR Public (#199, #200). Furkan reviewed it the same day |
| US-06 and US-07 could not start without the new contract | Backend and frontend work had to wait | Eren's contract PR (#171) was reviewed and merged a few hours after the scope was signed off on December 12 |
| The US-06 and US-07 screens were not ready when the demo scenario was written | The demo had to show both stories with `curl` | Miraç delivered the screens on December 18 (#206) |

## Process Optimizations (Areas for Improvement)
* **The last feature arrived late:** The US-06 and US-07 screens were merged on December 18, our internal target date. The end-to-end tests, the final test report, the backlog and the demo scenario had to wait for them.
* **Not every check is required for a merge:** The end-to-end and Docker checks are not in the branch rules. #182 and #188 were merged while these checks were red because of Docker Hub. They passed when they were run again.
* **A green quality gate is not the same as zero findings:** The SonarQube Cloud gate looks at new code only, so three findings in older frontend files were found only on December 19.
* **Documents followed the code too slowly:** Several documents still referred to `openapi.yaml` v0.3.0 almost a week after v0.4.0 was merged. They were updated in the last days of the sprint (#212, #216, #222).
* **Integration tests run only locally:** No GitHub workflow runs `npm run test:integration` yet.

## Status of Sprint 3 Action Items
* **Frontend unit tests:** Done (#188, #206).
* **axe scan in every frontend pull request:** Not done. Accessibility was checked again with Lighthouse after the new screens were merged (score 100 on the Student and Instructor pages).
* **Increase the `openapi.yaml` version with every contract change:** Done for v0.4.0 (#171).
* **Measure response time on the deployed system:** Done, including the Render cold start (#194).
* **Update the dependencies reported by `npm audit` in `frontend/`:** Done (#166), 0 vulnerabilities.
* **Link every pull request to an issue, close issues after merge, delete merged branches:** Mostly done. Every pull request is linked to an issue, but some issues were closed and some branches deleted later than they should have been.

## Action Items if the Project Continues
* Make the end-to-end and Docker checks required in the branch rules.
* Run the integration tests and an axe scan in CI.
* Add end-to-end tests for the mobile layout.
* Split the large Student and Instructor pages into smaller components.
* Build the features left out of scope: lesson credits and appointment cancellation.
