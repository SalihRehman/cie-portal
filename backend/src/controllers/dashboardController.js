import { asyncHandler } from '../utils/asyncHandler.js';
import { oneOf } from '../utils/check.js';
import { METRICS, STAGES } from '../utils/domain.js';
import { pageParams, paged } from '../utils/query.js';
import * as dash from '../models/dashboardModel.js';
import * as defects from '../models/defectModel.js';

export const PLATFORMS = ['linkedin', 'x', 'instagram', 'facebook'];
const DAYS = [7, 30, 90];

const days = (q) => (DAYS.includes(Number(q.days)) ? Number(q.days) : 30);
const optional = (v, list, name) => (v ? oneOf(String(v), list, name) : null);
const rate = (part, whole) => (whole ? part / whole : null);

export const publishingRate = asyncHandler(async (req, res) => {
  const platform = optional(req.query.platform, PLATFORMS, 'platform');
  const d = await dash.publishing(req.user.orgId, { days: days(req.query), platform });
  const withRate = (r) => ({ ...r, success_rate: rate(r.published, r.published + r.failed) });
  res.json({
    days: days(req.query),
    platform,
    platforms: PLATFORMS,
    overall: withRate(d.overall),
    by_platform: d.by_platform.map(withRate),
    daily: d.daily.map(withRate),
  });
});

export const testResults = asyncHandler(async (req, res) => {
  const p = pageParams(req.query);
  const n = days(req.query);
  const suite = req.query.suite ? String(req.query.suite).slice(0, 80) : null;
  const [{ summary, by_suite }, runs] = await Promise.all([
    dash.testSummary({ days: n }),
    dash.testRuns({ days: n, suite, size: p.size, offset: p.offset }),
  ]);
  res.json({
    days: n,
    summary: { ...summary, pass_rate: rate(summary.passed, summary.total) },
    by_suite: by_suite.map((s) => ({ ...s, pass_rate: rate(s.passed, s.total) })),
    ...paged(runs.rows, runs.total, p),
  });
});

export const defectSummary = asyncHandler(async (req, res) => {
  const stage = optional(req.query.stage, STAGES, 'stage');
  res.json({ days: days(req.query), stage, ...(await defects.summary(req.user.orgId, { days: days(req.query), stage })) });
});

export const metricTrend = asyncHandler(async (req, res) => {
  const stage = oneOf(req.query.stage, STAGES, 'stage');
  const metric = oneOf(req.query.metric, METRICS[stage], 'metric');
  res.json({ stage, metric, data: await dash.metricTrend(req.user.orgId, { days: days(req.query), stage, metric }) });
});

export const activity = asyncHandler(async (req, res) => {
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 15));
  res.json({ data: await dash.activity(req.user.orgId, limit) });
});
