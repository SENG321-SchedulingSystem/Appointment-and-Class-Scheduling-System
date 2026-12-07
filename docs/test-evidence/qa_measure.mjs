// QA measurement script for Sprint 3 (NFR-P1/QM-01, NFR-C1/QM-03, NFR-C2).
//
// Runs against a LOCAL backend that uses the Firestore emulator, never a live system.
//   1. Start the emulator, seed the demo users and start the backend (see docs/test-evidence/README.md).
//   2. Run:  node qa_measure.mjs
//
// Needs Node 22 (built-in fetch). No npm packages. Demo accounts are the public local
// accounts from README.md. Test users are created with unique e-mail addresses per run.

import { writeFileSync } from 'node:fs';

const API = process.env.API_URL ?? 'http://localhost:3000';
const EMU = process.env.FIRESTORE_EMULATOR_URL ?? 'http://localhost:8080';
const PROJECT = process.env.FIREBASE_PROJECT_ID ?? 'demo-scheduling';
const OUT = process.env.QA_OUT ?? 'qa_results.md';
const LATENCY_LIMIT_MS = 200;
const SAMPLES = 50;
const ROUNDS = 100;
const RACERS = 10;

const ACCOUNTS = {
  admin: { email: 'admin@example.com', password: 'Admin12345' },
  instructor: { email: 'instructor@example.com', password: 'Instructor123' },
  student: { email: 'student@example.com', password: 'Student123' },
};
const STUDENT_PASSWORD = 'Student123';
const runId = Date.now().toString(36);
const lines = [];

function log(text = '') {
  console.log(text);
  lines.push(text);
}

async function call(method, path, { token, body } = {}) {
  const started = performance.now();
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const ms = performance.now() - started;
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return { status: res.status, ms, json };
}

async function login(account) {
  const r = await call('POST', '/auth/login', { body: account });
  if (r.status !== 200) throw new Error(`Login failed for ${account.email} (HTTP ${r.status})`);
  return { token: r.json.token, userId: r.json.userId };
}

function percentile(sortedValues, p) {
  const rank = Math.ceil((p / 100) * sortedValues.length);
  return sortedValues[Math.max(0, rank - 1)];
}

const samplesByEndpoint = [];
function summarize(name, expectedStatus, results) {
  const times = results.map((r) => r.ms).sort((a, b) => a - b);
  const ok = results.filter((r) => r.status === expectedStatus).length;
  samplesByEndpoint.push({ name, expectedStatus, ok, n: results.length, times });
}

// Every section uses its own day offset (10, 20, 30, 40) so slots never overlap
// (the backend rejects overlapping slots with 400 SLOT_OVERLAP).
function slotTime(dayOffset, index) {
  const base = new Date();
  base.setUTCHours(0, 0, 0, 0);
  base.setUTCDate(base.getUTCDate() + dayOffset);
  const start = new Date(base.getTime() + index * 60 * 60 * 1000);
  const end = new Date(start.getTime() + 30 * 60 * 1000);
  return { startTime: start.toISOString(), endTime: end.toISOString() };
}

async function createSlot(instToken, dayOffset, index) {
  const r = await call('POST', '/availability', { token: instToken, body: slotTime(dayOffset, index) });
  if (r.status !== 201) throw new Error(`Could not create slot (HTTP ${r.status}): ${JSON.stringify(r.json)}`);
  return r.json.id;
}

async function listEmulator(collection) {
  const docs = [];
  let pageToken = '';
  do {
    const url = `${EMU}/v1/projects/${PROJECT}/databases/(default)/documents/${collection}?pageSize=300${
      pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''
    }`;
    const res = await fetch(url, { headers: { Authorization: 'Bearer owner' } });
    if (!res.ok) throw new Error(`Emulator REST returned HTTP ${res.status} for ${collection}`);
    const data = await res.json();
    docs.push(...(data.documents ?? []));
    pageToken = data.nextPageToken ?? '';
  } while (pageToken);
  return docs;
}

const field = (doc, name) => doc.fields?.[name]?.stringValue;
const docId = (doc) => doc.name.split('/').pop();

