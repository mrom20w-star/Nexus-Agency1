import 'dotenv/config';
import path from 'node:path';
import express from 'express';
import { createNexusApp } from './lib/nexusApp';

const PORT = 3000;

async function startServer(): Promise<void> {
  const app = createNexusApp();
  const dashboardDir = path.resolve(process.cwd(), 'dashboard');

  // Developer Approval Gate (index.php) routing on combined server
  app.get('/index.php', (_req, res) => {
    res.redirect(302, '/dashboard/index.php');
  });
  app.get('/dashboard/index.php', (_req, res) => {
    res.sendFile(path.resolve(dashboardDir, 'index.html'));
  });

  // Vite / Static Hosting
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use('/dashboard', express.static(dashboardDir));
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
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
    console.log(`Nexus Agency server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
