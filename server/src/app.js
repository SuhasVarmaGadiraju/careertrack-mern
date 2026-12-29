import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import healthRoutes from './routes/healthRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import AppError from './utils/AppError.js';

const app = express();

const getAllowedOrigins = () => {
  const configured = process.env.CLIENT_URL || 'http://localhost:5173';
  return configured
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

// Security headers & framework hiding
app.disable('x-powered-by');
app.use(helmet());

// Controlled CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = getAllowedOrigins();
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new AppError('Origin not allowed by CORS policy', 403));
    },
  })
);

// Body parsing with size limit
app.use(express.json({ limit: '100kb' }));

// API routes
app.use('/api/health', healthRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
