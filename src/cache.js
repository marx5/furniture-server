import Redis from 'ioredis';
import { config } from './config.js';

// Hard timeout: a stalled Redis must NEVER block the request loop.
const OP_TIMEOUT = 800;
function withTimeout(promise, label) {
  return Promise.race([
    promise,
    new Promise((_, rej) => setTimeout(() => rej(new Error('redis ' + label + ' timeout')), OP_TIMEOUT)),
  ]);
}

const redis = new Redis({
  host: config.redis.host,
  port: config.redis.port,
  password: config.redis.password || undefined,
  lazyConnect: true,
  enableOfflineQueue: false,
  maxRetriesPerRequest: 1,
  commandTimeout: OP_TIMEOUT,
});

// If the connection ever errors, disable caching entirely until a fresh connect.
let connected = false;
redis.on('error', () => {
  connected = false;
});
redis.on('ready', () => {
  connected = true;
});

export async function initRedis() {
  await redis.connect();
  connected = true;
  console.log('[redis] connected');
}

// Cache is only used while we KNOW the connection is live.
function isReady() {
  return connected && redis.status === 'ready';
}

export async function getCache(key) {
  if (!isReady()) return null;
  try {
    const v = await withTimeout(redis.get(key), 'get');
    return v ? JSON.parse(v) : null;
  } catch {
    connected = false; // failed once -> stop using cache
    return null;
  }
}

export async function setCache(key, value, ttlSeconds = 60) {
  if (!isReady()) return;
  try {
    await withTimeout(redis.set(key, JSON.stringify(value), 'EX', ttlSeconds), 'set');
  } catch {
    connected = false;
  }
}

export async function delCache(key) {
  if (!isReady()) return;
  try {
    await withTimeout(redis.del(key), 'del');
  } catch {
    connected = false;
  }
}

export async function delCacheByPrefix(prefix) {
  if (!isReady()) return;
  try {
    let cursor = '0';
    do {
      const [next, keys] = await withTimeout(redis.scan(cursor, 'MATCH', `${prefix}*`, 'COUNT', 100), 'scan');
      cursor = next;
      if (keys.length) await withTimeout(redis.del(...keys), 'del');
    } while (cursor !== '0');
  } catch {
    connected = false;
  }
}

export { redis };
