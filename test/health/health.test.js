const { request } = require('../helpers/http');
const { expectContract } = require('../helpers/assertions');

describe('GET /health', () => {
  it('200 - response matches the Health schema', async () => {
    expectContract(await request('GET', '/health'), 'GET', '/health', 200);
  });

  // Needs the database to fail; cannot be triggered through a request.
  it.skip('503 - response matches the Health schema (not executable via request)');
});
