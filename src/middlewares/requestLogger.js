const { createLogger } = require('../utils/logger');

const log = createLogger('middleware', 'request');

// One log line per finished request. Bodies and headers are never logged (passwords, tokens).
function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    log.info('request', {
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs: Math.round(durationMs),
    });
  });
  next();
}

module.exports = requestLogger;
