const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');
const productRepository = require('../repositories/productRepository');

const log = createLogger('service', 'product');

function list() {
  const products = productRepository.findAll();
  log.debug('listing products', { count: products.length });
  return products;
}

function getById(id) {
  const product = productRepository.findById(id);
  if (!product) {
    log.warn('product not found', { id });
    throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found.');
  }
  return product;
}

module.exports = { list, getById };
