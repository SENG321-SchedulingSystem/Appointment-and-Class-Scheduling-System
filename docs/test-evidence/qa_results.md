# QA measurement run mxb39i8l
API: http://localhost:3000 | Node v22.23.5 | 2026-12-06T00:13:57.528Z

## NFR-P1 / QM-01: response time (ms), limit p95 < 200 ms

| Endpoint | Requests | Expected status OK | p50 | p95 | max | p95 < 200 ms |
|:---|:---:|:---:|:---:|:---:|:---:|:---:|
| POST /auth/login | 50 | 50/50 | 63.3 | 72.0 | 72.3 | yes |
| GET /users | 50 | 50/50 | 15.9 | 18.4 | 19.0 | yes |
| POST /users | 50 | 50/50 | 53.1 | 55.8 | 61.3 | yes |
| POST /assignments | 50 | 50/50 | 7.3 | 19.3 | 30.4 | yes |
| POST /availability | 50 | 50/50 | 16.1 | 20.7 | 22.3 | yes |
| GET /availability | 50 | 50/50 | 17.5 | 35.4 | 36.4 | yes |
| POST /appointments (sequential) | 50 | 50/50 | 21.6 | 41.2 | 45.3 | yes |
| POST /appointments (10 parallel x5) | 50 | 50/50 | 20.3 | 31.3 | 33.4 | yes |
| DELETE /availability/{id} | 50 | 50/50 | 7.0 | 15.8 | 30.4 | yes |

All endpoints together: 450 requests, p95 = 63.9 ms, 100.0% of requests under 200 ms.

## NFR-C1 / QM-03: concurrent booking of the same slot

10 parallel POST /appointments on one slot, repeated 100 times.

- Rounds with exactly one 201 and 9 x 409 SLOT_UNAVAILABLE: **100/100**
- Double bookings (extra 201 responses): **0**

## NFR-C2: atomic booking (emulator data)

- Appointments in emulator: 250; availability slots: 250
- Appointments whose slot is not BOOKED: **0**
- BOOKED slots without an appointment: **0**
- Slots with more than one appointment: **0**
- QM-03 slots that are BOOKED with exactly one appointment: **100/100**
