import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { contentId, oneOf } from '../utils/check.js';
import { STATES, STATE_NEXT } from '../utils/domain.js';
import * as states from '../models/stateModel.js';

export const validate = asyncHandler(async (req, res) => {
  const id = contentId(req.body.content_id);
  const from = oneOf(req.body.from_state, STATES, 'from_state');
  const to = oneOf(req.body.to_state, STATES, 'to_state');
  const valid = STATE_NEXT[from].includes(to);
  const transition = await states.record(req.user.orgId, id, from, to, valid);
  res.json({ valid, allowed: STATE_NEXT[from], transition });
});

export const history = asyncHandler(async (req, res) => {
  const id = contentId(req.params.id);
  const rows = await states.history(req.user.orgId, id);
  if (!rows.length) throw new AppError(404, 'No history for this content');
  const lastValid = [...rows].reverse().find((r) => r.valid);
  res.json({ content_id: id, current: lastValid ? lastValid.to_state : null, data: rows });
});