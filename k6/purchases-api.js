// Performance test for the main (2xx) flow of every API operation.
// Client requirements: 50 VUs, 5s ramp-up, p(95) < 200ms.
// Each operation runs in its own scenario, one after the other, so the p95
// of an operation is not polluted by the others.
//
// The API keeps data in memory and POST /purchases consumes stock: restart
// the API before each run (see README, "Performance tests").
import { sleep } from 'k6';
import * as api from './helpers/api.js';

const VUS = 50;
const RAMP_UP = '5s';
const HOLD = '10s';
const GRACEFUL_STOP = 2; // seconds
const SCENARIO_SECONDS = 5 + 10 + GRACEFUL_STOP;
const P95_LIMIT_MS = 200;
const THINK_TIME = Number(__ENV.THINK_TIME || 1); // seconds between iterations

// Order matters: it defines each scenario's startTime.
const OPERATIONS = [
  'GET /health',
  'POST /auth/register',
  'POST /auth/login',
  'GET /products',
  'GET /products/{id}',
  'POST /purchases',
  'GET /purchases',
  'GET /purchases/{id}',
];

const EXEC = {
  'GET /health': 'health',
  'POST /auth/register': 'register',
  'POST /auth/login': 'login',
  'GET /products': 'listProducts',
  'GET /products/{id}': 'getProduct',
  'POST /purchases': 'createPurchase',
  'GET /purchases': 'listPurchases',
  'GET /purchases/{id}': 'getPurchase',
};

function startTime(index) {
  return `${index * SCENARIO_SECONDS}s`;
}

function rampingScenario(operation, index) {
  return {
    executor: 'ramping-vus',
    exec: EXEC[operation],
    startTime: startTime(index),
    startVUs: 0,
    stages: [
      { duration: RAMP_UP, target: VUS },
      { duration: HOLD, target: VUS },
    ],
    gracefulRampDown: '0s',
    gracefulStop: `${GRACEFUL_STOP}s`,
  };
}

const scenarios = {};
const thresholds = { http_req_failed: ['rate<0.01'], checks: ['rate>0.99'] };
OPERATIONS.forEach((operation, i) => {
  scenarios[EXEC[operation]] = rampingScenario(operation, i);
  thresholds[`http_req_duration{operation:${operation}}`] = [`p(95)<${P95_LIMIT_MS}`];
});

// POST /purchases consumes stock (seed: 40-300 units), so it runs a fixed
// number of purchases (50 VUs x 6 = 300 units, spread over 5 products)
// instead of a time-based ramp. Random start offsets emulate the 5s ramp-up.
const purchaseIndex = OPERATIONS.indexOf('POST /purchases');
scenarios.createPurchase = {
  executor: 'per-vu-iterations',
  exec: 'createPurchase',
  startTime: startTime(purchaseIndex),
  vus: VUS,
  iterations: 6,
  maxDuration: `${SCENARIO_SECONDS * 2}s`,
};

export const options = { scenarios, thresholds };

export function setup() {
  const token = api.getToken();
  // One purchase so GET /purchases/{id} has a real id (consumes 1 rice).
  const purchaseId = api.createPurchase(token, [{ productId: 1, quantity: 1 }], 'setup purchase').json('id');
  return { token, purchaseId };
}

export function health() {
  api.health();
  sleep(THINK_TIME);
}

export function register() {
  // Unique email per VU/iteration/run.
  const email = `perf-${__VU}-${__ITER}-${Date.now()}@test.com`;
  api.register('Perf User', email, 'password123');
  sleep(THINK_TIME);
}

export function login() {
  api.login(api.USER_EMAIL, api.USER_PASSWORD);
  sleep(THINK_TIME);
}

export function listProducts() {
  api.listProducts();
  sleep(THINK_TIME);
}

export function getProduct() {
  api.getProduct(1 + (__ITER % 6)); // seed products 1..6
  sleep(THINK_TIME);
}

const PURCHASE_PRODUCTS = [1, 2, 3, 4, 6]; // skips olive oil (stock 40)

export function createPurchase(data) {
  if (__ITER === 0) sleep(Math.random() * 5); // emulated ramp-up
  const productId = PURCHASE_PRODUCTS[(__VU + __ITER) % PURCHASE_PRODUCTS.length];
  api.createPurchase(data.token, [{ productId, quantity: 1 }]);
  sleep(THINK_TIME);
}

export function listPurchases(data) {
  api.listPurchases(data.token);
  sleep(THINK_TIME);
}

export function getPurchase(data) {
  api.getPurchase(data.token, data.purchaseId);
  sleep(THINK_TIME);
}
