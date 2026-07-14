export default {
  host: process.env.DB_HOST || 'mysql',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'furniture',
  password: process.env.DB_PASSWORD || 'furniture',
  database: process.env.DB_NAME || 'furniture',
  ssl: process.env.DB_SSL === 'true',
};
