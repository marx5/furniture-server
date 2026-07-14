import { Model, DataTypes } from 'sequelize';

export default class ProductVariant extends Model {
  static initModel(sequelize) {
    ProductVariant.init(
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        product_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        name: {
          type: DataTypes.STRING(80),
          allowNull: false,
        },
        value: {
          type: DataTypes.STRING(80),
          allowNull: false,
        },
        price_delta: {
          type: DataTypes.DECIMAL(14, 2),
          allowNull: false,
          defaultValue: 0,
        },
        stock_quantity: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        sku: {
          type: DataTypes.STRING(80),
          allowNull: true,
        },
      },
      {
        sequelize,
        modelName: 'ProductVariant',
        tableName: 'product_variants',
        timestamps: true,
        paranoid: true,
        underscored: true,
      }
    );
  }

  static associate(models) {
    ProductVariant.belongsTo(models.Product, { foreignKey: 'product_id', as: 'product' });
  }
}
