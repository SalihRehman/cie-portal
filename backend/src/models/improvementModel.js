import pool from '../config/db.js';
import { createFilter, like, orderBy, pageParams, paged } from '../utils/query.js';

const COLS = 'id, observation, recommendation, impact, priority, status';
const SORT = ['id', 'impact', 'priority', 'status', 'observation'];

export const list = async (q) => {
  const p = pageParams(q);
  const f = createFilter();
  for (const k of ['impact', 'priority', 'status']) if (q[k]) f.add(`${k} = ?`, String(q[k]));
  if (q.q) f.add('(observation ILIKE ? OR recommendation ILIKE ?)', like(q.q));
  const total = (await pool.query(`SELECT count(*)::int AS n FROM improvements ${f.sql()}`, f.args)).rows[0].n;
  const { rows } = await pool.query(
    `SELECT ${COLS} FROM improvements ${f.sql()} ORDER BY ${orderBy(q, SORT, 'id')} LIMIT ${p.size} OFFSET ${p.offset}`,
    f.args
  );
  return paged(rows, total, p);
};

export const create = async (d) =>
  (
    await pool.query(
      `INSERT INTO improvements(observation, recommendation, impact, priority)
       VALUES ($1,$2,$3,$4) RETURNING ${COLS}`,
      [d.observation, d.recommendation, d.impact, d.priority]
    )
  ).rows[0];