// backend/models/Scene.js
module.exports = (sequelize, DataTypes) => {
    const Scene = sequelize.define(
      'Scene',
      {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        name: { type: DataTypes.STRING(100), allowNull: false },
        description: { type: DataTypes.STRING(255) },
        // 예: [{deviceId:1,status:'on'}, {deviceId:2,status:'off'}]
        configJson: { type: DataTypes.TEXT, allowNull: false },
        userId: { type: DataTypes.INTEGER, allowNull: false }
      },
      {
        tableName: 'scenes',
        timestamps: true,
      }
    );
    return Scene;
  };
  