const { request } = require('../helpers/http');
const { expectContract } = require('../helpers/assertions');
const { USER_EMAIL, USER_PASSWORD } = require('../helpers/env');
const data = require('../data/auth.json');

describe('POST /auth/register', () => {
  it('201 - user created', async () => {
    const { emailPrefix, emailDomain, name, password } = data.register.valid;
    const email = `${emailPrefix}${Date.now()}@${emailDomain}`; // unique per run
    expectContract(await request('POST', '/auth/register', { body: { name, email, password } }), 'POST', '/auth/register', 201);
  });

  it('400 - invalid data', async () => {
    expectContract(await request('POST', '/auth/register', { body: data.register.invalid }), 'POST', '/auth/register', 400);
  });

  it('409 - email already registered', async () => {
    const body = { ...data.register.duplicate, email: USER_EMAIL };
    expectContract(await request('POST', '/auth/register', { body }), 'POST', '/auth/register', 409);
  });
});

describe('POST /auth/login', () => {
  it('200 - login successful', async () => {
    const body = { email: USER_EMAIL, password: USER_PASSWORD };
    expectContract(await request('POST', '/auth/login', { body }), 'POST', '/auth/login', 200);
  });

  it('400 - missing password', async () => {
    const body = { email: USER_EMAIL, ...data.login.missingPassword };
    expectContract(await request('POST', '/auth/login', { body }), 'POST', '/auth/login', 400);
  });

  it('401 - invalid credentials', async () => {
    const body = { email: USER_EMAIL, ...data.login.wrongPassword };
    expectContract(await request('POST', '/auth/login', { body }), 'POST', '/auth/login', 401);
  });
});
