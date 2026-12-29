import AppError from '../utils/AppError.js';
import {
  isValidObjectId,
  validateApplicationQuery,
  validateCreateApplication,
  validateUpdateApplication,
} from '../validators/applicationValidator.js';

export const validateIdParam = (req, res, next) => {
  if (!isValidObjectId(req.params.id)) {
    return next(new AppError('Invalid application ID format', 400));
  }
  return next();
};

export const validateCreateBody = (req, res, next) => {
  const { errors, sanitizedData } = validateCreateApplication(req.body);
  if (errors.length > 0) {
    return next(new AppError('Validation failed', 400, errors));
  }
  req.validatedBody = sanitizedData;
  return next();
};

export const validateUpdateBody = (req, res, next) => {
  const { errors, sanitizedData } = validateUpdateApplication(req.body);
  if (errors.length > 0) {
    return next(new AppError('Validation failed', 400, errors));
  }
  req.validatedBody = sanitizedData;
  return next();
};

export const validateListQuery = (req, res, next) => {
  const { errors, sanitizedQuery } = validateApplicationQuery(req.query);
  if (errors.length > 0) {
    return next(new AppError('Invalid query parameters', 400, errors));
  }
  req.validatedQuery = sanitizedQuery;
  return next();
};
