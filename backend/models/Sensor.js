// backend/models/Sensor.js
module.exports = (sequelize, DataTypes) => {
  const Sensor = sequelize.define(
    'Sensor',
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },

      // 센서 타입: temperature, humidity, motion, light, etc
      type: { type: DataTypes.STRING(50), allowNull: false },

      // 센서 값 (5초마다 자동 갱신)
      value: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 },

      // 타입별 자동 지정 단위
      unit: { type: DataTypes.STRING(20), allowNull: false },

      // 타입별 허용 범위
      minValue: { type: DataTypes.FLOAT, allowNull: false },
      maxValue: { type: DataTypes.FLOAT, allowNull: false },

      // 센서 활성 여부 (ON/OFF)
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },

      // 마지막 측정 시간(선택)
      lastMeasuredAt: { type: DataTypes.DATE, allowNull: true },

      // 연결된 디바이스
      deviceId: { type: DataTypes.INTEGER, allowNull: false },
    },
    {
      tableName: 'sensors',
      timestamps: true,
    }
  );

  return Sensor;
};
