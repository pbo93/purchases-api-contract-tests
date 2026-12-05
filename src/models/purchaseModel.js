const { createLogger } = require('../utils/logger');

const log = createLogger('model', 'purchase');

// items: [{ productId, name, quantity, unitPriceCents, subtotalCents }]
function buildPurchase({ userId, items, totalCents }) {
  log.debug('building purchase', { userId, itemCount: items.length });
  return { userId, items, totalCents, createdAt: new Date().toISOString() };
}

module.exports = { buildPurchase };
