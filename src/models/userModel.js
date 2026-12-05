const { createLogger } = require('../utils/logger');

const log = createLogger('model', 'user');

function buildUser({ name, email, passwordHash }) {
  log.debug('building user', { email });
  return { name, email, passwordHash, createdAt: new Date().toISOString() };
}

// Never expose the password hash.
function toPublic({ passwordHash, ...user }) {
  return user;
}

module.exports = { buildUser, toPublic };
