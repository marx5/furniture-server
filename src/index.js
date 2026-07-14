import { buildApp } from './app.js';
import { initRedis, redis } from './cache.js';
import { sequelize } from './models/index.js';
import { config } from './config.js';

async function start() {
  const app = await buildApp();

  try {
    // 1. Verify Redis Connection
    await initRedis();
    app.log.info('Redis connection verified.');

    // 2. Verify Database Connection & Sync
    await sequelize.authenticate();
    app.log.info('Database connection verified.');
    
    // Auto-sync database schemas
    await sequelize.sync({ alter: true });
    app.log.info('Database models synced.');

    // 3. Start listening
    await app.listen({ port: config.port, host: config.host });
    app.log.info(`Server on ${config.host}:${config.port}`);
  } catch (err) {
    app.log.error('Startup failed due to connection error:', err);
    console.error('CRITICAL STARTUP ERROR:', err);
    process.exit(1);
  }

  // Graceful Shutdown
  const shutdown = async (signal) => {
    app.log.info(`Received ${signal}. Shutting down gracefully...`);
    try {
      await app.close();
      app.log.info('Fastify server closed.');

      await redis.quit();
      app.log.info('Redis connection closed.');

      await sequelize.close();
      app.log.info('Database connection closed.');

      process.exit(0);
    } catch (err) {
      app.log.error('Error during graceful shutdown:', err);
      process.exit(1);
    }
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start();
