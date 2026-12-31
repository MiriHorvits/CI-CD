import { randomUUID } from 'node:crypto';

/**
 * In-memory store. Swap for a real database adapter without touching routes.
 */
export function createStore(seed = defaultSeed()) {
  const products = new Map(seed.products.map((p) => [p.id, { ...p }]));
  const orders = new Map();

  return {
    listProducts() {
      return [...products.values()];
    },

    getProduct(id) {
      return products.get(id) ?? null;
    },

    createOrder({ items }) {
      const order = {
        id: randomUUID(),
        items,
        total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
        status: 'new',
        createdAt: new Date().toISOString(),
      };
      orders.set(order.id, order);
      return order;
    },

    listOrders() {
      return [...orders.values()];
    },
  };
}

function defaultSeed() {
  return {
    products: [
      { id: 'p1', name: 'פריט 1', category: 'תפקיד 1', price: 12, inStock: true, image: 'icecream-1.svg' },
      { id: 'p2', name: 'פריט 2', category: 'תפקיד 1', price: 14, inStock: true, image: 'icecream-2.svg' },
      { id: 'p3', name: 'פריט 3', category: 'תפקיד 2', price: 9, inStock: true, image: 'icecream-3.svg' },
      { id: 'p4', name: 'פריט 4', category: 'תפקיד 2', price: 16, inStock: false, image: 'icecream-4.svg' },
    ],
  };
}
