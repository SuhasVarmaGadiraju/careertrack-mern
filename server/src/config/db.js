import mongoose from 'mongoose';

const MONGOOSE_OPTIONS = {
  serverSelectionTimeoutMS: 15000,
  connectTimeoutMS: 15000,
  socketTimeoutMS: 45000,
};

/**
 * Connects to MongoDB using the MONGODB_URI environment variable (or an explicit override for tests).
 * Supports both local MongoDB instances and MongoDB Atlas clusters.
 * Never logs connection strings or credentials.
 */
const connectDB = async (uriOverride) => {
  const mongoUri = uriOverride || process.env.MONGODB_URI;

  if (!mongoUri || typeof mongoUri !== 'string' || !mongoUri.trim()) {
    throw new Error('MONGODB_URI environment variable is not defined');
  }

  const conn = await mongoose.connect(mongoUri.trim(), MONGOOSE_OPTIONS);
  console.log(`MongoDB connected (host: ${conn.connection.host}, db: ${conn.connection.name})`);
  return conn;
};

/**
 * Gracefully closes the active MongoDB connection if open.
 */
export const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
};

export default connectDB;
