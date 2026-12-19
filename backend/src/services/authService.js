import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { findByEmail, findById, toPublic } from '../models/userModel.js';

const sign = (user) => jwt.sign({ sub: user.id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

export const register = async ({ email, password, orgName }) => {
  const hash = await bcrypt.hash(password, 10);
  const client = await pool.connect();
  let userId;
  try {
    await client.query('BEGIN');
    const created = await client.query(
      'INSERT INTO organizations(name) VALUES ($1) ON CONFLICT (name) DO NOTHING RETURNING id',
      [orgName]
    );
    let orgId;
    let role;
    if (created.rows[0]) {
      orgId = created.rows[0].id;
      role = 'admin';
    } else {
      orgId = (await client.query('SELECT id FROM organizations WHERE name = $1', [orgName])).rows[0].id;
      role = 'viewer';
    }
    userId = (
      await client.query(
        'INSERT INTO users(email, password_hash, role, org_id) VALUES ($1,$2,$3,$4) RETURNING id',
        [email, hash, role, orgId]
      )
    ).rows[0].id;
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') throw new AppError(409, 'Email already registered');
    throw err;
  } finally {
    client.release();
  }
  const user = await findById(userId);
  return { token: sign(user), user: toPublic(user) };
};

export const login = async ({ email, password }) => {
  const user = await findByEmail(email);
  const ok = user && (await bcrypt.compare(password, user.password_hash));
  if (!ok) throw new AppError(401, 'Invalid email or password');
  return { token: sign(user), user: toPublic(user) };
};