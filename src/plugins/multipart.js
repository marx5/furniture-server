import fp from 'fastify-plugin';
import multipart from '@fastify/multipart';

async function multipartPlugin(fastify, opts) {
  try {
    await fastify.register(multipart, {
      limits: {
        fieldNameSize: 100,
        fieldSize: 100,
        fields: 10,
        fileSize: 5_242_880, // 5MB max
        files: 1,
      },
    });
  } catch (err) {
    fastify.log.error('Failed to register multipart plugin:', err);
  }
}

export default fp(multipartPlugin);
