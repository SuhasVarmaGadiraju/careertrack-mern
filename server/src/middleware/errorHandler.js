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
 * Maps JSON syntax errors, payload size limits, Mongoose errors, and AppErrors
 * into a consistent JSON response without leaking internals in production.
 */
export const errorHandler = (err, req, res, _next) => {
  const isProduction = process.env.NODE_ENV === 'production';

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors;

  // Malformed JSON body from express.json()
  if (err instanceof SyntaxError && err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON payload';
    errors = undefined;
  } else if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request payload too large';
    errors = undefined;
  } else if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid identifier or parameter format';
    errors = undefined;
  } else if (err.name === 'MongoServerSelectionError' || err.name === 'MongoNetworkError') {
    statusCode = 503;
    message = 'Database service unavailable';
    errors = undefined;
  }

  if (statusCode >= 500) {
    console.error(`[Error ${statusCode}]`, err.message);
    if (isProduction) {
      message = statusCode === 503 ? 'Database service unavailable' : 'Internal Server Error';
      errors = undefined;
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
    ...(!isProduction && statusCode >= 500 && err.stack ? { stack: err.stack } : {}),
  });
};
