import pool from '../config/db.js';
import { createFilter, like, orderBy, pageParams, paged } from '../utils/query.js';

const SELECT = `SELECT u.id, u.email, u.password_hash, u.role, u.org_id, u.created_at, o.name AS org_name
                FROM users u JOIN organizations o ON o.id = u.org_id`;

export const findByEmail = async (email) =>
  (await pool.query(`${SELECT} WHERE u.email = $1`, [email])).rows[0];

export const findById = async (id) =>
  (await pool.query(`${SELECT} WHERE u.id = $1`, [id])).rows[0];

export const toPublic = ({ password_hash, ...user }) => user;

const ADMIN_COLS = 'id, email, role, created_at';
const ADMIN_SORT = ['id', 'email', 'role', 'created_at'];

export const listByOrg = async (orgId, q) => {
  const p = pageParams(q);
  const f = createFilter();
  f.add('org_id = ?', orgId);
  if (q.role) f.add('role = ?', String(q.role));
  if (q.q) f.add('email ILIKE ?', like(q.q));
  const total = (await pool.query(`SELECT count(*)::int AS n FROM users ${f.sql()}`, f.args)).rows[0].n;
  const { rows } = await pool.query(
    `SELECT ${ADMIN_COLS} FROM users ${f.sql()} ORDER BY ${orderBy(q, ADMIN_SORT, 'created_at')} LIMIT ${p.size} OFFSET ${p.offset}`,
    f.args
  );
  return paged(rows, total, p);
};

export const updateRole = async (orgId, id, role) =>
  (await pool.query(`UPDATE users SET role = $3 WHERE org_id = $1 AND id = $2 RETURNING ${ADMIN_COLS}`, [orgId, id, role])).rows[0];
