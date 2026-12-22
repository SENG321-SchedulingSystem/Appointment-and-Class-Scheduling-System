# UI/UX Specification

**Project:** Appointment and Class Scheduling System
**Owner:** Ayşe Nida Yalçınkaya (Scrum Master & Agile Process Coach), Responsible/Accountable for UI/UX, see [RACI Matrix](RACI_Matrix.md)
**Consulted:** Miraç Burak Esentürk (Product Owner), Eren Okat (Lead Software Architect), Furkan Çelebi (Implementation & Integration Engineer)
**API Contract Reference:** `openapi.yaml` (v0.4.0)
**Version:** Written in Sprint 2, updated in Sprint 4 with the US-06 and US-07 screens
**Related Documents:** [`Architecture.md`](Architecture.md), [`system-boundary.md`](system-boundary.md), [`RACI_Matrix.md`](RACI_Matrix.md), [`openapi.yaml`](../openapi.yaml)
**Figma File (view only):** https://www.figma.com/design/M6LAc9CPvoRaUDgIyz8zIP/

---

## 1. Purpose

This document describes the screens, user flows and visual rules of the application and connects every screen to the API endpoint it uses. It was written in Sprint 2, before the frontend was built, and updated in Sprint 4 to match the delivered screens.

---

## 2. Scope

In scope since the MVP:

- Login for all three roles (ADMIN, INSTRUCTOR, STUDENT)
- Admin: create users, assign a student to an instructor
- Instructor: add availability slots, delete unbooked slots
- Student: view available slots of the assigned instructor, book one
- Mobile layouts for the student and instructor screens

Added in Sprint 4 (read-only lists):

- Student: "My Appointments" list and own bookings on the calendar (US-06)
- Instructor: name of the student on booked slots (US-06)
- Instructor: "My Students" list (US-07)

Not in scope (agreed with the Product Owner):

- Appointment cancellation and lesson credits
- Profile editing
- Payments, notifications, video meetings (see `docs/system-boundary.md`)

Scope rules that affect the UI:

- A student sees the AVAILABLE slots of the assigned instructor and their own bookings. Slots booked by other students are not shown.
- An instructor can delete only slots that are not booked. On mobile, booked slots have no Delete button. On desktop the icon is greyed out, and using it shows an error message.
- "My Appointments" and "My Students" are read-only.
- Each student has exactly one instructor. Only the admin can change the pairing.

---

## 3. Visual Style

### 3.1 Colors

| Role | Hex | Used for |
|---|---|---|
| Primary (deep navy) | `#0F2A4A` | Buttons, login side panel, selected day, role badges, available slots on the weekly calendar |
| Primary dark | `#0B1F38` | Headings and emphasized text |
| Primary light | `#EDF1F7` | Selected menu item, light backgrounds |
| Primary border | `#DCE4EF` | Card and input borders |
| Muted navy | `#8FA3BF` | Secondary icons, illustration |
| Soft navy | `#C9D4E3` | Dividers, disabled states |
| Success | `#047857` | Own bookings, success messages, "Available" label on the instructor mobile list |
| Error | `#B91C1C` | Error text |
| Delete | `#DC2626` | Delete button on mobile |
| Error background | `#FEF2F2` | Error message box |
| Error border | `#FCA5A5` | Error message box border |

Green and red are used only for meaning (green: own booking, success or available; red: error or delete), never for decoration.

### 3.2 Components

- **Buttons:** primary buttons use the deep navy fill with white text. Destructive actions (Delete) use red.
- **Inputs:** label above the field, error text below the field in red.
- **Slots on the weekly calendar (desktop):** AVAILABLE slots are deep navy with white text. On the instructor calendar, BOOKED slots are light grey and their delete icon is greyed out.
- **Slots on mobile:** white cards with the time range. The instructor sees the status as text ("Available" in green, "Booked" in grey) and a Delete button on available slots. The student sees only available slots, each with a Book button.
- **Own bookings (student calendar):** light green with the text "Booked" and a check mark. They cannot be selected.
- **List cards ("My Appointments", "My Students"):** white card with a title, a count badge and one row per item. An empty list shows a short text instead.
- **Messages:** errors appear inline next to the related field or at the top of the form, never as pop-up alerts.

---

## 4. Screen Inventory

