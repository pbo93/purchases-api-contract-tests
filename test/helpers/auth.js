const { request } = require('./http');
const { USER_EMAIL, USER_PASSWORD } = require('./env');

// Logs in with the seed user from .env and returns the JWT.
async function login(email = USER_EMAIL, password = USER_PASSWORD) {
  const res = await request('POST', '/auth/login', { body: { email, password } });
  if (res.status !== 200) throw new Error(`Login failed (${res.status}): ${JSON.stringify(res.body)}`);
  return res.body.token;
}

module.exports = { login };
