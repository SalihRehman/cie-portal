import pool from '../config/db.js';

export const latestMetrics = async (orgId, stage) =>
  (
    await pool.query(
      `SELECT DISTINCT ON (metric) metric, value::float8 AS value, recorded_at
       FROM quality_metrics WHERE org_id = $1 AND stage = $2
       ORDER BY metric, recorded_at DESC, id DESC`,
      [orgId, stage]
    )
  ).rows;

export const latestMetricsAll = async (orgId) =>
  (
    await pool.query(
      `SELECT DISTINCT ON (stage, metric) stage, metric, value::float8 AS value, recorded_at
       FROM quality_metrics WHERE org_id = $1
       ORDER BY stage, metric, recorded_at DESC, id DESC`,
      [orgId]
    )
  ).rows;

export const latestRuns = async (orgId) =>
  (
    await pool.query(
      `SELECT DISTINCT ON (stage) id, stage, passed, failures_json, run_at
       FROM gate_runs WHERE org_id = $1
       ORDER BY stage, run_at DESC, id DESC`,
      [orgId]
    )
  ).rows;

export const recentRuns = async (orgId, stage, limit = 10) =>
  (
    await pool.query(
      `SELECT id, stage, passed, failures_json, run_at FROM gate_runs
       WHERE org_id = $1 AND stage = $2 ORDER BY run_at DESC, id DESC LIMIT $3`,
      [orgId, stage, limit]
    )
  ).rows;

export const recordRun = async (orgId, stage, passed, failures) =>
  (
    await pool.query(
      `INSERT INTO gate_runs(org_id, stage, passed, failures_json)
       VALUES ($1,$2,$3,$4) RETURNING id, stage, passed, failures_json, run_at`,
      [orgId, stage, passed, JSON.stringify(failures)]
    )
  ).rows[0];