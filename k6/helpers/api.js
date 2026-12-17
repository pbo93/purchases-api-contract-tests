// Reusable API calls for the k6 scripts. Every call is tagged with `operation`
// so thresholds and reports can be split per endpoint, and it checks the
// expected 2xx status (main flow only).
import http from 'k6/http';
import { check } from 'k6';

export const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
// Seed user from src/database/seed.js (public test data, see README).
export const USER_EMAIL = __ENV.USER_EMAIL || 'ana@test.com';
export const USER_PASSWORD = __ENV.USER_PASSWORD || 'password123';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

function authHeaders(token) {
  return { headers: { ...JSON_HEADERS, Authorization: `Bearer ${token}` } };
}

function expectStatus(res, status, operation) {
  check(res, { [`${operation} is ${status}`]: (r) => r.status === status });
  return res;
}

export function health() {
  const operation = 'GET /health';
  return expectStatus(http.get(`${BASE_URL}/health`, { tags: { operation } }), 200, operation);
}

export function register(name, email, password) {
  const operation = 'POST /auth/register';
  const res = http.post(`${BASE_URL}/auth/register`, JSON.stringify({ name, email, password }), {
    headers: JSON_HEADERS,
    tags: { operation },
  });
  return expectStatus(res, 201, operation);
}

export function login(email, password, operation = 'POST /auth/login') {
  const res = http.post(`${BASE_URL}/auth/login`, JSON.stringify({ email, password }), {
    headers: JSON_HEADERS,
    tags: { operation },
  });
  return expectStatus(res, 200, operation);
}

// Login used in setup(): not part of any measured operation.
export function getToken() {
  return login(USER_EMAIL, USER_PASSWORD, 'setup login').json('token');
}

export function listProducts() {
  const operation = 'GET /products';
  return expectStatus(http.get(`${BASE_URL}/products`, { tags: { operation } }), 200, operation);
}

export function getProduct(id) {
  const operation = 'GET /products/{id}';
  // `name` groups every id under one URL label (avoids high-cardinality metrics).
  const res = http.get(`${BASE_URL}/products/${id}`, { tags: { operation, name: operation } });
  return expectStatus(res, 200, operation);
}

export function createPurchase(token, items, operation = 'POST /purchases') {
  const res = http.post(`${BASE_URL}/purchases`, JSON.stringify({ items }), {
    ...authHeaders(token),
    tags: { operation },
  });
  return expectStatus(res, 201, operation);
}

export function listPurchases(token) {
  const operation = 'GET /purchases';
  return expectStatus(
    http.get(`${BASE_URL}/purchases`, { ...authHeaders(token), tags: { operation } }),
    200,
    operation,
  );
}

export function getPurchase(token, id) {
  const operation = 'GET /purchases/{id}';
  const res = http.get(`${BASE_URL}/purchases/${id}`, {
    ...authHeaders(token),
    tags: { operation, name: operation },
  });
  return expectStatus(res, 200, operation);
}
