const { createLogger } = require('../utils/logger');

const log = createLogger('model', 'product');

// Money is stored as integer cents (never float).
function buildProduct({ name, description, priceCents, stock }) {
  log.debug('building product', { name });
  return { name, description, priceCents, stock };
}

module.exports = { buildProduct };
