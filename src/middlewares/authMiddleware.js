const jwt = require('jsonwebtoken');
const config = require('../config');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('middleware', 'auth');

// Validates "Authorization: Bearer <jwt>" and sets req.user = { id, email }.
function authMiddleware(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    log.warn('missing or malformed token', { path: req.originalUrl });
    throw new AppError(401, 'UNAUTHORIZED', 'Token missing or malformed.');
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    req.user = { id: payload.sub, email: payload.email };
    next();
  } catch (err) {
    log.warn('invalid token', { path: req.originalUrl, reason: err.message });
    throw new AppError(401, 'UNAUTHORIZED', 'Invalid or expired token.');
  }
}

module.exports = authMiddleware;
