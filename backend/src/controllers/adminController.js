import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { idParam, oneOf } from '../utils/check.js';
import { listByOrg, updateRole } from '../models/userModel.js';

export const ROLES = ['admin', 'editor', 'viewer'];

export const listUsers = asyncHandler(async (req, res) => {
  if (req.query.role) oneOf(req.query.role, ROLES, 'role');
  res.json(await listByOrg(req.user.orgId, req.query));
});

export const patchUser = asyncHandler(async (req, res) => {
  const id = idParam(req.params.id);
  const role = oneOf(req.body.role, ROLES, 'role');
  if (id === req.user.id) throw new AppError(400, 'You cannot change your own role');
  const user = await updateRole(req.user.orgId, id, role);
  if (!user) throw new AppError(404, 'User not found');
  res.json({ user });
});
