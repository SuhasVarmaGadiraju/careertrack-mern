/**
 * Health check controller.
 * Returns basic service status for verifying backend availability.
 */
export const getHealthStatus = (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'CareerTrack API',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  });
};
