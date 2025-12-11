// backend/models/Sensor.js
module.exports = (sequelize, DataTypes) => {
    const Sensor = sequelize.define(
      'Sensor',
      {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        type: { type: DataTypes.STRING(50), allowNull: false }, // temperature, humidity, motion 등
        value: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },
        unit: { type: DataTypes.STRING(10), allowNull: false }, // °C, %, etc.
        deviceId: { type: DataTypes.INTEGER, allowNull: false }
      },
      {
        tableName: 'sensors',
        timestamps: true,
      }
    );
    return Sensor;
  };
  