import { Model, DataTypes } from 'sequelize';

export default class Banner extends Model {
  static initModel(sequelize) {
    Banner.init(
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        title: {
          type: DataTypes.STRING(160),
          allowNull: true,
        },
        image: {
          type: DataTypes.STRING(512),
          allowNull: false,
        },
        link: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        position: {
          type: DataTypes.STRING(30),
          allowNull: false,
          defaultValue: 'home',
        },
        sort_order: {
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
        modelName: 'Banner',
        tableName: 'banners',
        timestamps: true,
        paranoid: true,
        underscored: true,
      }
    );
  }

  static associate(models) {
    // No associations
  }
}
