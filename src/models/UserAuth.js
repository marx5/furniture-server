import { Model, DataTypes } from 'sequelize';

export default class UserAuth extends Model {
  static initModel(sequelize) {
    UserAuth.init(
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        user_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        provider: {
          type: DataTypes.STRING(30),
          allowNull: false,
          defaultValue: 'local', // 'local', 'google', etc.
        },
        identifier: {
          type: DataTypes.STRING(160),
          allowNull: false, // email for local, sub for google
        },
        password_hash: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
      },
      {
        sequelize,
        modelName: 'UserAuth',
        tableName: 'user_auths',
        timestamps: true,
        paranoid: true, // Soft deletes
        underscored: true,
        indexes: [
          {
            unique: true,
            fields: ['provider', 'identifier'],
          },
        ],
      }
    );
  }

  static associate(models) {
    UserAuth.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  }
}
