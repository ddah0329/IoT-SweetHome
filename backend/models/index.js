// backend/models/index.js
const { Sequelize, DataTypes } = require('sequelize');
const config = require('../config/config.json').development;

const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  {
    host: config.host,
    dialect: config.dialect,
    logging: false, // 콘솔에 SQL 로그 안 찍히게
  }
);

const db = {};

db.sequelize = sequelize;
db.Sequelize = Sequelize;

// 각 모델 로드 (팩토리 함수 형태)
db.User = require('./User')(sequelize, DataTypes);
db.Room = require('./Room')(sequelize, DataTypes);
db.Device = require('./Device')(sequelize, DataTypes);
db.Sensor = require('./Sensor')(sequelize, DataTypes);
db.Schedule = require('./Schedule')(sequelize, DataTypes);
db.Scene = require('./Scene')(sequelize, DataTypes);
db.EnergyLog = require('./EnergyLog')(sequelize, DataTypes);

// ====== 관계 설정 ======

// User - Room (사용자별 방)
db.User.hasMany(db.Room, { foreignKey: 'userId' });
db.Room.belongsTo(db.User, { foreignKey: 'userId' });

// User - Scene (사용자별 씬)
db.User.hasMany(db.Scene, { foreignKey: 'userId' });
db.Scene.belongsTo(db.User, { foreignKey: 'userId' });

// Room - Device (방 안의 디바이스)
db.Room.hasMany(db.Device, { foreignKey: 'roomId' });
db.Device.belongsTo(db.Room, { foreignKey: 'roomId' });

// Device - Sensor (디바이스에 연결된 센서)
db.Device.hasMany(db.Sensor, { foreignKey: 'deviceId' });
db.Sensor.belongsTo(db.Device, { foreignKey: 'deviceId' });

// Room - Schedule (방 단위 스케줄)
db.Room.hasMany(db.Schedule, { foreignKey: 'roomId' });
db.Schedule.belongsTo(db.Room, { foreignKey: 'roomId' });

// Device - EnergyLog (디바이스별 에너지 사용 기록)
db.Device.hasMany(db.EnergyLog, { foreignKey: 'deviceId' });
db.EnergyLog.belongsTo(db.Device, { foreignKey: 'deviceId' });

module.exports = db;
