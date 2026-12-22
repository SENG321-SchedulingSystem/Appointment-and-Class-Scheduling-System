// Small helpers that talk to the backend directly. The tests use them to
// prepare data quickly (users, pairings, slots) so that each UI test can
// concentrate on the one flow it checks.

const API_URL = (process.env.E2E_API_URL || 'http://localhost:3000').replace(/\/+$/, '');

// Admin account that exists in the database. Local default = the seeded demo admin.
const ADMIN = {
  email: process.env.E2E_ADMIN_EMAIL || 'admin@example.com',
  password: process.env.E2E_ADMIN_PASSWORD || 'Admin12345',
};

async function parse(res) {
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

async function login(request, email, password) {
  const res = await request.post(`${API_URL}/auth/login`, { data: { email, password } });
  if (!res.ok()) throw new Error(`Login failed for ${email}: HTTP ${res.status()}`);
  return parse(res); // { token, userId, name, role }
}

function authHeaders(token) {
  return { Authorization: `Bearer ${token}` };
}

async function adminToken(request) {
  return (await login(request, ADMIN.email, ADMIN.password)).token;
}

async function createUser(request, token, user) {
  const res = await request.post(`${API_URL}/users`, { data: user, headers: authHeaders(token) });
  if (res.status() !== 201) throw new Error(`Create user failed: HTTP ${res.status()}`);
  return parse(res); // { id, name, email, role }
}

async function assignStudent(request, token, studentId, instructorId) {
  const res = await request.post(`${API_URL}/assignments`, {
    data: { studentId, instructorId },
    headers: authHeaders(token),
  });
  if (res.status() !== 201) throw new Error(`Assign failed: HTTP ${res.status()}`);
}

async function addSlot(request, token, startTime, endTime) {
  const res = await request.post(`${API_URL}/availability`, {
    data: { startTime, endTime },
    headers: authHeaders(token),
  });
  if (res.status() !== 201) throw new Error(`Add slot failed: HTTP ${res.status()}`);
  return parse(res);
}

// Returns the raw response so tests can check status codes (for example 409).
function bookSlot(request, token, availabilityId) {
  return request.post(`${API_URL}/appointments`, {
    data: { availabilityId },
    headers: authHeaders(token),
  });
}

function listSlots(request, token) {
  return request.get(`${API_URL}/availability`, { headers: authHeaders(token) });
}

// US-06. Pass no token to check the 401 answer. Returns the raw response.
function listAppointments(request, token, query = '') {
  return request.get(`${API_URL}/appointments${query}`, {
    headers: token ? authHeaders(token) : {},
  });
}

// US-07. Pass no token to check the 401 answer. Returns the raw response.
function listAssignments(request, token) {
  return request.get(`${API_URL}/assignments`, { headers: token ? authHeaders(token) : {} });
}

module.exports = {
  API_URL,
  ADMIN,
  parse,
  login,
  adminToken,
  createUser,
  assignStudent,
  addSlot,
  bookSlot,
  listSlots,
  listAppointments,
  listAssignments,
};