| ID | Screen | Role | API | Description |
|---|---|---|---|---|
| 1a | Login | All | `POST /auth/login` | Email and password form |
| 1b | Login validation error | All | – | Empty field message ("Email is required") |
| 1c | Login failed | All | `POST /auth/login` → 401 | "Invalid email or password" |
| 2a | Admin – Create user | ADMIN | `POST /users` | Name, email, password, role |
| 2b | Admin – Assign student | ADMIN | `GET /users?role=`, `POST /assignments` | Pick a student and an instructor, save pairing |
| 2c | Admin – Create user error | ADMIN | `POST /users` → 400 / 409 | Form errors, email already in use |
| 3a | Instructor – Availability | INSTRUCTOR | `GET /availability`, `POST /availability`, `DELETE /availability/{id}`, `GET /appointments`, `GET /assignments` | Weekly calendar, add and delete slots, student name on booked slots, "My Students" card |
| 3b | Instructor – Availability errors | INSTRUCTOR | `POST /availability` → 400 | Past date, end time before start time |
| 3m | Instructor – Mobile | INSTRUCTOR | Same as 3a | Month calendar, slot list, Add slot, Delete on available slots, student name and email on booked slots, "My Students" card |
| 4a | Student – Book appointment | STUDENT | `GET /availability`, `GET /appointments` | Available slots of the assigned instructor, own bookings, confirmation card, "My Appointments" card |
| 4b | Student – Booking success | STUDENT | `POST /appointments` → 201 | Confirmation of the booked slot |
| 4c | Student – Slot taken | STUDENT | `POST /appointments` → 409 | Slot was booked by someone else, calendar refreshed |
| 4m | Student – Mobile | STUDENT | Same as 4a | Month calendar (days with own bookings have a green ring), slot list with Book buttons, "My Appointments" card |

The two cards added in Sprint 4 show:

| Card | Screen | Content | Empty list |
|---|---|---|---|
| My Appointments | 4a, 4m | Date and time, instructor name, status, ordered by start time. Updated right after a booking | "You have no booked appointments yet." |
| My Students | 3a, 3m | Name and email of every assigned student | "No students assigned yet." |

The instructor name under "Your assigned instructor" is taken from the student's own appointments. It is shown only when one of them belongs to the instructor of the current slots. On the desktop calendar a long student name is shortened; the tooltip shows the full name and email.

After login the app routes the user by the `role` field in the login response (`token`, `userId`, `name`, `role`).

---

## 5. User Flows

### 5.1 Login and student booking

```mermaid
flowchart TD
  A([Start]) --> B["1a Login<br/>Email + password"]
  B -->|Empty field| C["1b Validation error<br/>Email is required"]
  C --> B
  B -->|POST /auth/login| D{Response}
  D -->|401| E["1c Login failed<br/>Invalid email or password"]
  E --> B
  D -->|200 role = ADMIN| AD["2a Admin panel"]
  D -->|200 role = INSTRUCTOR| IN["3a Availability"]
  D -->|200 role = STUDENT| F["4a Book appointment<br/>GET /availability<br/>GET /appointments"]
  F --> G["Select an available slot<br/>Confirmation card"]
  G -->|POST /appointments| H{Response}
  H -->|201| I["4b Booking success<br/>My Appointments updated"]
  H -->|409 SLOT_UNAVAILABLE| J["4c Slot taken<br/>Calendar refreshed"]
  J --> G
  I -->|Logout| B
```

### 5.2 Admin

```mermaid
flowchart TD
  A["1a Login"] -->|200 role = ADMIN| B["2a Create user<br/>Name, email, password, role"]
  B -->|Empty or invalid field| C["2c Form error<br/>400 validation"]
  C --> B
  B -->|POST /users| D{Response}
  D -->|201| E["User created<br/>Success message"]
  D -->|409 EMAIL_ALREADY_EXISTS| F["2c Email already in use"]
  F --> B
  E -->|Pairings tab| G["2b Assign student<br/>GET /users?role=STUDENT<br/>GET /users?role=INSTRUCTOR"]
  G -->|POST /assignments| H{Response}
  H -->|201| I["Pairing saved"]
  H -->|404| J["User not found<br/>List refreshed"]
  J --> G
  I --> G
  G -->|Users tab| B
  G -->|Logout| A
```

### 5.3 Instructor

```mermaid
flowchart TD
  A["1a Login"] -->|200 role = INSTRUCTOR| B["3a Availability<br/>GET /availability<br/>GET /appointments<br/>GET /assignments"]
  B -->|Add slot<br/>POST /availability| C{Response}
  C -->|201| D["New slot shown<br/>status AVAILABLE"]
  D --> B
  C -->|400 past date or end before start| E["3b Availability errors"]
  E --> B
  B -->|Delete an available slot<br/>DELETE /availability/id| F{Response}
  F -->|204| G["Slot removed"]
  G --> B
  F -->|409 SLOT_ALREADY_BOOKED| H["Booked slot cannot be deleted"]
  H --> B
  B -->|Logout| A
```

