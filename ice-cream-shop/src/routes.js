import { Router } from 'express';

export function createRouter(store) {
  const router = Router();

  router.get('/products', (req, res) => {
    res.json(store.listProducts());
  });

  router.get('/products/:id', (req, res) => {
    const product = store.getProduct(req.params.id);
    if (!product) return res.status(404).json({ error: 'not_found' });
    res.json(product);
  });

  router.post('/orders', (req, res) => {
    const { items } = req.body ?? {};
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'invalid_items' });
    }

    const invalid = items.find(
      (item) =>
        !item ||
        typeof item.productId !== 'string' ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        !store.getProduct(item.productId),
    );
    if (invalid) return res.status(400).json({ error: 'invalid_items' });

    const resolved = items.map((item) => {
      const product = store.getProduct(item.productId);
      return { productId: product.id, name: product.name, price: product.price, quantity: item.quantity };
    });

    res.status(201).json(store.createOrder({ items: resolved }));
  });

  router.get('/orders', (req, res) => {
    res.json(store.listOrders());
  });

  return router;
}
