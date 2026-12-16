'use strict';

// Jest configuration for the Firestore Emulator integration tests.
//   npm run test:integration
// The default `npm test` (unit tests, in-memory repositories) ignores tests/integration/.

module.exports = {
  testEnvironment: 'node',
  rootDir: '.',
  testMatch: ['<rootDir>/tests/integration/**/*.int.test.js'],
  globalSetup: '<rootDir>/tests/integration/globalSetup.js',
  // One worker: all files share one emulator, and the booking race tests need a quiet database.
  maxWorkers: 1,
  testTimeout: 30000,
  collectCoverage: false,
  // Safety net: never let an open Firestore connection keep the process alive.
  forceExit: true,
};
