// Manual check for issue #133 (Option B): GET /availability with an instructorId that
// does not exist must return 403 for students and for instructors.
// Runs against the LOCAL backend (default http://localhost:3000). Needs Node 22, no packages.
//   node check_nonexistent_instructor.mjs

const API = process.env.API_URL ?? 'http://localhost:3000';
const ACCOUNTS = {
  student: { email: 'student@example.com', password: 'Student123' },
  instructor: { email: 'instructor@example.com', password: 'Instructor123' },
};
const missingId = `does_not_exist_${Date.now().toString(36)}`;

async function login({ email, password }) {
  const res = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`Login failed for ${email}: HTTP ${res.status}`);
  return json.token;
}

async function check(role, expectedStatus, expectedCode) {
  const token = await login(ACCOUNTS[role]);
  const res = await fetch(`${API}/availability?instructorId=${missingId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await res.json().catch(() => ({}));
  const ok = res.status === expectedStatus && body.code === expectedCode;
  console.log(
    `${ok ? 'PASS' : 'FAIL'}  ${role.padEnd(10)} GET /availability?instructorId=${missingId}` +
      ` -> HTTP ${res.status}, code ${body.code ?? '(none)'} (expected ${expectedStatus} ${expectedCode})`,
  );
  return ok;
}

const results = [await check('student', 403, 'INSTRUCTOR_NOT_ASSIGNED'), await check('instructor', 403, 'FORBIDDEN')];
console.log(results.every(Boolean) ? 'All checks passed.' : 'At least one check failed.');
process.exit(results.every(Boolean) ? 0 : 1);
