const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('middleware', 'error');

function notFound(req, res, next) {
  next(new AppError(404, 'ROUTE_NOT_FOUND', `Route ${req.method} ${req.originalUrl} does not exist.`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: { code: err.code, message: err.message } });
  }

  if (err.type === 'entity.parse.failed') {
    log.warn('invalid JSON body', { path: req.originalUrl });
    return res
      .status(400)
      .json({ error: { code: 'INVALID_JSON', message: 'Request body is not valid JSON.' } });
  }

  // Unexpected error: full detail goes to the log, never to the client.
  log.error('unhandled error', {
    method: req.method,
    path: req.originalUrl,
    message: err.message,
    stack: err.stack,
  });
  res
    .status(500)
    .json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error.' } });
}

module.exports = { notFound, errorHandler };
