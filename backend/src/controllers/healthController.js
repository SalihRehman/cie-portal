import pool from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const health = asyncHandler(async (req, res) => {
  const base = { uptime: Math.round(process.uptime()), time: new Date().toISOString() };
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'up', ...base });
  } catch {
    res.status(503).json({ status: 'degraded', db: 'down', ...base });
  }
});