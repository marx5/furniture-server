import { Model, DataTypes } from 'sequelize';

export default class AuditLog extends Model {
  static initModel(sequelize) {
    AuditLog.init(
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
        action: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        entity: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        entity_id: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        actor_role: {
          type: DataTypes.STRING(20),
          allowNull: true,
        },
        ip: {
          type: DataTypes.STRING(64),
          allowNull: true,
        },
        user_agent: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        meta: {
          type: DataTypes.JSON,
          allowNull: true,
        },
      },
      {
        sequelize,
        modelName: 'AuditLog',
        tableName: 'audit_logs',
        timestamps: true,
        updatedAt: false, // Audit logs are insert-only
        underscored: true,
      }
    );
  }

  static associate(models) {
    // No associations
  }
}
