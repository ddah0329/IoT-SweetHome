// backend/models/Rooms.js

module.exports = (sequelize, DataTypes) => {
    const Room = sequelize.define(
      'Room',
      {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        name: { type: DataTypes.STRING(50), allowNull: false },
        description: { type: DataTypes.STRING(255) },
        userId: { type: DataTypes.INTEGER, allowNull: false },
      },
      {
        tableName: 'rooms',
        timestamps: true,
      }
    );
    return Room;
  };
  