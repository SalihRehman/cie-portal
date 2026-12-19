import pool from '../config/db.js';
import { createFilter, orderBy, pageParams, paged } from '../utils/query.js';

const COLS = 'id, stage, metric, value::float8 AS value, recorded_at';
const SORT = ['id', 'stage', 'metric', 'value', 'recorded_at'];

export const list = async (orgId, q) => {
  const p = pageParams(q);
  const f = createFilter();
  f.add('org_id = ?', orgId);
  for (const k of ['stage', 'metric']) if (q[k]) f.add(`${k} = ?`, String(q[k]));
  const total = (await pool.query(`SELECT count(*)::int AS n FROM quality_metrics ${f.sql()}`, f.args)).rows[0].n;
  const { rows } = await pool.query(
    `SELECT ${COLS} FROM quality_metrics ${f.sql()} ORDER BY ${orderBy(q, SORT, 'recorded_at')} LIMIT ${p.size} OFFSET ${p.offset}`,
    f.args
  );
  return paged(rows, total, p);
};

export const create = async (orgId, { stage, metric, value }) =>
  (
    await pool.query(
      `INSERT INTO quality_metrics(org_id, stage, metric, value) VALUES ($1,$2,$3,$4) RETURNING ${COLS}`,
      [orgId, stage, metric, value]
    )
  ).rows[0];