async function main() {
  log(`# QA measurement run ${runId}`);
  log(`API: ${API} | Node ${process.version} | ${new Date().toISOString()}`);
  log();

  const admin = await login(ACCOUNTS.admin);
  const instructor = await login(ACCOUNTS.instructor);
  const demoStudent = await login(ACCOUNTS.student);

  // Make sure the demo student is assigned to the demo instructor.
  await call('POST', '/assignments', {
    token: admin.token,
    body: { studentId: demoStudent.userId, instructorId: instructor.userId },
  });

  // ---------- NFR-P1 / QM-01: response time, 50 sequential requests per endpoint ----------
  const loginRuns = [];
  for (let i = 0; i < SAMPLES; i += 1) loginRuns.push(await call('POST', '/auth/login', { body: ACCOUNTS.student }));
  summarize('POST /auth/login', 200, loginRuns);

  const listUsersRuns = [];
  for (let i = 0; i < SAMPLES; i += 1) listUsersRuns.push(await call('GET', '/users', { token: admin.token }));
  summarize('GET /users', 200, listUsersRuns);

  const createUserRuns = [];
  const newUsers = [];
  for (let i = 0; i < SAMPLES; i += 1) {
    const email = `qa-${runId}-${i}@example.com`;
    createUserRuns.push(
      await call('POST', '/users', {
        token: admin.token,
        body: { name: `QA Student ${i}`, email, password: STUDENT_PASSWORD, role: 'STUDENT' },
      }),
    );
    newUsers.push(email);
  }
  summarize('POST /users', 201, createUserRuns);

  const students = [];
  for (const email of newUsers) students.push(await login({ email, password: STUDENT_PASSWORD }));

  const assignRuns = [];
  for (const s of students) {
    assignRuns.push(
      await call('POST', '/assignments', {
        token: admin.token,
        body: { studentId: s.userId, instructorId: instructor.userId },
      }),
    );
  }
  summarize('POST /assignments', 201, assignRuns);

  const slotRuns = [];
  const bookableSlots = [];
  for (let i = 0; i < SAMPLES; i += 1) {
    const r = await call('POST', '/availability', { token: instructor.token, body: slotTime(10, i) });
    slotRuns.push(r);
    if (r.status === 201) bookableSlots.push(r.json.id);
  }
  summarize('POST /availability', 201, slotRuns);

  const from = slotTime(10, 0).startTime;
  const to = slotTime(10, SAMPLES).endTime;
  const listSlotRuns = [];
  for (let i = 0; i < SAMPLES; i += 1) {
    listSlotRuns.push(await call('GET', `/availability?from=${from}&to=${to}`, { token: demoStudent.token }));
  }
  summarize('GET /availability', 200, listSlotRuns);

  const bookRuns = [];
  for (const id of bookableSlots) {
    bookRuns.push(await call('POST', '/appointments', { token: demoStudent.token, body: { availabilityId: id } }));
  }
  summarize('POST /appointments (sequential)', 201, bookRuns);

  const parallelRuns = [];
  for (let round = 0; round < 5; round += 1) {
    const ids = [];
    for (let k = 0; k < RACERS; k += 1) ids.push(await createSlot(instructor.token, 20, round * RACERS + k));
    const results = await Promise.all(
      ids.map((id, k) => call('POST', '/appointments', { token: students[k].token, body: { availabilityId: id } })),
    );
    parallelRuns.push(...results);
  }
  summarize('POST /appointments (10 parallel x5)', 201, parallelRuns);

  const deleteIds = [];
  for (let i = 0; i < SAMPLES; i += 1) deleteIds.push(await createSlot(instructor.token, 30, i));
  const deleteRuns = [];
  for (const id of deleteIds) deleteRuns.push(await call('DELETE', `/availability/${id}`, { token: instructor.token }));
  summarize('DELETE /availability/{id}', 204, deleteRuns);

  log('## NFR-P1 / QM-01: response time (ms), limit p95 < 200 ms');
  log();
  log('| Endpoint | Requests | Expected status OK | p50 | p95 | max | p95 < 200 ms |');
  log('|:---|:---:|:---:|:---:|:---:|:---:|:---:|');
  const allTimes = [];
  for (const s of samplesByEndpoint) {
    allTimes.push(...s.times);
    const p50 = percentile(s.times, 50);
    const p95 = percentile(s.times, 95);
    const max = s.times[s.times.length - 1];
    log(
      `| ${s.name} | ${s.n} | ${s.ok}/${s.n} | ${p50.toFixed(1)} | ${p95.toFixed(1)} | ${max.toFixed(1)} | ${
        p95 < LATENCY_LIMIT_MS ? 'yes' : 'NO'
      } |`,
    );
  }
  allTimes.sort((a, b) => a - b);
  const under = allTimes.filter((t) => t < LATENCY_LIMIT_MS).length;
  log();
  log(
    `All endpoints together: ${allTimes.length} requests, p95 = ${percentile(allTimes, 95).toFixed(1)} ms, ` +
      `${((under / allTimes.length) * 100).toFixed(1)}% of requests under ${LATENCY_LIMIT_MS} ms.`,
  );
  log();

  // ---------- NFR-C1 / QM-03: 10 parallel bookings on ONE slot, 100 rounds ----------
  const racers = students.slice(0, RACERS);
  const raceSlotIds = [];
  let roundsPassed = 0;
  let doubleBookings = 0;
  const failures = [];
  for (let round = 0; round < ROUNDS; round += 1) {
    const slotId = await createSlot(instructor.token, 40, round);
    raceSlotIds.push(slotId);
    const results = await Promise.all(
      racers.map((s) => call('POST', '/appointments', { token: s.token, body: { availabilityId: slotId } })),
    );
    const created = results.filter((r) => r.status === 201).length;
    const conflicts = results.filter((r) => r.status === 409 && r.json?.code === 'SLOT_UNAVAILABLE').length;
    const other = RACERS - created - conflicts;
    if (created > 1) doubleBookings += created - 1;
    if (created === 1 && conflicts === RACERS - 1 && other === 0) roundsPassed += 1;
    else failures.push(`round ${round + 1}: 201=${created}, 409=${conflicts}, other=${other}`);
  }
  log('## NFR-C1 / QM-03: concurrent booking of the same slot');
  log();
  log(`${RACERS} parallel POST /appointments on one slot, repeated ${ROUNDS} times.`);
  log();
  log(`- Rounds with exactly one 201 and ${RACERS - 1} x 409 SLOT_UNAVAILABLE: **${roundsPassed}/${ROUNDS}**`);
  log(`- Double bookings (extra 201 responses): **${doubleBookings}**`);
  if (failures.length) {
    log('- Failed rounds:');
    for (const f of failures.slice(0, 10)) log(`  - ${f}`);
  }
  log();

  // ---------- NFR-C2: atomicity, checked in the emulator data ----------
  log('## NFR-C2: atomic booking (emulator data)');
  log();
  try {
    const appointments = await listEmulator('appointments');
    const slots = await listEmulator('availabilities');
    const slotStatus = new Map(slots.map((d) => [docId(d), field(d, 'status')]));
    const perSlot = new Map();
    for (const a of appointments) {
      const key = field(a, 'availabilityId');
      perSlot.set(key, (perSlot.get(key) ?? 0) + 1);
    }
    const apptWithoutBookedSlot = appointments.filter((a) => slotStatus.get(field(a, 'availabilityId')) !== 'BOOKED');
    const bookedWithoutAppt = [...slotStatus].filter(([id, st]) => st === 'BOOKED' && !perSlot.has(id));
    const slotsWithManyAppts = [...perSlot].filter(([, n]) => n > 1);
    const raceBooked = raceSlotIds.filter((id) => slotStatus.get(id) === 'BOOKED' && perSlot.get(id) === 1).length;
    log(`- Appointments in emulator: ${appointments.length}; availability slots: ${slots.length}`);
    log(`- Appointments whose slot is not BOOKED: **${apptWithoutBookedSlot.length}**`);
    log(`- BOOKED slots without an appointment: **${bookedWithoutAppt.length}**`);
    log(`- Slots with more than one appointment: **${slotsWithManyAppts.length}**`);
    log(`- QM-03 slots that are BOOKED with exactly one appointment: **${raceBooked}/${ROUNDS}**`);
  } catch (err) {
    log(`- NOT CHECKED: ${err.message}. Check the Emulator UI manually (http://localhost:4000).`);
  }

  writeFileSync(OUT, `${lines.join('\n')}\n`);
  console.log(`\nResults written to ${OUT}`);
}

main().catch((err) => {
  console.error(`Measurement failed: ${err.message}`);
  process.exit(1);
});
