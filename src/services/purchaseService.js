const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');
const productRepository = require('../repositories/productRepository');
const purchaseRepository = require('../repositories/purchaseRepository');
const { buildPurchase } = require('../models/purchaseModel');

const log = createLogger('service', 'purchase');

function create(userId, items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Provide at least one item in the purchase.');
  }

  // Merge repeated products so stock is checked against the total requested.
  const requested = new Map();
  for (const item of items) {
    const { productId, quantity } = item || {};
    if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1) {
      throw new AppError(
        400,
        'VALIDATION_ERROR',
        'Each item needs an integer productId and an integer quantity >= 1.'
      );
    }
    requested.set(productId, (requested.get(productId) || 0) + quantity);
  }

  // Validate everything first, then apply: no partial purchase on failure.
  const lines = [];
  for (const [productId, quantity] of requested) {
    const product = productRepository.findById(productId);
    if (!product) {
      log.warn('purchase rejected: product not found', { userId, productId });
      throw new AppError(404, 'PRODUCT_NOT_FOUND', `Product ${productId} not found.`);
    }
    if (product.stock < quantity) {
      log.warn('purchase rejected: insufficient stock', {
        userId,
        productId,
        requested: quantity,
        available: product.stock,
      });
      throw new AppError(
        409,
        'INSUFFICIENT_STOCK',
        `Insufficient stock for "${product.name}" (available: ${product.stock}).`
      );
    }
    lines.push({
      productId,
      name: product.name,
      quantity,
      unitPriceCents: product.priceCents,
      subtotalCents: product.priceCents * quantity,
      newStock: product.stock - quantity,
    });
  }

  // Synchronous from here to the end, so no other request can interleave.
  for (const line of lines) productRepository.updateStock(line.productId, line.newStock);

  const purchaseItems = lines.map(({ newStock, ...line }) => line);
  const totalCents = purchaseItems.reduce((sum, l) => sum + l.subtotalCents, 0);
  const purchase = purchaseRepository.create(
    buildPurchase({ userId, items: purchaseItems, totalCents })
  );
  log.info('purchase completed', { id: purchase.id, userId, totalCents });
  return purchase;
}

function listByUser(userId) {
  return purchaseRepository.findByUserId(userId);
}

function getById(userId, id) {
  const purchase = purchaseRepository.findById(id);
  // Another user's purchase is reported as not found to avoid leaking its existence.
  if (!purchase || purchase.userId !== userId) {
    log.warn('purchase not found', { userId, id });
    throw new AppError(404, 'PURCHASE_NOT_FOUND', 'Purchase not found.');
  }
  return purchase;
}

module.exports = { create, listByUser, getById };
