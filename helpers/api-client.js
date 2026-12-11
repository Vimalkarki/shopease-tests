// Thin wrapper over Playwright's APIRequestContext. API for setup, UI for verification (Test Plan 4.6.3).
const { expect } = require('@playwright/test');

class ApiClient {
  constructor(request) {
    this.request = request;
  }

  version() {
    return this.request.get('/api/version');
  }
  products() {
    return this.request.get('/api/products');
  }
  reset() {
    return this.request.post('/api/test/reset');
  }
  rawCreateUser(data) {
    return this.request.post('/api/test/users', { data });
  }

  /** Setup helper: creates a user and fails the test immediately if that did not work. */
  async createUser(data) {
    const res = await this.rawCreateUser(data);
    expect(res.status(), `create user ${data.email}`).toBe(201);
    return { ...(await res.json()), password: data.password };
  }

  async productList() {
    const res = await this.products();
    expect(res.ok()).toBeTruthy();
    return (await res.json()).products;
  }
}
module.exports = { ApiClient };
