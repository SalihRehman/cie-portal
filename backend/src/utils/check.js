import { AppError } from './AppError.js';

export const oneOf = (v, list, name) => {
  if (!list.includes(v)) throw new AppError(400, `${name} must be one of: ${list.join(', ')}`);
  return v;
};

export const text = (v, name, min, max) => {
  const s = String(v ?? '').trim();
  if (s.length < min || s.length > max) throw new AppError(400, `${name} must be ${min}-${max} characters`);
  return s;
};

export const contentId = (v) => {
  const s = String(v ?? '').trim();
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(s)) throw new AppError(400, 'content_id must be 1-40 letters, numbers, - or _');
  return s;
};

export const idParam = (v) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1 || n > 2147483647) throw new AppError(404, 'Not found');
  return n;
};