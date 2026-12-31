import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';

import { createApp } from '../src/app.js';

let server;
let baseUrl;

before(async () => {
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(() => {
  server.close();
});

describe('GET /health', () => {
  test('returns ok', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
  });
});

describe('GET /api/products', () => {
  test('returns the seeded product list', async () => {
    const res = await fetch(`${baseUrl}/api/products`);
    assert.equal(res.status, 200);
    const products = await res.json();
    assert.ok(Array.isArray(products));
    assert.equal(products.length, 4);
  });

  test('returns 404 for an unknown product', async () => {
    const res = await fetch(`${baseUrl}/api/products/does-not-exist`);
    assert.equal(res.status, 404);
  });
});

describe('POST /api/orders', () => {
  test('creates an order and computes the total', async () => {
    const res = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [{ productId: 'p1', quantity: 2 }] }),
    });

    assert.equal(res.status, 201);
    const order = await res.json();
    assert.equal(order.total, 24);
    assert.equal(order.status, 'new');
    assert.equal(order.items.length, 1);
  });

  test('rejects an empty item list', async () => {
    const res = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [] }),
    });

    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.error, 'invalid_items');
  });

  test('rejects an unknown product id', async () => {
    const res = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [{ productId: 'nope', quantity: 1 }] }),
    });

    assert.equal(res.status, 400);
  });

  test('rejects a non-positive quantity', async () => {
    const res = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [{ productId: 'p1', quantity: 0 }] }),
    });

    assert.equal(res.status, 400);
  });
});
