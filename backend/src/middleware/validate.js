import { ValidationError } from '../utils/errors.js';

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || source,
      message: issue.message,
    }));
    return next(new ValidationError(details[0]?.message || 'Validation failed.', details));
  }

  if (source === 'body') {
    req.validatedBody = result.data;
  } else if (source === 'query') {
    req.validatedQuery = result.data;
  } else if (source === 'params') {
    req.validatedParams = result.data;
  }
  return next();
};
