import bcrypt from 'bcryptjs';
import pool from '../src/config/db.js';

let s = 42;
const rand = () => {
  s = (s * 1664525 + 1013904223) % 4294967296;
  return s / 4294967296;
};
const pick = (a) => a[Math.floor(rand() * a.length)];
const between = (a, b) => a + rand() * (b - a);
const ago = (days) => new Date(Date.now() - days * 864e5 - rand() * 864e5);
const N = 60;

const GATES = {
  source_monitoring: { feed_fetch_success_rate: ['>=', 0.95], duplicate_item_ratio: ['<=', 0.05], valid_url: ['>=', 0.99] },
  content_generation: { json_parse_success_rate: ['>=', 0.98], brand_tone_match_rate: ['>=', 0.9], platform_limit_violations: ['<=', 0.02] },
  quality_check: { qc_pass_rate: ['>=', 0.85], avg_qc_score: ['>=', 7.0], qc_fallback_rate: ['<=', 0.05] },
  publishing: { publish_success_rate: ['>=', 0.95], avg_publish_latency_ms: ['<=', 8000], oauth_refresh_success_rate: ['>=', 0.99] },
};

const TAXONOMY = {
  AI_CONTENT: ['hallucination', 'off_brand_tone', 'platform_limit_exceeded', 'missing_media', 'json_parse_failure', 'low_qc_score'],
  PUBLISHING: ['oauth_expired', 'rate_limited', 'adapter_timeout', 'media_upload_failed', 'unsupported_feature'],
  STATE: ['invalid_transition', 'stuck_in_review', 'publish_without_approval'],
  TENANT: ['cross_tenant_read', 'cross_tenant_write', 'missing_org_filter'],
};

const NEXT = {
  DRAFT: ['NEEDS_REVIEW', 'APPROVED'],
  NEEDS_REVIEW: ['APPROVED', 'DRAFT'],
  APPROVED: ['SCHEDULED'],
  SCHEDULED: ['PUBLISHED', 'FAILED'],
  FAILED: ['SCHEDULED', 'NEEDS_REVIEW'],
  PUBLISHED: [],
};
const STATES = Object.keys(NEXT);

const metricValue = (stage, metric) => {
  const [op, t] = GATES[stage][metric];
  const pass = rand() < 0.75;
  if (metric === 'avg_publish_latency_ms') return Math.round(pass ? between(3000, t) : between(t, t * 1.4));
  if (metric === 'avg_qc_score') return +(pass ? between(t, 9.5) : between(5.5, t)).toFixed(2);
  const good = op === '>=' ? between(t, 1) : between(0, t);
  const bad = op === '>=' ? between(t - 0.12, t) : between(t, t + 0.08);
  return +(pass ? good : bad).toFixed(4);
};

const OBS = [
  ['Duplicate items slip past source dedupe', 'Add content hash check before ingestion', 'high', 'P1'],
  ['Brand tone drifts on LinkedIn posts', 'Add tone few-shot examples per platform', 'medium', 'P2'],
  ['OAuth tokens expire during scheduled runs', 'Refresh tokens 10 minutes before expiry', 'high', 'P1'],
  ['QC fallback triggers on long captions', 'Pre-truncate captions to platform limits', 'medium', 'P2'],
  ['Stuck items in NEEDS_REVIEW', 'Alert editors after 24 hours in review', 'medium', 'P2'],
  ['Publish latency spikes at peak hours', 'Queue jobs with per-platform concurrency caps', 'low', 'P3'],
];
const SUITES = ['auth.api', 'defects.api', 'gates.service', 'state.machine', 'publishing.adapter', 'tenant.isolation', 'frontend.components', 'e2e.smoke'];
const PLATFORMS = ['linkedin', 'x', 'instagram', 'facebook'];

const insert = (table, cols, rows) =>
  Promise.all(
    rows.map((r) =>
      pool.query(`INSERT INTO ${table}(${cols.join(',')}) VALUES (${cols.map((_, i) => `$${i + 1}`).join(',')})`, r)
    )
  );

