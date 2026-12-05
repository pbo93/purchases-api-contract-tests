// Loads .env from the project root and fails fast if something is missing.
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

const REQUIRED = ['BASE_URL', 'SWAGGER_PATH', 'USER_EMAIL', 'USER_PASSWORD'];
const missing = REQUIRED.filter((k) => !process.env[k]);
if (missing.length) throw new Error(`Missing variables in .env: ${missing.join(', ')} (see .env.example)`);

module.exports = Object.fromEntries(REQUIRED.map((k) => [k, process.env[k]]));
