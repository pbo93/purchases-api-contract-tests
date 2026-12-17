# Purchases API

REST API in JavaScript (Express) for managing purchases: users register, log in, browse products and place purchases by sending a list of products with quantities. JWT authentication and an in-memory database (nothing to install).

## Description

- **Authentication:** JWT (Bearer). Passwords stored hashed (scrypt, built into Node).
- **Database:** in memory. Test data is recreated every time the API starts and is lost when it stops.
- **Money:** always integer cents. `3290` = $32.90.
- **Purchase:** validates all items and stock before committing. If one item fails, nothing is purchased. Repeated items are summed.

### Layers

```
src/
  server.js          Server: builds Express, registers controllers and middlewares
  controllers/       Routes and verbs (registered directly here)
  middlewares/       JWT auth, request logging, error handling
  services/          Business rules and validation
  models/            Entity shapes
  repositories/      Data access (in-memory database)
  database/seed.js   Test data
  docs/swagger.json  OpenAPI documentation
  utils/             Logger and AppError
```

## Installation

Requires Node.js 18 or higher.

```bash
npm install
npm start
```

Development mode (restarts on save): `npm run dev`.

Environment variables (all optional):

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | API port |
| `JWT_SECRET` | development secret (the API warns in the log) | Token signing. **Set it for any real use.** |
| `JWT_EXPIRES_IN` | `1h` | Token lifetime |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn` or `error` |

## Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/health` | no | API is up and healthy |
| POST | `/auth/register` | no | Register a user (`name`, `email`, `password` with 6+ characters) |
| POST | `/auth/login` | no | Log in, returns `token` |
| GET | `/products` | no | List products |
| GET | `/products/:id` | no | Get a product |
| POST | `/purchases` | yes | Place a purchase: `{ "items": [{ "productId": 1, "quantity": 2 }] }` |
| GET | `/purchases` | yes | Logged-in user's purchases |
| GET | `/purchases/:id` | yes | One of the logged-in user's purchases |

Authenticated routes require the header `Authorization: Bearer <token>`.

Errors use the format `{ "error": { "code": "...", "message": "..." } }`. Status codes used: 400 validation, 401 unauthenticated, 404 not found, 409 email in use or insufficient stock, 500 internal error.

Quick example:

```bash
TOKEN=$(curl -s -X POST localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"ana@test.com","password":"password123"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')

curl -X POST localhost:3000/purchases \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"items":[{"productId":1,"quantity":2}]}'
```

## Test data

Loaded automatically on startup (`src/database/seed.js`).

| User | Email | Password |
|---|---|---|
| Ana Souza | `ana@test.com` | `password123` |
| Bruno Lima | `bruno@test.com` | `password456` |

| ID | Product | Price (cents) | Initial stock |
|---|---|---|---|
| 1 | Rice 5kg | 3290 | 100 |
| 2 | Beans 1kg | 899 | 150 |
| 3 | Coffee 500g | 1790 | 80 |
| 4 | Milk 1L | 549 | 200 |
| 5 | Olive oil 500ml | 3490 | 40 |
| 6 | Dish soap 500ml | 249 | 300 |

Test purchases: Ana bought 2x Rice + 1x Coffee; Bruno bought 6x Milk + 2x Beans. Stock already reflects these purchases.

This data lives only in this README and in the seed. Swagger does not expose it.

## Important URLs

| URL | What it is |
|---|---|
| `http://localhost:3000/docs` | Swagger UI |
| `http://localhost:3000/docs.json` | OpenAPI specification in JSON |
| `http://localhost:3000/health` | Health check |

## Logs

Every internal event becomes one JSON line in the terminal and in `logs/app.log`:

```json
{"time":"...","level":"warn","layer":"service","component":"purchase","msg":"purchase rejected: insufficient stock","meta":{"userId":1,"productId":5,"requested":99,"available":40}}
```

- `layer` is the layer: `server`, `controller`, `middleware`, `service`, `repository` or `model`.
- To investigate an error: `grep '"level":"error"' logs/app.log`, or filter by layer with `grep '"layer":"service"' logs/app.log`.
- `debug` messages (controllers and models) only appear with `LOG_LEVEL=debug`.
- Passwords, tokens and request bodies are never logged. 500 errors show the stack only in the log, never in the response.

## Testing

Contract tests validate every response (status, `Content-Type` and body) against the JSON Schema documented in `src/docs/swagger.json`, using Ajv. Copy `.env.example` to `.env`, fill in a seed user, start the API, then run:

```bash
npm start      # terminal 1
npm test       # terminal 2; HTML/JSON report is written to reports/
```

## Performance tests

k6 scripts in `k6/` exercise the main (2xx) flow of every operation: 50 virtual users, 5s ramp-up, threshold `p(95) < 200ms` per operation. Requires [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/).

```bash
npm start          # terminal 1 (restart it before every run: POST /purchases consumes in-memory stock)
npm run test:perf  # terminal 2; HTML report: reports/k6/report.html
```

Optional variables: `BASE_URL`, `USER_EMAIL`, `USER_PASSWORD`, `THINK_TIME` (seconds between iterations, default 1).

### Why k6 is not in the CI pipeline

The k6 suite is run on demand, only when a performance test is needed. It was tried as a GitHub Actions job and removed.

On the first CI run, every operation passed except two:

| Operation | Local run (10-core Mac) | GitHub-hosted runner | Limit |
|---|---|---|---|
| `POST /auth/login` | p95 75 ms | p95 1.02 s | 200 ms |
| `POST /auth/register` | p95 66 ms | p95 998 ms | 200 ms |

Cause: `src/services/authService.js` hashes passwords with `crypto.scryptSync`. scrypt is expensive on purpose (about 20 ms of CPU per call locally) and the `Sync` version blocks Node's single thread, so with 50 concurrent users every other request waits in the queue. The p95 is dominated by that queue, and it grows when the machine has fewer cores. The runner's core count was not measured; the slowdown on CI is the likely reason for the gap.

Consequences for a pipeline:
- The result depends on the machine more than on the code: the same commit passes locally and fails on the runner, so a red check would not mean a regression.
- A check that is red on every pull request teaches people to ignore it.
- The suite takes about 2.5 minutes, and a fixed `p(95) < 200ms` threshold is only meaningful on stable, known hardware.

Run it locally (or on dedicated hardware) before a release or after a change that may affect performance. Known improvement, not done yet: use the asynchronous `crypto.scrypt`, which does not block the event loop.

## Final notes

- `app` is exported from `src/server.js`, so supertest can be added without changes.
- Restarting the API resets everything (in-memory database).
- Stock updates and purchases run synchronously, so there are no races between requests within a single process.
- For production you would still need: a persistent database, a strong `JWT_SECRET`, login rate limiting and HTTPS.
