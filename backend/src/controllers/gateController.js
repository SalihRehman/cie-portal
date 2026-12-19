import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { GATE_RULES, STAGES, STAGE_SLUGS } from '../utils/domain.js';
import { check } from '../services/gateService.js';
import * as gates from '../models/gateModel.js';

const resolveStage = (param) => {
  if (STAGES.includes(param)) return param;
  if (STAGE_SLUGS[param]) return STAGE_SLUGS[param];
  throw new AppError(404, 'Unknown gate stage');
};

const toValues = (rows) => Object.fromEntries(rows.map((r) => [r.metric, r.value]));

const statusOf = (stage, values) =>
  Object.keys(values).length ? (check(stage, values).passed ? 'passing' : 'failing') : 'no_data';

const parseValues = (stage, raw) => {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) throw new AppError(400, 'values must be an object');
  const out = {};
  for (const { metric } of GATE_RULES[stage]) {
    const v = raw[metric];
    const n = Number(v);
    if (v === '' || v == null || !Number.isFinite(n) || n < 0 || n > 1e8) {
      throw new AppError(400, `${metric} must be a number between 0 and 100000000`);
    }
    out[metric] = n;
  }
  return out;
};

export const overview = asyncHandler(async (req, res) => {
  const orgId = req.user.orgId;
  const [metrics, runs] = await Promise.all([gates.latestMetricsAll(orgId), gates.latestRuns(orgId)]);
  const data = STAGES.map((stage) => {
    const values = toValues(metrics.filter((m) => m.stage === stage));
    return {
      stage,
      metrics: values,
      status: statusOf(stage, values),
      latest_run: runs.find((r) => r.stage === stage) ?? null,
    };
  });
  res.json({ data });
});

export const detail = asyncHandler(async (req, res) => {
  const stage = resolveStage(req.params.stage);
  const [metrics, runs] = await Promise.all([
    gates.latestMetrics(req.user.orgId, stage),
    gates.recentRuns(req.user.orgId, stage),
  ]);
  res.json({ stage, rules: GATE_RULES[stage], status: statusOf(stage, toValues(metrics)), metrics, runs });
});

export const evaluate = asyncHandler(async (req, res) => {
  const stage = resolveStage(req.params.stage);
  const values =
    req.body.values === undefined
      ? toValues(await gates.latestMetrics(req.user.orgId, stage))
      : parseValues(stage, req.body.values);
  const { passed, results, failures } = check(stage, values);
  const run = await gates.recordRun(req.user.orgId, stage, passed, failures);
  res.json({ stage, passed, results, failures, run });
});