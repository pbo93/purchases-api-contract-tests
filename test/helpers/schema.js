// Validates a response body against the response schema documented in the Swagger.
const fs = require('fs');
const path = require('path');
const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const { SWAGGER_PATH } = require('./env');

const swagger = JSON.parse(fs.readFileSync(path.resolve(SWAGGER_PATH), 'utf8'));
const ajv = new Ajv({ strict: false, allErrors: true });
addFormats(ajv);

// Returns { valid, errors[] } for operation (method + swagger path template) and status.
function validateResponse(body, method, pathTemplate, status) {
  let response = swagger.paths[pathTemplate][method.toLowerCase()].responses[String(status)];
  if (!response) return { valid: false, errors: [`status ${status} is not documented in the Swagger`] };
  if (response.$ref) response = swagger.components.responses[response.$ref.split('/').pop()];
  const schema = { ...response.content['application/json'].schema, components: swagger.components };
  const validate = ajv.compile(schema);
  const valid = validate(body);
  return { valid, errors: (validate.errors || []).map((e) => `${e.instancePath || '(root)'} ${e.message}`) };
}

module.exports = { validateResponse };
