const { request } = require('../helpers/http');
const { login } = require('../helpers/auth');
const { expectContract } = require('../helpers/assertions');
const data = require('../data/purchases.json');

describe('Purchases', () => {
  let token;
  before(async () => { token = await login(); });

  describe('POST /purchases', () => {
    it('201 - purchase placed', async () => {
      expectContract(await request('POST', '/purchases', { token, body: data.valid }), 'POST', '/purchases', 201);
    });

    it('400 - empty items', async () => {
      expectContract(await request('POST', '/purchases', { token, body: data.emptyItems }), 'POST', '/purchases', 400);
    });

    it('401 - no token', async () => {
      expectContract(await request('POST', '/purchases', { body: data.valid }), 'POST', '/purchases', 401);
    });

    it('404 - product not found', async () => {
      expectContract(await request('POST', '/purchases', { token, body: data.nonexistentProduct }), 'POST', '/purchases', 404);
    });

    it('409 - insufficient stock', async () => {
      expectContract(await request('POST', '/purchases', { token, body: data.insufficientStock }), 'POST', '/purchases', 409);
    });
  });

  describe('GET /purchases', () => {
    it('200 - purchase list', async () => {
      expectContract(await request('GET', '/purchases', { token }), 'GET', '/purchases', 200);
    });

    it('401 - no token', async () => {
      expectContract(await request('GET', '/purchases'), 'GET', '/purchases', 401);
    });
  });

  describe('GET /purchases/{id}', () => {
    it('200 - purchase found', async () => {
      expectContract(await request('GET', `/purchases/${data.seedPurchaseId}`, { token }), 'GET', '/purchases/{id}', 200);
    });

    it('400 - invalid id', async () => {
      expectContract(await request('GET', `/purchases/${data.invalidId}`, { token }), 'GET', '/purchases/{id}', 400);
    });

    it('401 - no token', async () => {
      expectContract(await request('GET', `/purchases/${data.seedPurchaseId}`), 'GET', '/purchases/{id}', 401);
    });

    it('404 - purchase not found', async () => {
      expectContract(await request('GET', `/purchases/${data.nonexistentId}`, { token }), 'GET', '/purchases/{id}', 404);
    });
  });
});