const run = async () => {
  await pool.query(
    'TRUNCATE users, organizations, quality_metrics, gate_runs, defects, state_transitions, publish_jobs, test_runs, improvements RESTART IDENTITY CASCADE'
  );

  const orgs = [];
  for (const name of ['Acme Media', 'Globex Social', 'Initech Content']) {
    orgs.push((await pool.query('INSERT INTO organizations(name) VALUES ($1) RETURNING id', [name])).rows[0].id);
  }

  const hash = await bcrypt.hash('Password123!', 10);
  const slugs = ['acme', 'globex', 'initech'];
  const users = [];
  orgs.forEach((id, i) =>
    ['admin', 'editor', 'viewer'].forEach((role) => users.push([`${role}@${slugs[i]}.test`, hash, role, id, ago(60)]))
  );
  await insert('users', ['email', 'password_hash', 'role', 'org_id', 'created_at'], users);

  const stages = Object.keys(GATES);
  const metrics = Array.from({ length: N }, (_, i) => {
    const stage = stages[i % 4];
    const metric = pick(Object.keys(GATES[stage]));
    return [orgs[i % 3], stage, metric, metricValue(stage, metric), ago(between(0, 30))];
  });
  await insert('quality_metrics', ['org_id', 'stage', 'metric', 'value', 'recorded_at'], metrics);

  const runs = Array.from({ length: N }, (_, i) => {
    const stage = stages[i % 4];
    const passed = rand() < 0.7;
    const failures = passed
      ? []
      : [(() => {
          const metric = pick(Object.keys(GATES[stage]));
          const [op, t] = GATES[stage][metric];
          return { metric, op, threshold: t, actual: metricValue(stage, metric) };
        })()];
    return [orgs[i % 3], stage, passed, JSON.stringify(failures), ago(between(0, 30))];
  });
  await insert('gate_runs', ['org_id', 'stage', 'passed', 'failures_json', 'run_at'], runs);

  const defects = Array.from({ length: N }, (_, i) => {
    const category = pick(Object.keys(TAXONOMY));
    return [
      orgs[i % 3], pick(TAXONOMY[category]), category, pick(stages),
      `CNT-${1000 + (i % 15)}`, pick(['low', 'medium', 'high', 'critical']),
      pick(['open', 'open', 'in_progress', 'resolved', 'closed']), ago(between(0, 30)),
    ];
  });
  await insert('defects', ['org_id', 'code', 'category', 'stage', 'content_id', 'severity', 'status', 'created_at'], defects);

  const current = {};
  const transitions = [];
  for (let i = 0; i < N; i++) {
    const idx = i % 15;
    const content = `CNT-${1000 + idx}`;
    const org = orgs[idx % 3];
    const from = current[content] ?? 'DRAFT';
    const options = NEXT[from];
    const at = ago(30 - i * 0.45);
    if (options.length && rand() < 0.85) {
      const to = pick(options);
      current[content] = to;
      transitions.push([org, content, from, to, true, at]);
    } else {
      const to = pick(STATES.filter((x) => x !== from && !NEXT[from].includes(x)));
      transitions.push([org, content, from, to, false, at]);
    }
  }
  await insert('state_transitions', ['org_id', 'content_id', 'from_state', 'to_state', 'valid', 'at'], transitions);

  const jobs = Array.from({ length: N }, (_, i) => [
    orgs[i % 3], `CNT-${1000 + (i % 15)}`, pick(PLATFORMS),
    pick(['published', 'published', 'published', 'failed', 'queued']), ago(between(0, 30)),
  ]);
  await insert('publish_jobs', ['org_id', 'content_id', 'platform', 'status', 'at'], jobs);

  const tests = Array.from({ length: N }, () => {
    const total = Math.round(between(20, 120));
    const failed = rand() < 0.7 ? 0 : Math.round(between(1, 6));
    return [pick(SUITES), total, total - failed, failed, Math.round(between(400, 9000)), ago(between(0, 30))];
  });
  await insert('test_runs', ['suite', 'total', 'passed', 'failed', 'duration_ms', 'run_at'], tests);

  const improvements = Array.from({ length: N }, (_, i) => {
    const [o, r, impact, priority] = OBS[i % OBS.length];
    return [`${o} (#${i + 1})`, r, impact, priority, pick(['open', 'planned', 'done'])];
  });
  await insert('improvements', ['observation', 'recommendation', 'impact', 'priority', 'status'], improvements);

  console.log('seeded');
};

run()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());