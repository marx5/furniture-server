import { Model, DataTypes } from 'sequelize';

export default class ShippingAddress extends Model {
  static initModel(sequelize) {
    ShippingAddress.init(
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
        full_name: {
          type: DataTypes.STRING(120),
          allowNull: false,
        },
        phone: {
          type: DataTypes.STRING(20),
          allowNull: false,
        },
        address_line: {
          type: DataTypes.STRING(255),
          allowNull: false,
        },
        ward: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        district: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        city: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        country: {
          type: DataTypes.STRING(60),
          allowNull: false,
          defaultValue: 'VN',
        },
        is_default: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
      },
      {
        sequelize,
        modelName: 'ShippingAddress',
        tableName: 'shipping_addresses',
        timestamps: true,
        paranoid: true,
        underscored: true,
      }
    );
  }

  static associate(models) {
    ShippingAddress.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  }
}
