import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { oneOf } from '../utils/check.js';
import { METRICS, STAGES } from '../utils/domain.js';
import * as metrics from '../models/metricModel.js';

export const list = asyncHandler(async (req, res) => {
  res.json(await metrics.list(req.user.orgId, req.query));
});

export const create = asyncHandler(async (req, res) => {
  const stage = oneOf(req.body.stage, STAGES, 'stage');
  const metric = oneOf(req.body.metric, METRICS[stage], 'metric');
  const value = Number(req.body.value);
  if (req.body.value === '' || req.body.value == null || !Number.isFinite(value) || value < 0 || value > 1e8) {
    throw new AppError(400, 'value must be a number between 0 and 100000000');
  }
  res.status(201).json({ metric: await metrics.create(req.user.orgId, { stage, metric, value }) });
});