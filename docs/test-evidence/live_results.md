# Live system response times

Measured at 2026-12-16T17:52:13.494Z with Node v22.23.5, from the tester's own computer and internet connection.
Frontend: https://seng321-scheduling.vercel.app
Backend API: https://appointment-and-class-scheduling-system.onrender.com
Method: 30 sequential requests per endpoint with a 150 ms pause. Times are in milliseconds, from sending the request until the whole response body was read. Read-only: only GET requests and one login, no data was created or changed.

## First request (possible cold start)

`GET appointment-and-class-scheduling-system.onrender.com/health`: HTTP 200, 14828 ms. This is the first request of this run. If the backend was idle, this includes the start-up time of the free Render tier.

## Warm measurements

| Request | Expected status | Got expected status | Min | Median | Mean | p95 | Max |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| Frontend `GET /` (Vercel, static page) | 200 | 30/30 | 56 | 62 | 106 | 237 | 774 |
| Frontend `GET /login` (Vercel, SPA route) | 200 | 30/30 | 57 | 60 | 68 | 77 | 238 |
| API `GET /health` | 200 | 30/30 | 76 | 90 | 110 | 157 | 623 |
| API `GET /health/ready` (includes a Firestore read) | 200 | 30/30 | 88 | 105 | 119 | 212 | 274 |
| API `POST /auth/login` | 200 | 30/30 | 528 | 551 | 585 | 740 | 811 |
| API `GET /users` (admin) | 200 | 30/30 | 95 | 111 | 118 | 142 | 211 |
| API `GET /assignments` (admin) | 200 | 30/30 | 110 | 132 | 150 | 251 | 313 |

## Reading the result

NFR-P1 says that 95% of API requests answer in under 200 ms. That target was defined and measured for the local Docker Compose setup (Sprint 3). On the live system the time also contains the internet path from this computer to the servers, so the numbers are not directly comparable. The API endpoints with a p95 of 200 ms or more: API `GET /health/ready` (includes a Firestore read), API `POST /auth/login`, API `GET /assignments` (admin).
