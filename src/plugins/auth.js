import fp from 'fastify-plugin';
import cookie from '@fastify/cookie';
import jwt from '@fastify/jwt';
import { config } from '../config.js';

async function authPlugin(fastify, opts) {
  await fastify.register(cookie);
  await fastify.register(jwt, { secret: config.jwt.secret });
}

export default fp(authPlugin);
