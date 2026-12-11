// Page object for the home / catalog page. Locators live here, never in tests or steps.
class CatalogPage {
  constructor(page) {
    this.page = page;
    this.logo = page.getByTestId('logo');
    this.status = page.getByTestId('catalog-status');
    this.cards = page.getByTestId('product-card');
    this.buildVersion = page.getByTestId('build-version');
  }
  async goto() {
    await this.page.goto('/');
  }
  card(name) {
    return this.cards.filter({ has: this.page.getByTestId('product-name').filter({ hasText: name }) });
  }
  soldOutBadge(name) {
    return this.card(name).getByTestId('sold-out-badge');
  }
  addToCart(name) {
    return this.card(name).getByTestId('add-to-cart');
  }
}
module.exports = { CatalogPage };
