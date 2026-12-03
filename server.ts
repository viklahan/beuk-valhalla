import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { GENERATOR_VERSION } from './src/engine/determinism';
import { createApp } from './src/server/createApp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer(): Promise<void> {
  const host = (process.env.HOST || '127.0.0.1').trim();
  const parsedPort = Number(process.env.VALHALLA_PORT || '3000');
  const port = Number.isInteger(parsedPort) && parsedPort > 0 && parsedPort <= 65535 ? parsedPort : 3000;
  const isProd = process.env.NODE_ENV === 'production' || process.argv.includes('--prod');

  const app = createApp();

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(port, host, () => {
    console.log(
      `Beuk Valhalla v${GENERATOR_VERSION} listening on http://${host}:${port} (local-only, zero outbound network)`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start Beuk Valhalla server:', err);
  process.exit(1);
});
