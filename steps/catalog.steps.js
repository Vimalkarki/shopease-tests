const { createBdd } = require('playwright-bdd');
const { test, expect } = require('../fixtures');
const messages = require('../data/messages');

const { Given, Then } = createBdd(test);

Given('I open the ShopEase home page', async ({ catalogPage }) => {
  await catalogPage.goto();
});

Then('I see the product list', async ({ catalogPage }) => {
  await expect(catalogPage.cards.first()).toBeVisible();
});

Then('the product {string} shows a {string} badge', async ({ catalogPage }, name, badge) => {
  expect(badge).toBe(messages.SOLD_OUT); // wording comes from data/messages.js, not from the feature file
  await expect(catalogPage.soldOutBadge(name)).toHaveText(badge);
});

Then('the product {string} cannot be added to the cart', async ({ catalogPage }, name) => {
  await expect(catalogPage.addToCart(name)).toBeDisabled();
});

Then('the product {string} can be added to the cart', async ({ catalogPage }, name) => {
  await expect(catalogPage.addToCart(name)).toBeEnabled();
});
