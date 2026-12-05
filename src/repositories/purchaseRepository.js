const { createLogger } = require('../utils/logger');

const log = createLogger('repository', 'purchase');

const purchases = new Map();
let seq = 0;

function create(purchase) {
  const saved = { id: ++seq, ...purchase };
  purchases.set(saved.id, saved);
  log.info('purchase saved', { id: saved.id, userId: saved.userId });
  return saved;
}

function findById(id) {
  return purchases.get(id) || null;
}

function findByUserId(userId) {
  return [...purchases.values()].filter((p) => p.userId === userId);
}

module.exports = { create, findById, findByUserId };
