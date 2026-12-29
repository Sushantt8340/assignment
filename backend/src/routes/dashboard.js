import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

router.get('/stats', async (_req, res, next) => {
  try {
    const [projRes, scanRes, sevRes, recentScansRes, recentFindingsRes] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS total_projects FROM projects'),
      pool.query(`
        SELECT
          COUNT(*)::int AS total_scans,
          COUNT(*) FILTER (WHERE status = 'Completed')::int AS completed_scans,
          COUNT(*) FILTER (WHERE status = 'Failed')::int AS failed_scans
        FROM scans
      `),
      pool.query('SELECT severity, COUNT(*)::int AS cnt FROM findings GROUP BY severity'),
      pool.query(`
        SELECT
          s.id, s.project_id, p.name AS project_name, s.original_filename, s.status,
          COALESCE(COUNT(f.id), 0)::int AS findings_count,
          s.created_at
        FROM scans s
        JOIN projects p ON p.id = s.project_id
        LEFT JOIN findings f ON f.scan_id = s.id
        GROUP BY s.id, p.name
        ORDER BY s.created_at DESC
        LIMIT 5
      `),
      pool.query(`
        SELECT id, scan_id, rule_id, title, severity, file_path, line_number, status
        FROM findings
        ORDER BY created_at DESC
        LIMIT 10
      `),
    ]);

    const severityBreakdown = { Error: 0, Warning: 0, Info: 0 };
    let totalVulnerabilities = 0;
    for (const row of sevRes.rows) {
      severityBreakdown[row.severity] = row.cnt;
      totalVulnerabilities += row.cnt;
    }

    res.json({
      total_projects: projRes.rows[0].total_projects,
      total_scans: scanRes.rows[0].total_scans,
      completed_scans: scanRes.rows[0].completed_scans,
      failed_scans: scanRes.rows[0].failed_scans,
      total_vulnerabilities: totalVulnerabilities,
      severity_breakdown: severityBreakdown,
      recent_scans: recentScansRes.rows,
      recent_findings: recentFindingsRes.rows,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
