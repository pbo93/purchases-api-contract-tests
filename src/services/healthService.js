const { createLogger } = require('../utils/logger');
const userRepository = require('../repositories/userRepository');
const productRepository = require('../repositories/productRepository');

const log = createLogger('service', 'health');

function check() {
  let database = 'ok';
  try {
    // Touch the in-memory stores to prove they are readable.
    userRepository.count();
    productRepository.count();
  } catch (err) {
    database = 'error';
    log.error('database check failed', { message: err.message });
  }

  return {
    status: database === 'ok' ? 'ok' : 'degraded',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    checks: { database },
  };
}

module.exports = { check };
