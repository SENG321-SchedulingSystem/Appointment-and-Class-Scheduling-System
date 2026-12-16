'use strict';

// Runs once before the integration tests. It fails loudly (instead of skipping) when the
// Firestore Emulator is not available, so a green run always means "tested against the emulator".
// It also refuses to run against anything that is not a local demo project, so these tests
// can never write test users into a real Firestore database.

module.exports = async () => {
  const host = process.env.FIRESTORE_EMULATOR_HOST;
  const projectId = process.env.FIREBASE_PROJECT_ID || 'demo-scheduling';

  if (!host) {
    throw new Error(
      'FIRESTORE_EMULATOR_HOST is not set. Start the emulator (npm run emulator) and set ' +
        'FIRESTORE_EMULATOR_HOST=localhost:8080 before running npm run test:integration.',
    );
  }
  if (!/^(localhost|127\.0\.0\.1|\[::1\]):\d+$/.test(host)) {
    throw new Error(`FIRESTORE_EMULATOR_HOST must point to this machine (got "${host}").`);
  }
  if (!projectId.startsWith('demo-')) {
    throw new Error(`FIREBASE_PROJECT_ID must start with "demo-" (got "${projectId}").`);
  }

  try {
    await fetch(`http://${host}/`, { signal: AbortSignal.timeout(3000) });
  } catch {
    throw new Error(`Cannot reach the Firestore Emulator at ${host}. Is "npm run emulator" running?`);
  }
};
