import mongoose from 'mongoose';

/**
 * Connects to MongoDB using the MONGODB_URI environment variable.
 * Supports both local MongoDB instances and MongoDB Atlas clusters.
 * Will be invoked during server startup in Phase 2.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI environment variable is not defined');
  }

  const conn = await mongoose.connect(mongoUri);
  return conn;
};

export default connectDB;
