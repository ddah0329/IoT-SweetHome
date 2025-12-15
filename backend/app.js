// backend/app.js
const express = require('express');
const cors = require('cors');

const userRouter = require('./routes/userRouter');
const roomRouter = require('./routes/roomRouter');
const deviceRouter = require('./routes/deviceRouter');
const sensorRouter = require('./routes/sensorRouter');
const scheduleRouter = require('./routes/scheduleRouter');
const sceneRouter = require('./routes/sceneRouter');
const energyRouter = require('./routes/energyRouter');

const app = express();

app.use(cors());
app.use(express.json());

// ✅ 테스트에서도 동일하게 apiLog 사용 가능하도록
function safeStringify(obj) {
  try { return JSON.stringify(obj); } catch { return '"[Unserializable]"'; }
}
function deepMask(obj) {
  if (obj === null || obj === undefined) return obj;
  if (Array.isArray(obj)) return obj.map(deepMask);
  if (typeof obj === 'object') {
    const out = {};
    for (const k of Object.keys(obj)) {
      const lk = k.toLowerCase();
      if (lk.includes('password') || lk.includes('token')) out[k] = '***';
      else out[k] = deepMask(obj[k]);
    }
    return out;
  }
  return obj;
}
app.locals.apiLog = (tag, action, payload) => {
  console.log(`[${tag}] ${action} :: ${safeStringify(deepMask(payload))}`);
};

// 라우터 연결
app.use('/restapi/api/users', userRouter);
app.use('/restapi/api/rooms', roomRouter);
app.use('/restapi/api/devices', deviceRouter);
app.use('/restapi/api/sensors', sensorRouter);
app.use('/restapi/api/schedules', scheduleRouter);
app.use('/restapi/api/scenes', sceneRouter);
app.use('/restapi/api/energy', energyRouter);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'IoT-SweetHome' });
});

module.exports = app;
