import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import multer from 'multer';
import { pool } from './db.js';
import dashboardRouter from './routes/dashboard.js';
import findingsRouter from './routes/findings.js';
import projectsRouter from './routes/projects.js';
import scansRouter from './routes/scans.js';

const app = express();
const port = Number(process.env.PORT) || 3000;

const allowedOrigins = new Set(
  [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'https://aegis-scan-app.netlify.app',
    ...(process.env.FRONTEND_ORIGIN ? process.env.FRONTEND_ORIGIN.split(',') : []),
    ...(process.env.ENVIRONMENT_URL ? process.env.ENVIRONMENT_URL.split(',') : []),
  ]
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean)
);

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.has(origin.replace(/\/$/, ''))) {
        return cb(null, true);
      }
      cb(Object.assign(new Error('CORS origin not allowed'), { status: 403 }));
    },
  })
);
app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({ ok: true, status: 'healthy' });
});

app.use('/api/projects', projectsRouter);
app.use('/api', scansRouter);
app.use('/api/findings', findingsRouter);
app.use('/api/dashboard', dashboardRouter);

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'File exceeds 10 MB limit' });
  }
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? 'Internal server error' : err.message });
});

async function initSchema() {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const schemaPath = path.resolve(__dirname, '../sql/schema.sql');
  const sql = await fs.readFile(schemaPath, 'utf8');
  await pool.query(sql);
}

initSchema()
  .then(() => {
    app.listen(port, '0.0.0.0', () => {
      console.log(`AegisScan backend listening on http://0.0.0.0:${port}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database schema:', err);
    process.exit(1);
  });
