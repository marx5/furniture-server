import { Sequelize } from 'sequelize';
import { config } from '../config.js';

const sequelize = new Sequelize(config.db.database, config.db.user, config.db.password, {
  host: config.db.host,
  port: config.db.port || 3306,
  dialect: 'mysql',
  logging: config.nodeEnv === 'development' ? (msg) => console.log(`[Sequelize] ${msg}`) : false,
  pool: { max: 10, min: 2, acquire: 30000, idle: 10000 },
});

export default sequelize;
export { sequelize };
