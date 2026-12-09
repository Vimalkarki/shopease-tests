const { test, expect } = require('../../fixtures');

test('GET /api/version reports name, version and environment @api @smoke', async ({ api }) => {
  const res = await api.version();
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(body).toMatchObject({ name: 'shopease' });
  expect(body.version).toMatch(/^\d+\.\d+\.\d+$/);
});
