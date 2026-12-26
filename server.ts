import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { CrowdId } from './shared/types.ts';
import { VALID_CROWDS } from './server/crowdData.ts';
import { getCrowdSummary, getDailyBatch } from './server/dailyService.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT ?? 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'which-one-blew-up' });
  });

  app.get('/api/crowds', (_req, res) => {
    res.json(getCrowdSummary());
  });

  app.get('/api/daily', async (req, res) => {
    const rawCrowd = typeof req.query.crowd === 'string' ? req.query.crowd.toLowerCase().trim() : 'afrobeats';
    if (!VALID_CROWDS.includes(rawCrowd as CrowdId)) {
      res.status(400).json({ error: 'Unknown crowd. Choose afrobeats, football, nollywood, or crypto.' });
      return;
    }

    try {
      const batch = await getDailyBatch(rawCrowd as CrowdId);
      res.json(batch);
    } catch {
      res.status(500).json({ error: 'Could not load today’s matchups. Please try again.' });
    }
  });

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Which One Blew Up? running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
