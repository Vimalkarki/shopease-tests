const { test, expect } = require('../../fixtures');

test.describe('GET /api/products', () => {
  test('returns the seeded catalog with the expected fields @api', async ({ api }) => {
    const products = await api.productList();
    expect(products.length).toBeGreaterThanOrEqual(30);
    for (const p of products) {
      expect(p).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          name: expect.any(String),
          priceCents: expect.any(Number),
          stock: expect.any(Number),
          inStock: expect.any(Boolean)
        })
      );
      expect(p.priceCents, `${p.name} price`).toBeGreaterThan(0);
    }
  });

  test('inStock flag is consistent with stock count @api', async ({ api }) => {
    for (const p of await api.productList()) expect(p.inStock, p.name).toBe(p.stock > 0);
  });

  test('seed contains out-of-stock products for sold-out scenarios @api', async ({ api }) => {
    const soldOut = (await api.productList()).filter((p) => !p.inStock);
    expect(soldOut.map((p) => p.name)).toContain('Gaming Mouse');
  });
});
