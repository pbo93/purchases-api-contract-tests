const { Router } = require('express');
const authService = require('../services/authService');
const { createLogger } = require('../utils/logger');

const log = createLogger('controller', 'auth');
const router = Router();

router.post('/auth/register', (req, res) => {
  log.debug('POST /auth/register');
  const user = authService.register(req.body || {});
  res.status(201).json(user);
});

router.post('/auth/login', (req, res) => {
  log.debug('POST /auth/login');
  res.json(authService.login(req.body || {}));
});

module.exports = router;
