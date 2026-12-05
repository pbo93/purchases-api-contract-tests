const { createLogger } = require('../utils/logger');

const log = createLogger('repository', 'user');

const users = new Map();
let seq = 0;

function create(user) {
  const saved = { id: ++seq, ...user };
  users.set(saved.id, saved);
  log.info('user saved', { id: saved.id });
  return saved;
}

function findById(id) {
  return users.get(id) || null;
}

// ponytail: linear scan, add an email index if user count grows.
function findByEmail(email) {
  for (const user of users.values()) {
    if (user.email === email) return user;
  }
  return null;
}

function count() {
  return users.size;
}

module.exports = { create, findById, findByEmail, count };
