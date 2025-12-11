// backend/server.js
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');

const userRouter = require('./routes/userRouter');
const roomRouter = require('./routes/roomRouter');
const deviceRouter = require('./routes/deviceRouter');
const sensorRouter = require('./routes/sensorRouter');
const scheduleRouter = require('./routes/scheduleRouter');
const sceneRouter = require('./routes/sceneRouter');
const energyRouter = require('./routes/energyRouter');

const app = express();
const PORT = 4000;

// 공통 미들웨어
app.use(cors());
app.use(express.json());

// 헬스 체크
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'IoT-SweetHome' });
});

// REST API prefix: /restapi/api
app.use('/restapi/api/users', userRouter);
app.use('/restapi/api/rooms', roomRouter);
app.use('/restapi/api/devices', deviceRouter);
app.use('/restapi/api/sensors', sensorRouter);
app.use('/restapi/api/schedules', scheduleRouter);
app.use('/restapi/api/scenes', sceneRouter);
app.use('/restapi/api/energy', energyRouter);

// DB 연결 및 서버 시작
sequelize
  .sync() // 개발용: { force: true }면 테이블 재생성
  .then(() => {
    console.log('DB connected');
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('DB connection error:', err);
  });
