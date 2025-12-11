// backend/models/Schedule.js
module.exports = (sequelize, DataTypes) => {
    const Schedule = sequelize.define(
      'Schedule',
      {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        name: { type: DataTypes.STRING(100), allowNull: false },
        cron: { type: DataTypes.STRING(100), allowNull: false }, // 간단히 cron-like string
        action: { type: DataTypes.STRING(50), allowNull: false }, // turn_on, turn_off 등
        roomId: { type: DataTypes.INTEGER, allowNull: false },
        isActive: { type: DataTypes.BOOLEAN, defaultValue: true }
      },
      {
        tableName: 'schedules',
        timestamps: true,
      }
    );
    return Schedule;
  };
  