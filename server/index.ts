import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { env } from './env';
import { app, seedAdmin } from './app';
import { emailConfigured } from './env';

async function start() {
  seedAdmin();

  if (!env.isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const dist = path.join(env.root, 'dist');
    if (!fs.existsSync(path.join(dist, 'index.html'))) {
      console.error('[server] dist/index.html is missing. Run "npm run build" first.');
      process.exit(1);
    }
    app.use('/assets', express.static(path.join(dist, 'assets'), { maxAge: '1y', immutable: true }));
    app.use(express.static(dist, { maxAge: '1h', index: false }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(dist, 'index.html'));
    });
  }

  app.listen(env.port, env.host, () => {
    console.log('');
    console.log(`  फोटोवाला — Rahul Pawar School of Photography`);
    console.log(`  ${env.isProd ? 'Production' : 'Development'} server: http://localhost:${env.port}`);
    console.log(`  Admin:  http://localhost:${env.port}/admin`);
    console.log(`  Email notifications: ${emailConfigured ? 'configured' : 'not configured (enquiries still save)'}`);
    console.log('');
  });
}

start().catch((error) => {
  console.error('[server] Failed to start:', error);
  process.exit(1);
});
