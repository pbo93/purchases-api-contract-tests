const { Router } = require('express');
const productService = require('../services/productService');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('controller', 'product');
const router = Router();

router.get('/products', (req, res) => {
  log.debug('GET /products');
  res.json(productService.list());
});

router.get('/products/:id', (req, res) => {
  log.debug('GET /products/:id', { id: req.params.id });
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid product ID.');
  }
  res.json(productService.getById(id));
});

module.exports = router;
