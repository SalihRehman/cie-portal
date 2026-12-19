import pool from '../config/db.js';

const COLS = 'id, content_id, from_state, to_state, valid, at';

export const record = async (orgId, contentId, from, to, valid) =>
  (
    await pool.query(
      `INSERT INTO state_transitions(org_id, content_id, from_state, to_state, valid)
       VALUES ($1,$2,$3,$4,$5) RETURNING ${COLS}`,
      [orgId, contentId, from, to, valid]
    )
  ).rows[0];

export const history = async (orgId, contentId) =>
  (
    await pool.query(
      `SELECT ${COLS} FROM state_transitions WHERE org_id = $1 AND content_id = $2 ORDER BY at ASC, id ASC`,
      [orgId, contentId]
    )
  ).rows;