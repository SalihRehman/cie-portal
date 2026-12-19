import pool from '../config/db.js';

const SELECT = `SELECT u.id, u.email, u.password_hash, u.role, u.org_id, u.created_at, o.name AS org_name
                FROM users u JOIN organizations o ON o.id = u.org_id`;

export const findByEmail = async (email) =>
  (await pool.query(`${SELECT} WHERE u.email = $1`, [email])).rows[0];

export const findById = async (id) =>
  (await pool.query(`${SELECT} WHERE u.id = $1`, [id])).rows[0];

export const toPublic = ({ password_hash, ...user }) => user; // eslint-disable-line no-unused-vars