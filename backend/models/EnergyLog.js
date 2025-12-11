// backend/models/EnergyLog.js
module.exports = (sequelize, DataTypes) => {
    const EnergyLog = sequelize.define(
      'EnergyLog',
      {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        deviceId: { type: DataTypes.INTEGER, allowNull: false },
        // kWh 사용량
        amount: { type: DataTypes.FLOAT, allowNull: false },
        loggedAt: { type: DataTypes.DATE, allowNull: false }
      },
      {
        tableName: 'energy_logs',
        timestamps: true,
      }
    );
    return EnergyLog;
  };
  