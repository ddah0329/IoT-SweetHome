// backend/models/index.js
const fs = require('fs');
const path = require('path');
const { Sequelize } = require('sequelize');
const config = require('../config/config.json').development;

const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  {
    host: config.host,
    dialect: config.dialect,
    logging: false,
  }
);

const db = {};

db.sequelize = sequelize;
db.Sequelize = Sequelize;

// 개별 모델 불러오기
db.User = require('./User')(sequelize, Sequelize);
db.Room = require('./Room')(sequelize, Sequelize);
db.Device = require('./Device')(sequelize, Sequelize);
db.Sensor = require('./Sensor')(sequelize, Sequelize);
db.Schedule = require('./Schedule')(sequelize, Sequelize);
db.Scene = require('./Scene')(sequelize, Sequelize);
db.EnergyLog = require('./EnergyLog')(sequelize, Sequelize);

// 관계 정의
db.User.hasMany(db.Room, { foreignKey: 'userId' });
db.Room.belongsTo(db.User, { foreignKey: 'userId' });

db.Room.hasMany(db.Device, { foreignKey: 'roomId' });
db.Device.belongsTo(db.Room, { foreignKey: 'roomId' });

db.Device.hasMany(db.Sensor, { foreignKey: 'deviceId' });
db.Sensor.belongsTo(db.Device, { foreignKey: 'deviceId' });

db.Room.hasMany(db.Schedule, { foreignKey: 'roomId' });
db.Schedule.belongsTo(db.Room, { foreignKey: 'roomId' });

db.User.hasMany(db.Scene, { foreignKey: 'userId' });
db.Scene.belongsTo(db.User, { foreignKey: 'userId' });

db.Device.hasMany(db.EnergyLog, { foreignKey: 'deviceId' });
db.EnergyLog.belongsTo(db.Device, { foreignKey: 'deviceId' });

module.exports = db;
