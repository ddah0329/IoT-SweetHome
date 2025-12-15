// backend/server.js
const app = require('./app');
const db = require('./models');

// ---------- 공용 유틸 ----------
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

// 센서 값 변화(현실 반영)
function nextSensorValue(sensor) {
  const { type, unit, minValue, maxValue, value } = sensor;

  if (unit === 'bool' || type === 'motion') {
    if (Number(value) >= 1) return Math.random() < 0.6 ? 0 : 1;
    return Math.random() < 0.05 ? 1 : 0;
  }

  let step = 0.0;
  if (type === 'temperature') step = (Math.random() - 0.5) * 0.10;
  else if (type === 'humidity') step = (Math.random() - 0.5) * 0.40;
  else if (type === 'light') step = (Math.random() - 0.5) * 10;
  else step = (Math.random() - 0.5) * 1.0;

  let newVal = Number(value) + step;
  const margin = (maxValue - minValue) * 0.05;
  if (newVal < minValue + margin) newVal += Math.abs(step) * 0.6;
  if (newVal > maxValue - margin) newVal -= Math.abs(step) * 0.6;
  newVal = clamp(newVal, minValue, maxValue);

  if (type === 'temperature') return Math.round(newVal * 10) / 10;
  if (type === 'humidity') return Math.round(newVal * 10) / 10;
  if (type === 'light') return Math.round(newVal);
  return Math.round(newVal * 100) / 100;
}

// 센서 자동 측정 루프 (5초)
async function startSensorMeasurementLoop() {
  const { Sensor } = db;

  setInterval(async () => {
    try {
      const now = new Date();
      const sensors = await Sensor.findAll({ where: { isActive: true } });
      if (sensors.length === 0) return;

      console.log(`[SENSOR][LOOP] 5초 측정 active=${sensors.length}`);

      for (const s of sensors) {
        const before = s.value;
        const after = nextSensorValue(s);

        s.value = after;
        s.lastMeasuredAt = now;
        await s.save();

        console.log(
          `[SENSOR][MEASURE] sensorId=${s.id}, type=${s.type}, ${before} -> ${after} ${s.unit}`
        );
      }
    } catch (err) {
      console.error('[SENSOR][LOOP][ERR]', err?.message || err);
    }
  }, 5000);
}

// 스케줄러 (1분)
async function startScheduleRunner() {
  const { Schedule, Device, EnergyLog } = db;

  async function setDeviceStatusWithEnergy(device, targetStatus) {
    const now = new Date();
    if (device.status === targetStatus) return;

    if (device.status === 'off' && targetStatus === 'on') {
      device.status = 'on';
      device.lastOnAt = now;
      await device.save();
      console.log(`[DEVICE][AUTO] ON deviceId=${device.id} name=${device.name}`);
      return;
    }

    if (device.status === 'on' && targetStatus === 'off') {
      const powerW = device.powerW || 100;
      let amountKWh = 0;

      if (device.lastOnAt) {
        const hours = (now.getTime() - device.lastOnAt.getTime()) / (1000 * 60 * 60);
        amountKWh = (powerW / 1000) * hours;

        if (amountKWh > 0) {
          await EnergyLog.create({ deviceId: device.id, amount: amountKWh, loggedAt: now });
          console.log(`[ENERGYLOG][AUTO] deviceId=${device.id} used=${amountKWh.toFixed(6)}kWh`);
        }
      }

      device.status = 'off';
      device.lastOnAt = null;
      await device.save();
      console.log(`[DEVICE][AUTO] OFF deviceId=${device.id} name=${device.name}`);
    }
  }

  setInterval(async () => {
    try {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const current = `${hh}:${mm}`;

      console.log(`\n[SCHEDULE][TICK] ${current}`);

      const schedules = await Schedule.findAll({ where: { cron: current, isActive: true } });
      for (const sch of schedules) {
        console.log(`[SCHEDULE][RUN] id=${sch.id} name="${sch.name}" action=${sch.action} roomId=${sch.roomId}`);
        const devices = await Device.findAll({ where: { roomId: sch.roomId } });
        for (const dev of devices) {
          const target = sch.action === 'turn_on' ? 'on' : 'off';
          await setDeviceStatusWithEnergy(dev, target);
        }
      }
    } catch (err) {
      console.error('[SCHEDULE][ERR]', err?.message || err);
    }
  }, 60 * 1000);
}

const PORT = 4000;

db.sequelize
  .sync({ alter: true })
  .then(async () => {
    console.log('DB connected & synced');
    console.log('[SENSOR] 측정 루프 시작(5초)');
    startSensorMeasurementLoop();
    console.log('[SCHEDULE] 스케줄러 시작(1분)');
    startScheduleRunner();

    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('DB 연결/동기화 실패:', err?.message || err);
  });
