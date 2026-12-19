import { asyncHandler } from '../utils/asyncHandler.js';
import { oneOf, text } from '../utils/check.js';
import { IMPACTS, PRIORITIES } from '../utils/domain.js';
import * as improvements from '../models/improvementModel.js';

export const list = asyncHandler(async (req, res) => {
  res.json(await improvements.list(req.query));
});

export const create = asyncHandler(async (req, res) => {
  const b = req.body;
  const data = {
    observation: text(b.observation, 'observation', 5, 500),
    recommendation: text(b.recommendation, 'recommendation', 5, 500),
    impact: oneOf(b.impact, IMPACTS, 'impact'),
    priority: oneOf(b.priority, PRIORITIES, 'priority'),
  };
  res.status(201).json({ improvement: await improvements.create(data) });
});