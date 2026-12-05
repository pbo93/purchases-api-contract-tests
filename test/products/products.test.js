const { request } = require('../helpers/http');
const { expectContract } = require('../helpers/assertions');
const data = require('../data/products.json');

describe('GET /products', () => {
  it('200 - product list', async () => {
    expectContract(await request('GET', '/products'), 'GET', '/products', 200);
  });
});

describe('GET /products/{id}', () => {
  it('200 - product found', async () => {
    expectContract(await request('GET', `/products/${data.existingId}`), 'GET', '/products/{id}', 200);
  });

  it('400 - invalid id', async () => {
    expectContract(await request('GET', `/products/${data.invalidId}`), 'GET', '/products/{id}', 400);
  });

  it('404 - product not found', async () => {
    expectContract(await request('GET', `/products/${data.nonexistentId}`), 'GET', '/products/{id}', 404);
  });
});
