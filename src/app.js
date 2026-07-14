import Fastify from 'fastify';
import { config } from './config.js';
import { ok } from './lib/response.js';
import apiV1 from './routes/v1.js';

// Custom Plugins
import securityPlugin from './plugins/security.js';
import authPlugin from './plugins/auth.js';
import publicStaticPlugin from './plugins/static.js';
import multipartPlugin from './plugins/multipart.js';

export async function buildApp() {
  const fastify = Fastify({
    logger: {
      level: config.nodeEnv === 'production' ? 'warn' : 'info',
      transport: config.nodeEnv === 'production' ? undefined : {
        target: 'pino-pretty',
        options: {
          translateTime: 'HH:MM:ss Z',
          ignore: 'pid,hostname',
          colorize: true,
        },
      },
    },
    bodyLimit: 1_048_576,
    trustProxy: true,
  });

  fastify.config = config;

  // ---- Register Custom Plugins ----
  await fastify.register(securityPlugin);
  await fastify.register(authPlugin);
  await fastify.register(publicStaticPlugin);
  await fastify.register(multipartPlugin);

  // ---- Routes ----
  fastify.get('/api/health', async () => ok({ status: 'ok', ts: Date.now() }));
  await fastify.register(apiV1, { prefix: '/api/v1' });

  // ---- Error handler ----
  fastify.setErrorHandler((error, request, reply) => {
    const status = error.statusCode || 500;
    if (status >= 500) request.log.error(error);
    reply.code(status).send({ success: false, message: status >= 500 ? 'Lỗi máy chủ, thử lại sau.' : error.message, errors: error.errors });
  });

  return fastify;
}
