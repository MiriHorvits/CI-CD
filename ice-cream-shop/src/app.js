import express from 'express';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { createRouter } from './routes.js';
import { createStore } from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp({ store = createStore() } = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json());

  app.use('/api', createRouter(store));
  app.use(express.static(path.join(__dirname, '..', 'public')));

  // Health check for CI/CD readiness probes
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', version: process.env.APP_VERSION ?? 'dev' });
  });

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'internal_error' });
  });

  return app;
}
