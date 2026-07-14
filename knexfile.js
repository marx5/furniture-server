import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

const ssl = process.env.DB_SSL === 'true'
  ? { rejectUnauthorized: false }
  : false;

/** @type {import('knex').Knex.Config} */
export default {
  client: 'pg',
  version: '15',
  migrations: {
    directory: resolve(__dirname, 'src/db/migrations'),
    extension: 'js',
  },
  seeds: {
    directory: resolve(__dirname, 'src/db/seeds'),
    extension: 'js',
  },
  connection: {
    host: process.env.DB_HOST || 'postgres',
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || 'furniture',
    password: process.env.DB_PASSWORD || 'furniture',
    database: process.env.DB_NAME || 'furniture',
    ssl,
    pool: { min: 2, max: 10 },
  },
  // Keep raw SQL readable in logs only in dev
  debug: process.env.NODE_ENV === 'development',
};
