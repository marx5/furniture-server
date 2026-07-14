import { Model, DataTypes } from 'sequelize';

export default class ProductImage extends Model {
  static initModel(sequelize) {
    ProductImage.init(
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
        url: {
          type: DataTypes.STRING(512),
          allowNull: false,
        },
        alt: {
          type: DataTypes.STRING(160),
          allowNull: true,
        },
        sort_order: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
      },
      {
        sequelize,
        modelName: 'ProductImage',
        tableName: 'product_images',
        timestamps: true,
        paranoid: true,
        underscored: true,
      }
    );
  }

  static associate(models) {
    ProductImage.belongsTo(models.Product, { foreignKey: 'product_id', as: 'product' });
  }
}
