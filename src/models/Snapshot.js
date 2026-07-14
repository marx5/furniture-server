import { Model, DataTypes } from 'sequelize';

export default class Snapshot extends Model {
  static initModel(sequelize) {
    Snapshot.init(
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        entity: {
          type: DataTypes.STRING(40),
          allowNull: false,
        },
        entity_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        data: {
          type: DataTypes.JSON,
          allowNull: false,
        },
        actor_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        action: {
          type: DataTypes.STRING(20),
          allowNull: false,
        },
      },
      {
        sequelize,
        modelName: 'Snapshot',
        tableName: 'snapshots',
        timestamps: true,
        updatedAt: false, // Snapshots are insert-only
        underscored: true,
      }
    );
  }

  static associate(models) {
    // No associations
  }
}