Mobile screens 4m (student) and 3m (instructor) follow the same flows. The weekly grid is replaced by a month calendar and a slot list.

---

## 6. Error Handling in the UI

The API returns errors in RFC 7807 format with a `code` field. The UI maps them as follows:

| Code / status | Screen | Message shown |
|---|---|---|
| 400 validation | 1b, 2c, 3b | Field-level message under the input |
| 401 | 1c | "Invalid email or password" |
| 401 on other pages | any | Session expired, redirect to 1a |
| 403 FORBIDDEN | any | "You don't have permission for this action" |
| 403 INSTRUCTOR_NOT_ASSIGNED | 4a | "You have not been assigned to an instructor yet. Please contact the administrator." |
| 404 SLOT_NOT_FOUND | 4a, 3a | Slot no longer exists, list refreshed |
| 409 EMAIL_ALREADY_EXISTS | 2c | "This email is already in use" |
| 409 SLOT_UNAVAILABLE | 4c | "This slot has just been taken by another student. The calendar has been refreshed." |
| 409 SLOT_ALREADY_BOOKED | 3a | "This slot has already been booked and cannot be deleted" |
| `GET /appointments` fails | 4a | "Could not load your appointments, please refresh the page" inside the card |
| `GET /assignments` fails | 3a | "Could not load assigned students, please refresh the page" inside the card |

An error in one card does not block the rest of the page. If the appointments of an instructor cannot be loaded, the slots still show "Booked", without the student name.

---

## 7. Prototype

The Figma file has three clickable flows:

| Flow | Start frame | Path |
|---|---|---|
| Student booking flow | 1a | Sign in → 4a → Book appointment → 4b → Logout → 1a |
| Admin flow | 2a | Pairings → 2b → Users → 2a |
| Instructor flow | 3a | Availability screen |

To open: Figma file → Present (▶) → choose the flow from the list on the left.

---

## 8. Responsive Behavior

- **Desktop (≥ 1024 px):** left sidebar navigation, weekly calendar grid.
- **Mobile (< 768 px):** sidebar is hidden, month calendar on top, slot list for the selected day below it, then the "My Appointments" or "My Students" card.
- Touch targets on mobile are at least 44 px high.
- Only web browsers are targeted (no native app), as stated in `docs/system-boundary.md`.

---

## 9. Accessibility

- Text and button colors on white meet WCAG AA contrast (deep navy `#0F2A4A` on white).
- Status is never shown by color alone: every slot also has a text label (Available / Booked).
- Every input has a visible label, not only a placeholder.
- Error messages are placed next to the field they belong to.

---

## 10. Screenshots

### 10.1 Figma Designs

Exported from Figma into `docs/ui/`. The Figma file shows the MVP design and does not contain the Sprint 4 cards.

| Screen | File |
|---|---|
| 1a Login | ![1a Login](ui/1a-login.png) |
| 1b Login validation error | ![1b Login validation error](ui/1b-login-validation-error.png) |
| 1c Login failed | ![1c Login failed](ui/1c-login-failed.png) |
| 2a Create user | ![2a Create user](ui/2a-admin-create-user.png) |
| 2b Assign student | ![2b Assign student](ui/2b-assign-student.png) |
| 2c Create user error | ![2c Create user error](ui/2c-create-user-error.png) |
| 3a Availability | ![3a Availability](ui/3a-instructor-availability.png) |
| 3b Availability errors | ![3b Availability errors](ui/3b-availability-errors.png) |
| 3m Instructor mobile | ![3m Instructor mobile](ui/3m-instructor-mobile.png) |
| 4a Book appointment | ![4a Book appointment](ui/4a-book-appointment.png) |
| 4b Booking success | ![4b Booking success](ui/4b-booking-success.png) |
| 4c Slot taken | ![4c Slot taken](ui/4c-slot-taken.png) |
| 4m Student mobile | ![4m Student mobile](ui/4m-student-mobile.png) |

### 10.2 Sprint 4 Screens

Screenshots of the running application with demo data, taken locally at 1440 px.

| Screen | File |
|---|---|
| 3a with student names and My Students | ![3a with student names and My Students](ui/3a-my-students.png) |
| 4a with own bookings and My Appointments | ![4a with own bookings and My Appointments](ui/4a-my-appointments.png) |
