const { test, expect } = require('../../fixtures');
const env = require('../../config/env');
const { uniqueEmail, validPassword } = require('../../helpers/data-factory');

test.describe('Test hooks (/api/test/*)', () => {
  test.describe('where enabled (local, ci, qa)', () => {
    test.skip(!env.testApi, 'test endpoints are disabled in this environment');

    test('creating a user trims and lowercases the email @api', async ({ api }) => {
      const email = uniqueEmail('Mixed.Case');
      const user = await api.createUser({ email: `  ${email.toUpperCase()}  `, password: validPassword() });
      expect(user.email).toBe(email.toLowerCase());
    });

    test('an email differing only by case is rejected as a duplicate @api', async ({ api }) => {
      const email = uniqueEmail('dup');
      await api.createUser({ email, password: validPassword() });
      const res = await api.rawCreateUser({ email: email.toUpperCase(), password: validPassword() });
      expect(res.status()).toBe(409);
    });

    test('missing fields return 400 @api', async ({ api }) => {
      const res = await api.rawCreateUser({ email: uniqueEmail() });
      expect(res.status()).toBe(400);
    });
  });

  test('test endpoints are NOT reachable where they must be disabled @api @security', async ({ api }) => {
    test.skip(env.testApi, 'only meaningful in staging / production');
    expect((await api.reset()).status()).toBe(404);
    expect((await api.rawCreateUser({ email: uniqueEmail(), password: validPassword() })).status()).toBe(404);
  });
});
