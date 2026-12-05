// Central config. Secrets come from env only.
const DEFAULT_DEV_SECRET = 'dev-only-secret-change-me';

module.exports = {
  port: Number(process.env.PORT) || 3000,
  jwtSecret: process.env.JWT_SECRET || DEFAULT_DEV_SECRET,
  usingDefaultSecret: !process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
};
