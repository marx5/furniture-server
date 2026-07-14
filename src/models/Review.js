import { Model, DataTypes } from 'sequelize';

export default class Review extends Model {
  static initModel(sequelize) {
    Review.init(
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
        user_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        rating: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 5,
        },
        title: {
          type: DataTypes.STRING(160),
          allowNull: true,
        },
        comment: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        is_approved: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        },
      },
      {
        sequelize,
        modelName: 'Review',
        tableName: 'reviews',
        timestamps: true,
        paranoid: true,
        underscored: true,
      }
    );
  }

  static associate(models) {
    Review.belongsTo(models.Product, { foreignKey: 'product_id', as: 'product' });
    Review.belongsTo(models.User, { foreignKey: 'user_id', as: 'user' });
  }
}
