import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { contentId, idParam, oneOf } from '../utils/check.js';
import { DEFECT_STATUSES, SEVERITIES, STAGES, TAXONOMY } from '../utils/domain.js';
import * as defects from '../models/defectModel.js';

export const taxonomy = (req, res) => res.json({ taxonomy: TAXONOMY, stages: STAGES, severities: SEVERITIES, statuses: DEFECT_STATUSES });

export const list = asyncHandler(async (req, res) => {
  res.json(await defects.list(req.user.orgId, req.query));
});

export const get = asyncHandler(async (req, res) => {
  const defect = await defects.findById(req.user.orgId, idParam(req.params.id));
  if (!defect) throw new AppError(404, 'Defect not found');
  res.json({ defect });
});

export const create = asyncHandler(async (req, res) => {
  const b = req.body;
  const category = oneOf(b.category, Object.keys(TAXONOMY), 'category');
  const data = {
    category,
    code: oneOf(b.code, TAXONOMY[category], 'code'),
    stage: oneOf(b.stage, STAGES, 'stage'),
    severity: oneOf(b.severity, SEVERITIES, 'severity'),
    content_id: contentId(b.content_id),
  };
  res.status(201).json({ defect: await defects.create(req.user.orgId, data) });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const id = idParam(req.params.id);
  const status = oneOf(req.body.status, DEFECT_STATUSES, 'status');
  const defect = await defects.updateStatus(req.user.orgId, id, status);
  if (!defect) throw new AppError(404, 'Defect not found');
  res.json({ defect });
});