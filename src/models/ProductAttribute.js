import { Model, DataTypes } from 'sequelize';

export default class ProductAttribute extends Model {
  static initModel(sequelize) {
    ProductAttribute.init(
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
          type: DataTypes.STRING(160),
          allowNull: false,
        },
      },
      {
        sequelize,
        modelName: 'ProductAttribute',
        tableName: 'product_attributes',
        timestamps: true,
        paranoid: true,
        underscored: true,
      }
    );
  }

  static associate(models) {
    ProductAttribute.belongsTo(models.Product, { foreignKey: 'product_id', as: 'product' });
  }
}
