import mongoose from 'mongoose';

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Health check controller.
 * Returns basic service and database connection status.
 */
export const getHealthStatus = (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'CareerTrack API',
    environment: process.env.NODE_ENV || 'development',
    database: DB_STATES[mongoose.connection.readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
};
