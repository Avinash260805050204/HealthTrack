import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

export const notFoundHandler = (req, res) => {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: `Route ${req.method} ${req.originalUrl} was not found.`,
  });
};

export const errorHandler = (err, _req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'INVALID_JSON',
      message: 'Malformed JSON request payload.',
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.code,
      message: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  // PostgreSQL constraint violations
  if (err?.code === '23514' || err?.code === '22P02') {
    return res.status(400).json({
      error: 'DATABASE_CONSTRAINT_ERROR',
      message: 'Input violates database validation rules.',
    });
  }

  console.error('Unhandled API error:', err);
  return res.status(500).json({
    error: 'INTERNAL_SERVER_ERROR',
    message: 'An unexpected server error occurred.',
    ...(env.nodeEnv === 'development' ? { detail: err.message } : {}),
  });
};
