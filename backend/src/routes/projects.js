import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';

const router = Router();
const uuidSchema = z.string().uuid();
const createProjectSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(150),
  description: z.string().optional().default(''),
});

router.post('/', async (req, res, next) => {
  try {
    const parsed = createProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid input' });
    }
    const { name, description } = parsed.data;
    const { rows } = await pool.query(
      'INSERT INTO projects (name, description) VALUES ($1, $2) RETURNING id, name, description, created_at',
      [name, description]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

router.get('/', async (_req, res, next) => {
  try {
    const { rows } = await pool.query(`
      SELECT
        p.id, p.name, p.description, p.created_at,
        COALESCE(s.scan_count, 0)::int AS scan_count,
        ls.status AS last_scan_status,
        ls.created_at AS last_scan_at,
        COALESCE(f.open_findings_count, 0)::int AS open_findings_count
      FROM projects p
      LEFT JOIN (
        SELECT project_id, COUNT(*) AS scan_count
        FROM scans GROUP BY project_id
      ) s ON s.project_id = p.id
      LEFT JOIN LATERAL (
        SELECT status, created_at
        FROM scans
        WHERE project_id = p.id
        ORDER BY created_at DESC
        LIMIT 1
      ) ls ON true
      LEFT JOIN (
        SELECT sc.project_id, COUNT(*) AS open_findings_count
        FROM findings fn
        JOIN scans sc ON sc.id = fn.scan_id
        WHERE fn.status = 'Open'
        GROUP BY sc.project_id
      ) f ON f.project_id = p.id
      ORDER BY p.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!uuidSchema.safeParse(req.params.id).success) {
      return res.status(400).json({ error: 'Invalid ID' });
    }
    const projRes = await pool.query(
      'SELECT id, name, description, created_at FROM projects WHERE id = $1',
      [req.params.id]
    );
    if (projRes.rowCount === 0) {
      return res.status(404).json({ error: 'Not found' });
    }
    const scansRes = await pool.query(
      `SELECT
        s.id, s.original_filename, s.zip_size_bytes, s.status, s.error_message,
        COALESCE(COUNT(f.id), 0)::int AS findings_count,
        s.started_at, s.completed_at, s.created_at
      FROM scans s
      LEFT JOIN findings f ON f.scan_id = s.id
      WHERE s.project_id = $1
      GROUP BY s.id
      ORDER BY s.created_at DESC`,
      [req.params.id]
    );
    res.json({ project: projRes.rows[0], scans: scansRes.rows });
  } catch (err) {
    next(err);
  }
});

export default router;
