// Test data helpers. Every run uses new, unique users, so the tests can be
// repeated on the same database without cleaning it first.

const RUN_ID = Date.now().toString(36);
let counter = 0;

function newUser(role, label = role.toLowerCase()) {
  counter += 1;
  const name = `E2E ${label} ${RUN_ID}-${counter}`;
  return {
    name,
    email: `e2e.${label}.${RUN_ID}.${counter}@example.com`,
    password: 'E2ePassw0rd!',
    role,
  };
}

const pad = (n) => String(n).padStart(2, '0');

// Local date as YYYY-MM-DD, some days from now (the browser uses the same clock).
function dateKey(daysAhead) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// ISO timestamp for a local date key and a time such as "10:00".
function isoAt(date, time) {
  return new Date(`${date}T${time}`).toISOString();
}

module.exports = { newUser, dateKey, isoAt };
