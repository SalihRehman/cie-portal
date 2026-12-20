import pool from '../config/db.js';
import { createFilter, like, orderBy, pageParams, paged } from '../utils/query.js';

const COLS = 'id, code, category, stage, content_id, severity, status, created_at';
const SORT = ['id', 'code', 'category', 'stage', 'content_id', 'severity', 'status', 'created_at'];

export const list = async (orgId, q) => {
  const p = pageParams(q);
  const f = createFilter();
  f.add('org_id = ?', orgId);
  for (const k of ['category', 'stage', 'severity', 'status']) if (q[k]) f.add(`${k} = ?`, String(q[k]));
  if (q.q) f.add('(code ILIKE ? OR content_id ILIKE ?)', like(q.q));
  const total = (await pool.query(`SELECT count(*)::int AS n FROM defects ${f.sql()}`, f.args)).rows[0].n;
  const { rows } = await pool.query(
    `SELECT ${COLS} FROM defects ${f.sql()} ORDER BY ${orderBy(q, SORT, 'created_at')} LIMIT ${p.size} OFFSET ${p.offset}`,
    f.args
  );
  return paged(rows, total, p);
};

export const findById = async (orgId, id) =>
  (await pool.query(`SELECT ${COLS} FROM defects WHERE org_id = $1 AND id = $2`, [orgId, id])).rows[0];

export const create = async (orgId, d) =>
  (
    await pool.query(
      `INSERT INTO defects(org_id, code, category, stage, content_id, severity)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING ${COLS}`,
      [orgId, d.code, d.category, d.stage, d.content_id, d.severity]
    )
  ).rows[0];

export const updateStatus = async (orgId, id, status) =>
  (
    await pool.query(`UPDATE defects SET status = $3 WHERE org_id = $1 AND id = $2 RETURNING ${COLS}`, [orgId, id, status])
  ).rows[0];

export const summary = async (orgId, { days, stage }) => {
  const f = createFilter();
  f.add('org_id = ?', orgId);
  f.add("created_at >= now() - make_interval(days => ?)", days);
  if (stage) f.add('stage = ?', stage);
  const where = f.sql();
  const [totals, byCategory, bySeverity] = await Promise.all([
    pool.query(
      `SELECT count(*)::int AS total,
              count(*) FILTER (WHERE status IN ('open','in_progress'))::int AS open,
              count(*) FILTER (WHERE severity = 'critical' AND status IN ('open','in_progress'))::int AS critical_open
       FROM defects ${where}`,
      f.args
    ),
    pool.query(`SELECT category, count(*)::int AS count FROM defects ${where} GROUP BY category`, f.args),
    pool.query(`SELECT severity, count(*)::int AS count FROM defects ${where} GROUP BY severity`, f.args),
  ]);
  return { ...totals.rows[0], by_category: byCategory.rows, by_severity: bySeverity.rows };
};
