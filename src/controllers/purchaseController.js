const { Router } = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const purchaseService = require('../services/purchaseService');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('controller', 'purchase');
const router = Router();

router.use('/purchases', authMiddleware);

router.post('/purchases', (req, res) => {
  log.debug('POST /purchases', { userId: req.user.id });
  const purchase = purchaseService.create(req.user.id, (req.body || {}).items);
  res.status(201).json(purchase);
});

router.get('/purchases', (req, res) => {
  log.debug('GET /purchases', { userId: req.user.id });
  res.json(purchaseService.listByUser(req.user.id));
});

router.get('/purchases/:id', (req, res) => {
  log.debug('GET /purchases/:id', { userId: req.user.id, id: req.params.id });
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid purchase ID.');
  }
  res.json(purchaseService.getById(req.user.id, id));
});

module.exports = router;
