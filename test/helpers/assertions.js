// Shared Chai assertions: documented status, JSON content type and Swagger schema.
const { expect } = require('chai');
const { validateResponse } = require('./schema');

function expectContract(res, method, pathTemplate, status) {
  expect(res.status, `status (body: ${JSON.stringify(res.body)})`).to.equal(status);
  expect(res.contentType).to.include('application/json');
  const { valid, errors } = validateResponse(res.body, method, pathTemplate, status);
  expect(valid, `JSON Schema errors: ${errors.join('; ')}`).to.equal(true);
}

module.exports = { expectContract };
