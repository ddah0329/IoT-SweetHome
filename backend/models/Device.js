// backend/models/Device.js
module.exports = (sequelize, DataTypes) => {
    const Device = sequelize.define(
      'Device',
      {
        id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
        name: { type: DataTypes.STRING(100), allowNull: false },
        type: { type: DataTypes.STRING(50), allowNull: false },
        status: { type: DataTypes.STRING(20), defaultValue: 'off' }, // 'on' 또는 'off'
  
        // 소비 전력 (W) – 예: 60W 조명, 1000W 히터 등
        powerW: {
          type: DataTypes.FLOAT,
          allowNull: false,
          defaultValue: 100, // 기본 100W로 가정
        },
  
        // 마지막으로 켜진 시각
        lastOnAt: {
          type: DataTypes.DATE,
          allowNull: true,
        },
  
        roomId: { type: DataTypes.INTEGER, allowNull: false },
      },
      {
        tableName: 'devices',
        timestamps: true,
      }
    );
    return Device;
  };
  