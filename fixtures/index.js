// Custom fixtures: every test and step gets what it needs by name (api, catalogPage, newUser).
const { test: base } = require('playwright-bdd');
const { expect } = require('@playwright/test');
const { ApiClient } = require('../helpers/api-client');
const { CatalogPage } = require('../pages/CatalogPage');
const { uniqueEmail, validPassword } = require('../helpers/data-factory');

const test = base.extend({
  api: async ({ playwright, baseURL }, use) => {
    const ctx = await playwright.request.newContext({ baseURL });
    await use(new ApiClient(ctx));
    await ctx.dispose();
  },
  catalogPage: async ({ page }, use) => {
    await use(new CatalogPage(page));
  },
  // A brand-new user created through the API, unique to this test.
  newUser: async ({ api }, use) => {
    await use(await api.createUser({ email: uniqueEmail(), password: validPassword() }));
  }
});

module.exports = { test, expect };
