import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { createAuthProvider } from './src/server/auth';
import { loadServerConfig } from './src/server/config';
import { createApp } from './src/server/createApp';
import { ALL_MANUSCRIPT_LANGUAGES } from './src/types/manuscript';
import { assertLanguagePacksValid } from './src/utils/languageValidator';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function readPackageVersion(): string {
  try {
    const pkgPath = path.resolve(__dirname, 'package.json');
    const parsed = JSON.parse(fs.readFileSync(pkgPath, 'utf8')) as { version?: string };
    return parsed.version ?? '0.0.0';
  } catch {
    return '0.0.0';
  }
}

async function startServer() {
  // Validate env vars once at startup; exits code 1 on invalid config or unmet PUBLIC_MODE requirements.
  const config = loadServerConfig(process.env);
  const authProvider = createAuthProvider(config);

  // Validate all registered language packs (38 languages, including all 22 Indian Scheduled Languages) before serving.
  assertLanguagePacksValid(ALL_MANUSCRIPT_LANGUAGES);

  const { app, setReady } = createApp({
    config,
    appVersion: readPackageVersion(),
    authProvider,
    initialReady: false,
  });

  if (config.nodeEnv !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, allowedHosts: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  // Mark /readyz as ready once config, auth provider, and middleware are initialized
  setReady(true);

  app.listen(config.port, config.host, () => {
    console.log(
      `Beuk - Valhalla server listening on http://${config.host}:${config.port} (publicMode=${config.publicMode}, auth=${authProvider.name})`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start Beuk - Valhalla server:', err);
  process.exit(1);
});
