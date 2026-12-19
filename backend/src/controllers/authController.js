import { asyncHandler } from '../utils/asyncHandler.js';
import { validateEmail, validatePassword, validateOrgName } from '../utils/validate.js';
import { AppError } from '../utils/AppError.js';
import * as auth from '../services/authService.js';
import { findById, toPublic } from '../models/userModel.js';

export const register = asyncHandler(async (req, res) => {
  const email = validateEmail(req.body.email);
  const password = validatePassword(req.body.password);
  const orgName = validateOrgName(req.body.orgName);
  res.status(201).json(await auth.register({ email, password, orgName }));
});

export const login = asyncHandler(async (req, res) => {
  const email = validateEmail(req.body.email);
  const password = String(req.body.password ?? '');
  if (!password) throw new AppError(400, 'Password is required');
  res.json(await auth.login({ email, password }));
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: toPublic(await findById(req.user.id)) });
});