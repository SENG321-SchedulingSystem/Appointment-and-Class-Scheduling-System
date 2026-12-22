# End-to-End Tests (Playwright)

Automated browser tests for the existing MVP of the Appointment and Class
Scheduling System. They drive the real frontend and the real backend and
check the main user flows from the outside.

## What is covered

| File | Flow |
| :--- | :--- |
| `tests/01-login.spec.js` | Login for admin, instructor and student; wrong password; empty fields; protected pages |
| `tests/02-admin-users-and-pairing.spec.js` | Admin creates users (including the duplicate-email 409); student without instructor; pairing a student with an instructor |
| `tests/03-slots-and-booking.spec.js` | Instructor adds slots (valid, past, wrong order, overlap); student books a slot; booking conflict (409) in the browser and in the API |
| `tests/04-appointments-and-students.spec.js` | US-06: "My Appointments" for the student, the booking student's name on the instructor's calendar, `GET /appointments` for each role. US-07: "My Students" for the instructor, `GET /assignments` for each role |

Each test creates its own users with unique e-mail addresses, so the suite can
be run again on the same database without cleaning it.

## Requirements

- Node.js 22 or newer
- The system must already be running: Firestore Emulator, backend (port 3000),
  frontend (port 5173) and the seeded admin account.

## Run locally

Start the system as described in the main README (emulator, `npm run seed`,
`npm start` in `backend/`, `npm run dev` in `frontend/`). Then, in this folder:

```bash
npm install
npx playwright install chromium
npm test
```

Other commands: `npm run test:headed` (watch the browser), `npm run test:ui`
(interactive mode), `npm run report` (open the HTML report of the last run).

## Settings

All values have local defaults and can be changed with environment variables.

| Variable | Default | Meaning |
| :--- | :--- | :--- |
| `E2E_BASE_URL` | `http://localhost:5173` | Address of the frontend |
| `E2E_API_URL` | `http://localhost:3000` | Address of the backend |
| `E2E_ADMIN_EMAIL` | `admin@example.com` | Existing admin account (seeded demo admin) |
| `E2E_ADMIN_PASSWORD` | `Admin12345` | Password of that admin account |

Never write real passwords into the repository; pass them as environment
variables (or CI secrets) when the tests run against a deployed system.

## Notes

- The tests use the desktop layout (1280 x 800 px).
- Booking, pairing and slot creation use the backend API for the set-up steps
  and the browser for the step under test.
- Both layouts of the Student and Instructor pages are in the page at the same
  time (one is hidden). The tests use role and label selectors, which only find
  the visible layout at 1280 px.
