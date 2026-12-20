import pool from '../config/db.js';

export const publishing = async (orgId, { days, platform }) => {
  const args = [orgId, days];
  let where = 'org_id = $1 AND at >= now() - make_interval(days => $2)';
  if (platform) {
    args.push(platform);
    where += ' AND platform = $3';
  }
  const counts = `count(*)::int AS total,
    count(*) FILTER (WHERE status = 'published')::int AS published,
    count(*) FILTER (WHERE status = 'failed')::int AS failed,
    count(*) FILTER (WHERE status = 'queued')::int AS queued`;
  const [overall, byPlatform, daily] = await Promise.all([
    pool.query(`SELECT ${counts} FROM publish_jobs WHERE ${where}`, args),
    pool.query(`SELECT platform, ${counts} FROM publish_jobs WHERE ${where} GROUP BY platform ORDER BY platform`, args),
    pool.query(
      `SELECT to_char(date_trunc('day', at), 'YYYY-MM-DD') AS day, ${counts}
       FROM publish_jobs WHERE ${where} GROUP BY 1 ORDER BY 1`,
      args
    ),
  ]);
  return { overall: overall.rows[0], by_platform: byPlatform.rows, daily: daily.rows };
};

export const testSummary = async ({ days }) => {
  const where = 'run_at >= now() - make_interval(days => $1)';
  const [overall, bySuite] = await Promise.all([
    pool.query(
      `SELECT count(*)::int AS runs, coalesce(sum(total),0)::int AS total, coalesce(sum(passed),0)::int AS passed,
              coalesce(sum(failed),0)::int AS failed, coalesce(round(avg(duration_ms)),0)::int AS avg_duration_ms
       FROM test_runs WHERE ${where}`,
      [days]
    ),
    pool.query(
      `SELECT suite, count(*)::int AS runs, sum(total)::int AS total, sum(passed)::int AS passed, sum(failed)::int AS failed,
              round(avg(duration_ms))::int AS avg_duration_ms, max(run_at) AS last_run
       FROM test_runs WHERE ${where} GROUP BY suite ORDER BY suite`,
      [days]
    ),
  ]);
  return { summary: overall.rows[0], by_suite: bySuite.rows };
};

export const testRuns = async ({ days, suite, size, offset }) => {
  const args = [days];
  let where = 'run_at >= now() - make_interval(days => $1)';
  if (suite) {
    args.push(suite);
    where += ' AND suite = $2';
  }
  const total = (await pool.query(`SELECT count(*)::int AS n FROM test_runs WHERE ${where}`, args)).rows[0].n;
  const { rows } = await pool.query(
    `SELECT id, suite, total, passed, failed, duration_ms, run_at FROM test_runs
     WHERE ${where} ORDER BY run_at DESC, id DESC LIMIT ${size} OFFSET ${offset}`,
    args
  );
  return { rows, total };
};

export const metricTrend = async (orgId, { days, stage, metric }) =>
  (
    await pool.query(
      `SELECT to_char(date_trunc('day', recorded_at), 'YYYY-MM-DD') AS day, avg(value)::float8 AS value
       FROM quality_metrics
       WHERE org_id = $1 AND stage = $2 AND metric = $3 AND recorded_at >= now() - make_interval(days => $4)
       GROUP BY 1 ORDER BY 1`,
      [orgId, stage, metric, days]
    )
  ).rows;

export const activity = async (orgId, limit) =>
  (
    await pool.query(
      `SELECT * FROM (
         SELECT 'defect' AS type, id, code AS title, severity AS detail, content_id, created_at AS at FROM defects WHERE org_id = $1
         UNION ALL
         SELECT 'gate', id, stage, CASE WHEN passed THEN 'passed' ELSE 'failed' END, NULL, run_at FROM gate_runs WHERE org_id = $1
         UNION ALL
         SELECT 'transition', id, from_state || ' → ' || to_state, CASE WHEN valid THEN 'valid' ELSE 'invalid' END, content_id, at FROM state_transitions WHERE org_id = $1
         UNION ALL
         SELECT 'publish', id, platform, status, content_id, at FROM publish_jobs WHERE org_id = $1
       ) feed ORDER BY at DESC, id DESC LIMIT $2`,
      [orgId, limit]
    )
  ).rows;
