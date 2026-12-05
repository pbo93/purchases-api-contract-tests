const { createLogger } = require('../utils/logger');

const log = createLogger('repository', 'product');

const products = new Map();
let seq = 0;

function create(product) {
  const saved = { id: ++seq, ...product };
  products.set(saved.id, saved);
  log.info('product saved', { id: saved.id });
  return saved;
}

function findAll() {
  return [...products.values()];
}

function findById(id) {
  return products.get(id) || null;
}

function updateStock(id, stock) {
  const product = products.get(id);
  product.stock = stock;
  log.info('stock updated', { id, stock });
  return product;
}

function count() {
  return products.size;
}

module.exports = { create, findAll, findById, updateStock, count };
