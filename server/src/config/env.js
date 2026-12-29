/**
 * Validates required and optional environment variables at server startup.
 * Never logs or exposes sensitive values such as MONGODB_URI.
 */
export const validateEnv = () => {
  const errors = [];

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri || typeof mongoUri !== 'string' || !mongoUri.trim()) {
    errors.push('MONGODB_URI is required (set in server/.env)');
  } else if (!/^mongodb(\+srv)?:\/\//.test(mongoUri.trim())) {
    errors.push('MONGODB_URI must start with "mongodb://" or "mongodb+srv://"');
  }

  if (process.env.PORT !== undefined && process.env.PORT !== '') {
    const port = Number(process.env.PORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      errors.push('PORT must be an integer between 1 and 65535');
    }
  }

  if (errors.length > 0) {
    const error = new Error(`Environment configuration error: ${errors.join('; ')}`);
    error.name = 'EnvValidationError';
    throw error;
  }

  return {
    port: Number(process.env.PORT) || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  };
};
