import { Model, DataTypes } from 'sequelize';

export default class Product extends Model {
  static initModel(sequelize) {
    Product.init(
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        category_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        brand_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        name: {
          type: DataTypes.STRING(200),
          allowNull: false,
        },
        slug: {
          type: DataTypes.STRING(220),
          allowNull: false,
          unique: true,
        },
        description: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        price: {
          type: DataTypes.DECIMAL(14, 2),
          allowNull: false,
          defaultValue: 0,
        },
        sale_price: {
          type: DataTypes.DECIMAL(14, 2),
          allowNull: true,
        },
        cost_price: {
          type: DataTypes.DECIMAL(14, 2),
          allowNull: true,
        },
        sku: {
          type: DataTypes.STRING(80),
          allowNull: true,
          unique: true,
        },
        stock_quantity: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        thumbnail: {
          type: DataTypes.STRING(512),
          allowNull: true,
        },
        avg_rating: {
          type: DataTypes.DECIMAL(3, 2),
          allowNull: false,
          defaultValue: 0,
        },
        review_count: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        sales_count: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        is_active: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        is_featured: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
        weight_kg: {
          type: DataTypes.DECIMAL(8, 2),
          allowNull: true,
        },
        published_at: {
          type: DataTypes.DATE,
          allowNull: true,
        },
      },
      {
        sequelize,
        modelName: 'Product',
        tableName: 'products',
        timestamps: true,
        paranoid: true,
        underscored: true,
      }
    );
  }

  static associate(models) {
    Product.belongsTo(models.Category, { foreignKey: 'category_id', as: 'category' });
    Product.belongsTo(models.Brand, { foreignKey: 'brand_id', as: 'brand' });
    Product.hasMany(models.ProductImage, { foreignKey: 'product_id', as: 'images' });
    Product.hasMany(models.ProductVariant, { foreignKey: 'product_id', as: 'variants' });
    Product.hasMany(models.ProductAttribute, { foreignKey: 'product_id', as: 'attributes' });
    Product.hasMany(models.Review, { foreignKey: 'product_id', as: 'reviews' });
    Product.hasMany(models.CartItem, { foreignKey: 'product_id', as: 'cartItems' });
  }
}
