// Unique data per test so tests can run in parallel without colliding (Test Plan 5.5).
const crypto = require('node:crypto');
const unique = () => `${Date.now().toString(36)}${crypto.randomBytes(3).toString('hex')}`;

module.exports = {
  unique,
  uniqueEmail: (prefix = 'user') => `${prefix}.${unique()}@shopease.test`,
  validPassword: () => 'Passw0rdTest1' // 8-64 characters with a number (US-101 AC2)
};
