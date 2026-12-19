import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const notFound = (req, res, next) => next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' });
  }
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  const message = status >= 500 && env.nodeEnv === 'production' ? 'Internal server error' : err.message;
  res.status(status).json({ error: message });
};