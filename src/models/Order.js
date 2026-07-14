import { Model, DataTypes } from 'sequelize';

export default class Order extends Model {
  static initModel(sequelize) {
    Order.init(
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        user_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        session_id: {
          type: DataTypes.STRING(64),
          allowNull: true,
        },
        is_guest: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        order_number: {
          type: DataTypes.STRING(40),
          allowNull: false,
          unique: true,
        },
        coupon_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        subtotal: {
          type: DataTypes.DECIMAL(14, 2),
          allowNull: false,
          defaultValue: 0,
        },
        discount: {
          type: DataTypes.DECIMAL(14, 2),
          allowNull: false,
          defaultValue: 0,
        },
        shipping_fee: {
          type: DataTypes.DECIMAL(14, 2),
          allowNull: false,
          defaultValue: 0,
        },
        total: {
          type: DataTypes.DECIMAL(14, 2),
          allowNull: false,
          defaultValue: 0,
        },
        status: {
          type: DataTypes.STRING(20),
          allowNull: false,
          defaultValue: 'pending',
        },
        payment_method: {
          type: DataTypes.STRING(20),
          allowNull: false,
          defaultValue: 'cod',
        },
        payment_status: {
          type: DataTypes.STRING(20),
          allowNull: false,
          defaultValue: 'unpaid',
        },
        shipping_address_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
      },
      {
        sequelize,
        modelName: 'Order',
        tableName: 'orders',
        timestamps: true,
        paranoid: true,
        underscored: true,
      }
    );
  }

  static associate(models) {
    Order.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    Order.belongsTo(models.Coupon, { foreignKey: 'coupon_id', as: 'coupon' });
    Order.belongsTo(models.ShippingAddress, { foreignKey: 'shipping_address_id', as: 'shippingAddress' });
    Order.hasMany(models.OrderItem, { foreignKey: 'order_id', as: 'items' });
  }
}
