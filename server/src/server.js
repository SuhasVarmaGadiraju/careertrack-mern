import 'dotenv/config';
import app from './app.js';
import { validateEnv } from './config/env.js';
import connectDB, { disconnectDB } from './config/db.js';

let server;
let isShuttingDown = false;

const shutdown = async (signal, exitCode = 0) => {
  if (isShuttingDown) {
    return;
  }
  isShuttingDown = true;
  console.log(`Received ${signal}. Starting graceful shutdown...`);

  const forceExitTimer = setTimeout(() => {
    console.error('Graceful shutdown timed out. Forcing exit.');
    process.exit(1);
  }, 10000);
  forceExitTimer.unref();

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
      console.log('HTTP server closed.');
    }

    await disconnectDB();
    console.log('MongoDB connection closed.');
    clearTimeout(forceExitTimer);
    process.exit(exitCode);
  } catch (err) {
    console.error('Error during graceful shutdown:', err.message);
    clearTimeout(forceExitTimer);
    process.exit(1);
  }
};

const startServer = async () => {
  try {
    const { port } = validateEnv();
    await connectDB();

    server = app.listen(port, () => {
      console.log(`CareerTrack server listening on port ${port}`);
    });
  } catch (err) {
    console.error('Failed to start CareerTrack server:', err.message);
    await disconnectDB().catch(() => {});
    process.exit(1);
  }
};

process.on('SIGINT', () => shutdown('SIGINT', 0));
process.on('SIGTERM', () => shutdown('SIGTERM', 0));
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Promise Rejection:', reason instanceof Error ? reason.message : reason);
  shutdown('unhandledRejection', 1);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.message);
  shutdown('uncaughtException', 1);
});

startServer();
