import { AppError } from './AppError.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateEmail = (v) => {
  const email = String(v ?? '').trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 255) throw new AppError(400, 'Valid email is required');
  return email;
};

export const validatePassword = (v) => {
  const p = String(v ?? '');
  if (p.length < 8 || p.length > 72 || !/[a-z]/.test(p) || !/[A-Z]/.test(p) || !/\d/.test(p)) {
    throw new AppError(400, 'Password must be 8-72 chars with upper, lower and a number');
  }
  return p;
};

export const validateOrgName = (v) => {
  const name = String(v ?? '').trim();
  if (name.length < 2 || name.length > 120) throw new AppError(400, 'Organization name must be 2-120 characters');
  return name;
};