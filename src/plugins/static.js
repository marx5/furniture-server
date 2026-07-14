import fp from 'fastify-plugin';
import staticPlugin from '@fastify/static';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const uploadsDir = fs.existsSync('/app/uploads')
  ? '/app/uploads'
  : path.resolve(process.cwd(), 'uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

async function publicStaticPlugin(fastify, opts) {
  try {
    await fastify.register(staticPlugin, {
      root: uploadsDir,
      prefix: '/uploads/',
      list: false,
    });
  } catch (err) {
    fastify.log.error('Failed to register static plugin:', err);
  }
}

export default fp(publicStaticPlugin);
