const { test, expect } = require('../../fixtures');

test.describe('App health', () => {
  test('home page loads and lists products @smoke', async ({ page, catalogPage, api }) => {
    await catalogPage.goto();
    await expect(page).toHaveTitle(/ShopEase/);
    await expect(catalogPage.logo).toBeVisible();
    const expected = (await api.productList()).length;
    await expect(catalogPage.cards).toHaveCount(expected);
  });

  test('footer build version matches the API @smoke', async ({ catalogPage, api }) => {
    await catalogPage.goto();
    const { version } = await (await api.version()).json();
    await expect(catalogPage.buildVersion).toHaveText(`v${version}`);
  });
});
