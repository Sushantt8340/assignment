import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';
import { AiUnavailableError, generateExplanation, generateFix } from '../services/ai.js';

const router = Router();
const uuidSchema = z.string().uuid();
const patchFindingSchema = z.object({
  status: z.enum(['Open', 'Resolved', 'Ignored']),
});

router.patch('/:id', async (req, res, next) => {
  try {
    if (!uuidSchema.safeParse(req.params.id).success) {
      return res.status(400).json({ error: 'Invalid ID' });
    }
    const parsed = patchFindingSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const { rows, rowCount } = await pool.query(
      'UPDATE findings SET status = $2 WHERE id = $1 RETURNING *',
      [req.params.id, parsed.data.status]
    );
    if (rowCount === 0) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

async function loadFindingAndInsight(id) {
  const { rows } = await pool.query(
    `SELECT f.*, ai.explanation, ai.why_dangerous, ai.exploit_scenario, ai.impact,
            ai.original_code, ai.fixed_code, ai.fix_rationale, ai.model_used,
            ai.explained_at, ai.fixed_at
     FROM findings f
     LEFT JOIN ai_insights ai ON ai.finding_id = f.id
     WHERE f.id = $1`,
    [id]
  );
  return rows[0] || null;
}

router.get('/:id/ai', async (req, res, next) => {
  try {
    if (!uuidSchema.safeParse(req.params.id).success) {
      return res.status(400).json({ error: 'Invalid ID' });
    }
    const row = await loadFindingAndInsight(req.params.id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json({
      finding_id: row.id,
      explanation: row.explanation,
      why_dangerous: row.why_dangerous,
      exploit_scenario: row.exploit_scenario,
      impact: row.impact,
      original_code: row.original_code,
      fixed_code: row.fixed_code,
      fix_rationale: row.fix_rationale,
      model_used: row.model_used,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/ai/explain', async (req, res, next) => {
  try {
    if (!uuidSchema.safeParse(req.params.id).success) {
      return res.status(400).json({ error: 'Invalid ID' });
    }
    const row = await loadFindingAndInsight(req.params.id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    if (row.explanation) {
      return res.json({
        cached: true,
        model_used: row.model_used,
        explanation: row.explanation,
        why_dangerous: row.why_dangerous,
        exploit_scenario: row.exploit_scenario,
        impact: row.impact,
        explained_at: row.explained_at,
      });
    }
    const ai = await generateExplanation(row);
    const { rows } = await pool.query(
      `INSERT INTO ai_insights (finding_id, explanation, why_dangerous, exploit_scenario, impact, model_used, explained_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       ON CONFLICT (finding_id) DO UPDATE SET
         explanation = EXCLUDED.explanation,
         why_dangerous = EXCLUDED.why_dangerous,
         exploit_scenario = EXCLUDED.exploit_scenario,
         impact = EXCLUDED.impact,
         model_used = EXCLUDED.model_used,
         explained_at = EXCLUDED.explained_at,
         updated_at = NOW()
       RETURNING model_used, explanation, why_dangerous, exploit_scenario, impact, explained_at`,
      [row.id, ai.explanation, ai.why_dangerous, ai.exploit_scenario, ai.impact, ai.model_used]
    );
    res.json({ cached: false, ...rows[0] });
  } catch (err) {
    if (err instanceof AiUnavailableError) {
      return res.status(err.statusCode || 503).json({ error: err.message || 'AI unavailable, retry', code: 'AI_UNAVAILABLE' });
    }
    next(err);
  }
});

router.post('/:id/ai/fix', async (req, res, next) => {
  try {
    if (!uuidSchema.safeParse(req.params.id).success) {
      return res.status(400).json({ error: 'Invalid ID' });
    }
    const row = await loadFindingAndInsight(req.params.id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    if (row.fixed_code) {
      return res.json({
        cached: true,
        model_used: row.model_used,
        original_code: row.original_code,
        fixed_code: row.fixed_code,
        fix_rationale: row.fix_rationale,
        fixed_at: row.fixed_at,
      });
    }
    const ai = await generateFix(row);
    const { rows } = await pool.query(
      `INSERT INTO ai_insights (finding_id, original_code, fixed_code, fix_rationale, model_used, fixed_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       ON CONFLICT (finding_id) DO UPDATE SET
         original_code = EXCLUDED.original_code,
         fixed_code = EXCLUDED.fixed_code,
         fix_rationale = EXCLUDED.fix_rationale,
         model_used = EXCLUDED.model_used,
         fixed_at = EXCLUDED.fixed_at,
         updated_at = NOW()
       RETURNING model_used, original_code, fixed_code, fix_rationale, fixed_at`,
      [row.id, ai.original_code, ai.fixed_code, ai.fix_rationale, ai.model_used]
    );
    res.json({ cached: false, ...rows[0] });
  } catch (err) {
    if (err instanceof AiUnavailableError) {
      return res.status(err.statusCode || 503).json({ error: err.message || 'AI unavailable, retry', code: 'AI_UNAVAILABLE' });
    }
    next(err);
  }
});

export default router;
