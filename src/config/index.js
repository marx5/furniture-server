import db from './db.js';
import redis from './redis.js';
import jwt from './jwt.js';
import google from './google.js';
import app from './app.js';

export const config = {
  ...app,
  db,
  redis,
  jwt,
  google,
};

export const isProduction = config.nodeEnv === 'production';
