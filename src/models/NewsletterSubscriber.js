import { Model, DataTypes } from 'sequelize';

export default class NewsletterSubscriber extends Model {
  static initModel(sequelize) {
    NewsletterSubscriber.init(
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        email: {
          type: DataTypes.STRING(160),
          allowNull: false,
          unique: true,
        },
        is_active: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
      },
      {
        sequelize,
        modelName: 'NewsletterSubscriber',
        tableName: 'newsletter_subscribers',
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
