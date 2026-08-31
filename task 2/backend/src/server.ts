import createApp from './app';
import { connectDB } from './config/db';
import { ENV } from './config/env';
import { seedDatabase } from './scripts/seed';
import { User } from './models/User';

const startServer = async () => {
  try {
    console.log('🚀 Starting Event Registration Platform Backend...');
    
    // Connect to Database
    await connectDB();

    // Check if initial seed is needed
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('🌱 Empty database detected. Running automatic initial database seed...');
      await seedDatabase(false);
    }

    const app = createApp();

    const server = app.listen(ENV.PORT, () => {
      console.log(`=======================================================`);
      console.log(`✅ Event Registration Backend running on port ${ENV.PORT}`);
      console.log(`📡 Base API URL: http://localhost:${ENV.PORT}/api`);
      console.log(`🏥 Healthcheck:  http://localhost:${ENV.PORT}/api/health`);
      console.log(`=======================================================`);
    });

    const shutdown = async () => {
      console.log('\n🛑 Gracefully shutting down server...');
      server.close(() => {
        console.log('HTTP server closed');
        process.exit(0);
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (error) {
    console.error('❌ Failed to start backend server:', error);
    process.exit(1);
  }
};

startServer();
