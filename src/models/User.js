import { Model, DataTypes } from 'sequelize';

export default class User extends Model {
  static initModel(sequelize) {
    User.init(
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        full_name: {
          type: DataTypes.STRING(160),
          allowNull: true,
        },
        phone: {
          type: DataTypes.STRING(24),
          allowNull: true,
        },
        avatar: {
          type: DataTypes.STRING(512),
          allowNull: true,
        },
        role: {
          type: DataTypes.STRING(20),
          allowNull: false,
          defaultValue: 'customer',
        },
        is_active: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
      },
      {
        sequelize,
        modelName: 'User',
        tableName: 'users',
        timestamps: true,
        paranoid: true, // Soft deletes
        underscored: true,
      }
    );
  }

  static associate(models) {
    User.hasMany(models.UserAuth, { foreignKey: 'user_id', as: 'auths' });
    User.hasMany(models.CartItem, { foreignKey: 'user_id', as: 'cartItems' });
    User.hasMany(models.Order, { foreignKey: 'user_id', as: 'orders' });
    User.hasMany(models.Wishlist, { foreignKey: 'user_id', as: 'wishlist' });
    User.hasMany(models.Review, { foreignKey: 'user_id', as: 'reviews' });
    User.hasMany(models.ShippingAddress, { foreignKey: 'user_id', as: 'addresses' });
  }
}
