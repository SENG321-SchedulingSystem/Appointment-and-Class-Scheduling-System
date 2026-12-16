// Response-time measurement of the LIVE system (Sprint 4, NFR-P1 on the deployed system).
//
// Read-only: it only sends GET requests and one login. It never creates, changes or deletes data.
//
//   PowerShell:
//     $env:LIVE_ADMIN_EMAIL="..."        # an existing admin of the live system
//     $env:LIVE_ADMIN_PASSWORD="..."
//     node live_measure.mjs
//
// The admin credentials are read from environment variables only. They are never written to a
// file, to the console or to the report. Needs Node 22 (built-in fetch). No npm packages.

import { writeFileSync } from 'node:fs';

const FRONTEND = (process.env.LIVE_FRONTEND_URL ?? 'https://seng321-scheduling.vercel.app').replace(/\/+$/, '');
const API = (process.env.LIVE_API_URL ?? 'https://appointment-and-class-scheduling-system.onrender.com').replace(/\/+$/, '');
const OUT = process.env.LIVE_OUT ?? 'live_results.md';
const SAMPLES = Number(process.env.LIVE_SAMPLES ?? 30);
const PAUSE_MS = 150; // polite pause between requests
const TIMEOUT_MS = 120_000; // a cold start of the free Render tier can take about a minute
const TARGET_MS = 200; // NFR-P1: 95% of API requests below 200 ms (defined for the local setup)

const adminEmail = process.env.LIVE_ADMIN_EMAIL;
const adminPassword = process.env.LIVE_ADMIN_PASSWORD;
const lines = [];

function log(text = '') {
  console.log(text);
  lines.push(text);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function call(method, url, { token, body } = {}) {
  const started = performance.now();
  try {
    const res = await fetch(url, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const text = await res.text(); // read the whole body, so the time includes the download
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    return { status: res.status, ms: performance.now() - started, json };
  } catch (err) {
    return { status: 0, ms: performance.now() - started, json: null, error: err.name };
  }
}

const percentile = (sorted, p) => sorted[Math.max(0, Math.ceil((p / 100) * sorted.length) - 1)];
const fmt = (ms) => ms.toFixed(0);

async function measure(name, expectedStatus, send) {
  const results = [];
  for (let i = 0; i < SAMPLES; i += 1) {
    results.push(await send());
    await sleep(PAUSE_MS);
  }
  const times = results.map((r) => r.ms).sort((a, b) => a - b);
  const ok = results.filter((r) => r.status === expectedStatus).length;
  return { name, expectedStatus, ok, n: results.length, times };
}

function row({ name, expectedStatus, ok, n, times }) {
  const p95 = percentile(times, 95);
  const median = percentile(times, 50);
  const mean = times.reduce((a, b) => a + b, 0) / times.length;
  return `| ${name} | ${expectedStatus} | ${ok}/${n} | ${fmt(times[0])} | ${fmt(median)} | ${fmt(mean)} | ${fmt(p95)} | ${fmt(times[times.length - 1])} |`;
}

async function main() {
  const startedAt = new Date();
  log('# Live system response times');
  log();
  log(`Measured at ${startedAt.toISOString()} with Node ${process.version}, from the tester's own computer and internet connection.`);
  log(`Frontend: ${FRONTEND}`);
  log(`Backend API: ${API}`);
  log(`Method: ${SAMPLES} sequential requests per endpoint with a ${PAUSE_MS} ms pause. Times are in milliseconds, from sending the request until the whole response body was read. Read-only: only GET requests and one login, no data was created or changed.`);
  log();

  // 1. The first request after a pause shows whether the free Render tier has to wake up.
  const first = await call('GET', `${API}/health`);
  log('## First request (possible cold start)');
  log();
  log(`\`GET ${new URL(API).host}/health\`: HTTP ${first.status || first.error}, ${fmt(first.ms)} ms. This is the first request of this run. If the backend was idle, this includes the start-up time of the free Render tier.`);
  log();
  if (first.status !== 200) {
    log('The backend did not answer with HTTP 200, so the measurement was stopped.');
    writeFileSync(OUT, `${lines.join('\n')}\n`);
    process.exitCode = 1;
    return;
  }

  // 2. Warm measurements.
  const table = [];
  table.push(await measure('Frontend `GET /` (Vercel, static page)', 200, () => call('GET', `${FRONTEND}/`)));
  table.push(await measure('Frontend `GET /login` (Vercel, SPA route)', 200, () => call('GET', `${FRONTEND}/login`)));
  table.push(await measure('API `GET /health`', 200, () => call('GET', `${API}/health`)));
  table.push(await measure('API `GET /health/ready` (includes a Firestore read)', 200, () => call('GET', `${API}/health/ready`)));

  let authNote = '';
  if (adminEmail && adminPassword) {
    table.push(
      await measure('API `POST /auth/login`', 200, () =>
        call('POST', `${API}/auth/login`, { body: { email: adminEmail, password: adminPassword } }),
      ),
    );
    const login = await call('POST', `${API}/auth/login`, { body: { email: adminEmail, password: adminPassword } });
    if (login.status === 200) {
      const token = login.json.token;
      table.push(await measure('API `GET /users` (admin)', 200, () => call('GET', `${API}/users`, { token })));
      table.push(await measure('API `GET /assignments` (admin)', 200, () => call('GET', `${API}/assignments`, { token })));
    } else {
      authNote = `Login failed (HTTP ${login.status}), so the authenticated endpoints were not measured.`;
    }
  } else {
    authNote = 'LIVE_ADMIN_EMAIL / LIVE_ADMIN_PASSWORD were not set, so the login and the authenticated endpoints were not measured.';
  }

  log('## Warm measurements');
  log();
  log('| Request | Expected status | Got expected status | Min | Median | Mean | p95 | Max |');
  log('| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: |');
  for (const entry of table) log(row(entry));
  log();
  if (authNote) {
    log(authNote);
    log();
  }

  const apiRows = table.filter((e) => e.name.startsWith('API'));
  const slow = apiRows.filter((e) => percentile(e.times, 95) >= TARGET_MS);
  log('## Reading the result');
  log();
  log(`NFR-P1 says that 95% of API requests answer in under ${TARGET_MS} ms. That target was defined and measured for the local Docker Compose setup (Sprint 3). On the live system the time also contains the internet path from this computer to the servers, so the numbers are not directly comparable. The API endpoints with a p95 of ${TARGET_MS} ms or more: ${slow.length ? slow.map((e) => e.name).join(', ') : 'none'}.`);

  writeFileSync(OUT, `${lines.join('\n')}\n`);
  console.log(`\nWritten to ${OUT}`);
}

main();
