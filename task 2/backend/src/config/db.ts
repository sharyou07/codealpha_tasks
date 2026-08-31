import mongoose from 'mongoose';
import { ENV } from './env';

let mongoMemoryServer: any = null;

export const connectDB = async (): Promise<typeof mongoose> => {
  try {
    mongoose.set('strictQuery', true);
    
    // Attempt connecting to the provided MONGODB_URI with a 2-second timeout
    console.log(`[DB] Attempting connection to MongoDB at: ${ENV.MONGODB_URI}`);
    const conn = await mongoose.connect(ENV.MONGODB_URI, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log(`[DB] Connected successfully to MongoDB host: ${conn.connection.host}`);
    return conn;
  } catch (error: any) {
    console.warn(`[DB] Could not connect to external MongoDB: ${error.message}`);
    console.log(`[DB] Initializing embedded MongoDB engine (MongoMemoryServer) for zero-setup execution...`);

    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      mongoMemoryServer = await MongoMemoryServer.create();
      const memoryUri = mongoMemoryServer.getUri();
      console.log(`[DB] Embedded MongoDB running at: ${memoryUri}`);
      const conn = await mongoose.connect(memoryUri);
      console.log(`[DB] Connected successfully to Embedded MongoDB`);
      return conn;
    } catch (memError: any) {
      console.error('[DB] Failed to initialize embedded MongoDB:', memError);
      throw memError;
    }
  }
};

export const disconnectDB = async (): Promise<void> => {
  try {
    await mongoose.disconnect();
    if (mongoMemoryServer) {
      await mongoMemoryServer.stop();
    }
    console.log('[DB] Disconnected from MongoDB');
  } catch (error) {
    console.error('[DB] Error during disconnect:', error);
  }
};
