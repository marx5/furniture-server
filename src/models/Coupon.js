import { Model, DataTypes } from 'sequelize';

export default class Coupon extends Model {
  static initModel(sequelize) {
    Coupon.init(
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        code: {
          type: DataTypes.STRING(40),
          allowNull: false,
          unique: true,
        },
        type: {
          type: DataTypes.STRING(20),
          allowNull: false,
        },
        value: {
          type: DataTypes.DECIMAL(12, 2),
          allowNull: false,
        },
        min_subtotal: {
          type: DataTypes.DECIMAL(12, 2),
          allowNull: false,
          defaultValue: 0,
        },
        max_uses: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        used_count: {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0,
        },
        is_active: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        starts_at: {
          type: DataTypes.DATE,
          allowNull: false,
        },
        ends_at: {
          type: DataTypes.DATE,
          allowNull: false,
        },
      },
      {
        sequelize,
        modelName: 'Coupon',
        tableName: 'coupons',
        timestamps: true,
        paranoid: true,
        underscored: true,
      }
    );
  }

  static associate(models) {
    Coupon.hasMany(models.Order, { foreignKey: 'coupon_id', as: 'orders' });
  }
}
