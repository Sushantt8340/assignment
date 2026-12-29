import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import multer from 'multer';
import dashboardRouter from './routes/dashboard.js';
import findingsRouter from './routes/findings.js';
import projectsRouter from './routes/projects.js';
import scansRouter from './routes/scans.js';

const app = express();
const port = Number(process.env.PORT) || 4000;

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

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

app.listen(port, () => {
  console.log(`AegisScan backend listening on http://localhost:${port}`);
});
