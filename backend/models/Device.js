// backend/models/Device.js
module.exports = (sequelize, DataTypes) => {
    const Device = sequelize.define(
      'Device',
      {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        name: { type: DataTypes.STRING(100), allowNull: false },
        type: { type: DataTypes.STRING(50), allowNull: false }, // light, thermostat 등
        status: { type: DataTypes.STRING(20), defaultValue: 'off' }, // on/off
        roomId: { type: DataTypes.INTEGER, allowNull: false }
      },
      {
        tableName: 'devices',
        timestamps: true,
      }
    );
    return Device;
  };
  