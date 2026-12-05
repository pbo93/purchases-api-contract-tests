const express = require('express');
const config = require('./config');
const { createLogger } = require('./utils/logger');
const requestLogger = require('./middlewares/requestLogger');
const { notFound, errorHandler } = require('./middlewares/errorMiddleware');
const seed = require('./database/seed');

const healthController = require('./controllers/healthController');
const docsController = require('./controllers/docsController');
const authController = require('./controllers/authController');
const productController = require('./controllers/productController');
const purchaseController = require('./controllers/purchaseController');

const log = createLogger('server', 'main');

const app = express();
app.use(express.json());
app.use(requestLogger);

app.use(healthController);
app.use(docsController);
app.use(authController);
app.use(productController);
app.use(purchaseController);

app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  if (config.usingDefaultSecret) {
    log.warn('JWT_SECRET not set: using insecure development secret');
  }
  seed();
  app.listen(config.port, () => {
    log.info('API listening', { port: config.port, docs: `http://localhost:${config.port}/docs` });
  });
}

module.exports = app;
