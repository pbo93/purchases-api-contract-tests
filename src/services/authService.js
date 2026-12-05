const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');
const userRepository = require('../repositories/userRepository');
const { buildUser, toPublic } = require('../models/userModel');

const log = createLogger('service', 'auth');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const candidate = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(candidate, Buffer.from(hash, 'hex'));
}

function register({ name, email, password }) {
  if (typeof name !== 'string' || !name.trim()) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Name is required.');
  }
  if (typeof email !== 'string' || !EMAIL_RE.test(email)) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid email.');
  }
  if (typeof password !== 'string' || password.length < 6) {
    throw new AppError(400, 'VALIDATION_ERROR', 'Password must be at least 6 characters.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (userRepository.findByEmail(normalizedEmail)) {
    log.warn('register rejected: email already in use', { email: normalizedEmail });
    throw new AppError(409, 'EMAIL_IN_USE', 'Email already registered.');
  }

  const user = userRepository.create(
    buildUser({ name: name.trim(), email: normalizedEmail, passwordHash: hashPassword(password) })
  );
  log.info('user registered', { id: user.id });
  return toPublic(user);
}

function login({ email, password }) {
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new AppError(400, 'VALIDATION_ERROR', 'Email and password are required.');
  }

  const user = userRepository.findByEmail(email.trim().toLowerCase());
  // Same message for unknown email and wrong password: do not reveal which one failed.
  if (!user || !verifyPassword(password, user.passwordHash)) {
    log.warn('login failed', { email: email.trim().toLowerCase() });
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Invalid credentials.');
  }

  const token = jwt.sign({ sub: user.id, email: user.email }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
  log.info('login ok', { id: user.id });
  return { token, user: toPublic(user) };
}

module.exports = { register, login };
