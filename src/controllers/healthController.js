const { Router } = require('express');
const healthService = require('../services/healthService');

const router = Router();

router.get('/health', (req, res) => {
  const result = healthService.check();
  res.status(result.status === 'ok' ? 200 : 503).json(result);
});

module.exports = router;
