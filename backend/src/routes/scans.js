import os from 'node:os';
import path from 'node:path';
import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';
import { runSemgrep } from '../services/semgrep.js';
import { cleanupPaths, extractZipSafe, upload } from '../services/zipSafe.js';

const router = Router();
const uuidSchema = z.string().uuid();
const findingsQuerySchema = z.object({
  severity: z.enum(['Error', 'Warning', 'Info']).optional(),
  status: z.enum(['Open', 'Resolved', 'Ignored']).optional(),
  file: z.string().optional(),
});

async function runScanJob(scanId, zipPath) {
  const extractDir = path.join(os.tmpdir(), `aegis-scan-${scanId}`);
  try {
    await pool.query("UPDATE scans SET status = 'Running', started_at = NOW() WHERE id = $1", [
      scanId,
    ]);
    await extractZipSafe(zipPath, extractDir);
    const findings = await runSemgrep(extractDir);

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for (const f of findings) {
        await client.query(
          `INSERT INTO findings
            (scan_id, rule_id, title, severity, file_path, line_number, description, code_snippet)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [scanId, f.rule_id, f.title, f.severity, f.file_path, f.line_number, f.description, f.code_snippet]
        );
      }
      await client.query(
        "UPDATE scans SET status = 'Completed', completed_at = NOW() WHERE id = $1",
        [scanId]
      );
      await client.query('COMMIT');
    } catch (txErr) {
      await client.query('ROLLBACK');
      throw txErr;
    } finally {
      client.release();
    }
  } catch (err) {
    await pool
      .query(
        "UPDATE scans SET status = 'Failed', error_message = $2, completed_at = NOW() WHERE id = $1",
        [scanId, String(err.message || 'Scan failed')]
      )
      .catch(() => {});
  } finally {
    await cleanupPaths(zipPath, extractDir);
  }
}

async function ensureProject(req, res, next) {
  if (!uuidSchema.safeParse(req.params.id).success) {
    return res.status(400).json({ error: 'Invalid ID' });
  }
  try {
    const { rowCount } = await pool.query('SELECT 1 FROM projects WHERE id = $1', [req.params.id]);
    if (rowCount === 0) return res.status(404).json({ error: 'Not found' });
    next();
  } catch (err) {
    next(err);
  }
}

router.post('/projects/:id/scans', ensureProject, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Missing .zip file' });
    }
    const { rows } = await pool.query(
      `INSERT INTO scans (project_id, original_filename, zip_size_bytes, status)
       VALUES ($1, $2, $3, 'Pending')
       RETURNING id, project_id, status, created_at`,
      [req.params.id, req.file.originalname, req.file.size]
    );
    const scan = rows[0];
    setImmediate(() => runScanJob(scan.id, req.file.path));
    res.status(202).json(scan);
  } catch (err) {
    await cleanupPaths(req.file?.path);
    next(err);
  }
});

router.get('/scans/:id', async (req, res, next) => {
  try {
    if (!uuidSchema.safeParse(req.params.id).success) {
      return res.status(400).json({ error: 'Invalid ID' });
    }
    const scanRes = await pool.query(
      `SELECT s.*, p.name AS project_name
       FROM scans s
       JOIN projects p ON p.id = s.project_id
       WHERE s.id = $1`,
      [req.params.id]
    );
    if (scanRes.rowCount === 0) {
      return res.status(404).json({ error: 'Not found' });
    }
    const countsRes = await pool.query(
      'SELECT severity, COUNT(*)::int AS cnt FROM findings WHERE scan_id = $1 GROUP BY severity',
      [req.params.id]
    );
    const severityCounts = { Error: 0, Warning: 0, Info: 0 };
    let findingsCount = 0;
    for (const row of countsRes.rows) {
      severityCounts[row.severity] = row.cnt;
      findingsCount += row.cnt;
    }
    res.json({
      ...scanRes.rows[0],
      findings_count: findingsCount,
      severity_counts: severityCounts,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/scans/:id/findings', async (req, res, next) => {
  try {
    if (!uuidSchema.safeParse(req.params.id).success) {
      return res.status(400).json({ error: 'Invalid ID' });
    }
    const scanCheck = await pool.query('SELECT 1 FROM scans WHERE id = $1', [req.params.id]);
    if (scanCheck.rowCount === 0) {
      return res.status(404).json({ error: 'Not found' });
    }
    const q = findingsQuerySchema.safeParse(req.query);
    if (!q.success) {
      return res.status(400).json({ error: 'Invalid query parameters' });
    }

    const params = [req.params.id];
    const where = ['f.scan_id = $1'];
    if (q.data.severity) {
      params.push(q.data.severity);
      where.push(`f.severity = $${params.length}`);
    }
    if (q.data.status) {
      params.push(q.data.status);
      where.push(`f.status = $${params.length}`);
    }
    if (q.data.file) {
      params.push(q.data.file);
      where.push(`STRPOS(LOWER(f.file_path), LOWER($${params.length})) > 0`);
    }

    const { rows } = await pool.query(
      `SELECT
        f.*,
        (ai.explanation IS NOT NULL) AS has_ai_explanation,
        (ai.fixed_code IS NOT NULL) AS has_ai_fix
       FROM findings f
       LEFT JOIN ai_insights ai ON ai.finding_id = f.id
       WHERE ${where.join(' AND ')}
       ORDER BY
         CASE f.severity WHEN 'Error' THEN 1 WHEN 'Warning' THEN 2 ELSE 3 END,
         f.file_path ASC,
         f.line_number ASC`,
      params
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

export default router;
