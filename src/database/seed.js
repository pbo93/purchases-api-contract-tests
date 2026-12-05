// Test data loaded at startup. Goes through the services so hashing and stock rules apply.
const authService = require('../services/authService');
const purchaseService = require('../services/purchaseService');
const productRepository = require('../repositories/productRepository');
const { buildProduct } = require('../models/productModel');
const { createLogger } = require('../utils/logger');

const log = createLogger('server', 'seed');

function seed() {
  const ana = authService.register({ name: 'Ana Souza', email: 'ana@test.com', password: 'password123' });
  const bruno = authService.register({ name: 'Bruno Lima', email: 'bruno@test.com', password: 'password456' });

  const products = [
    { name: 'Rice 5kg', description: 'White rice, type 1', priceCents: 3290, stock: 100 },
    { name: 'Beans 1kg', description: 'Carioca beans', priceCents: 899, stock: 150 },
    { name: 'Coffee 500g', description: 'Roasted ground coffee', priceCents: 1790, stock: 80 },
    { name: 'Milk 1L', description: 'Whole milk', priceCents: 549, stock: 200 },
    { name: 'Olive oil 500ml', description: 'Extra virgin olive oil', priceCents: 3490, stock: 40 },
    { name: 'Dish soap 500ml', description: 'Neutral dish soap', priceCents: 249, stock: 300 },
  ].map((p) => productRepository.create(buildProduct(p)));

  const [rice, beans, coffee, milk] = products;
  purchaseService.create(ana.id, [
    { productId: rice.id, quantity: 2 },
    { productId: coffee.id, quantity: 1 },
  ]);
  purchaseService.create(bruno.id, [
    { productId: milk.id, quantity: 6 },
    { productId: beans.id, quantity: 2 },
  ]);

  log.info('seed loaded', { users: 2, products: products.length, purchases: 2 });
}

module.exports = seed;
