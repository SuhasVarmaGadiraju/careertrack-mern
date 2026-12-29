/**
 * Handles requests to undefined routes by forwarding a 404 error.
 */
export const notFoundHandler = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Centralized Express error-handling middleware.
 * Formats errors into a consistent JSON response structure.
 */
export const errorHandler = (err, req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(err.errors ? { errors: err.errors } : {}),
    ...(!isProduction && err.stack ? { stack: err.stack } : {}),
  });
};
