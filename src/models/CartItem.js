import { Model, DataTypes } from 'sequelize';

export default class CartItem extends Model {
  static initModel(sequelize) {
    CartItem.init(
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
        product_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        variant_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        quantity: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 1,
        },
      },
      {
        sequelize,
        modelName: 'CartItem',
        tableName: 'cart_items',
        timestamps: true,
        paranoid: true,
        underscored: true,
      }
    );
  }

  static associate(models) {
    CartItem.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
    CartItem.belongsTo(models.Product, { foreignKey: 'product_id', as: 'product' });
    CartItem.belongsTo(models.ProductVariant, { foreignKey: 'variant_id', as: 'variant' });
  }
}
