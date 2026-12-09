// One place that decides WHICH environment the tests run against (see Test Plan 5.3).
try { process.loadEnvFile('.env'); } catch { /* no .env file: fine */ }

const envs = {
  local:   { baseURL: 'http://localhost:3000', testApi: true },
  ci:      { baseURL: 'http://localhost:3000', testApi: true },
  qa:      { baseURL: process.env.QA_URL, testApi: true },
  staging: { baseURL: process.env.STAGING_URL, testApi: false } // no reset or test endpoints here
};

const name = process.env.TEST_ENV || 'local';
if (!envs[name]) throw new Error(`Unknown TEST_ENV "${name}". Use one of: ${Object.keys(envs).join(', ')}`);
if (!envs[name].baseURL) throw new Error(`TEST_ENV=${name} needs ${name.toUpperCase()}_URL to be set`);

module.exports = { name, ...envs[name] };
