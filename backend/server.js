// backend/server.js
const express = require('express');
const cors = require('cors');
const app = express();
const db = require('./models');

// 라우터 불러오기
const userRouter = require('./routes/userRouter');
const roomRouter = require('./routes/roomRouter');
const deviceRouter = require('./routes/deviceRouter');
const sensorRouter = require('./routes/sensorRouter');
const scheduleRouter = require('./routes/scheduleRouter');
const sceneRouter = require('./routes/sceneRouter');
const energyRouter = require('./routes/energyRouter');

app.use(cors());
app.use(express.json());

// REST API prefix
app.use('/restapi/api/users', userRouter);
app.use('/restapi/api/rooms', roomRouter);
app.use('/restapi/api/devices', deviceRouter);
app.use('/restapi/api/sensors', sensorRouter);
app.use('/restapi/api/schedules', scheduleRouter);
app.use('/restapi/api/scenes', sceneRouter);
app.use('/restapi/api/energy', energyRouter);

// 헬스체크
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'IoT-SweetHome' });
});

// ---------- 공용 유틸 ----------
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

// 센서 타입별 “현실적인” 변화량(5초 단위) 설정
// - 온도/습도는 미세하게 흔들리도록(랜덤워크)
// - 조도도 완만하게 변화
// - 모션은 대부분 0, 가끔 1로 튀었다가 다시 0으로 돌아오게
function nextSensorValue(sensor) {
  const { type, unit, minValue, maxValue, value } = sensor;

  // 모션 (bool): "가끔 감지" 시나리오
  if (unit === 'bool' || type === 'motion') {
    // 0 -> 1 확률(약 5%), 1 -> 0 확률(약 60%)로 빠르게 내려오게
    if (Number(value) >= 1) {
      return Math.random() < 0.6 ? 0 : 1;
    }
    return Math.random() < 0.05 ? 1 : 0;
  }

  // 연속값 센서: 랜덤워크(현실 반영)
  let step = 0.0;

  if (type === 'temperature') {
    // 5초마다 약 ±0.05°C 수준
    step = (Math.random() - 0.5) * 0.10;
  } else if (type === 'humidity') {
    // 5초마다 약 ±0.2% 수준
    step = (Math.random() - 0.5) * 0.40;
  } else if (type === 'light') {
    // 5초마다 약 ±5 lx 수준
    step = (Math.random() - 0.5) * 10;
  } else {
    // 기타
    step = (Math.random() - 0.5) * 1.0;
  }

  // 값이 경계에 가까우면 안쪽으로 살짝 끌어들이기(현실적으로 튀지 않게)
  let newVal = Number(value) + step;

  const margin = (maxValue - minValue) * 0.05;
  if (newVal < minValue + margin) newVal += Math.abs(step) * 0.6;
  if (newVal > maxValue - margin) newVal -= Math.abs(step) * 0.6;

  // 최종 clamp
  newVal = clamp(newVal, minValue, maxValue);

  // 보기 좋게 소수 자릿수 정리(온도/습도는 1~2자리, 조도는 정수 느낌)
  if (type === 'temperature') return Math.round(newVal * 10) / 10; // 0.1°C
  if (type === 'humidity') return Math.round(newVal * 10) / 10;    // 0.1%
  if (type === 'light') return Math.round(newVal);                 // 정수 lx

  return Math.round(newVal * 100) / 100;
}

/**
 * 센서 자동 측정 루프 (5초마다)
 * - isActive=true 센서만 업데이트
 */
async function startSensorMeasurementLoop() {
  const { Sensor } = db;

  setInterval(async () => {
    try {
      const now = new Date();

      const sensors = await Sensor.findAll({ where: { isActive: true } });
      if (sensors.length === 0) return;

      console.log(`[SENSOR] 5초 측정: active sensors=${sensors.length}`);

      for (const s of sensors) {
        const before = s.value;
        const after = nextSensorValue(s);

        s.value = after;
        s.lastMeasuredAt = now;
        await s.save();

        // 너무 시끄러우면 아래 로그를 주석 처리해도 됨
        console.log(
          `  ├─ sensorId=${s.id}, type=${s.type}, ${before} -> ${after} ${s.unit}`
        );
      }
    } catch (err) {
      console.error('[SENSOR] 측정 루프 오류:', err.message);
    }
  }, 5000); // 5초마다
}

/**
 * 스케줄러 실행 함수 (1분마다)
 * - Schedule cron(HH:MM) 기준 실행
 * - Device on/off 및 EnergyLog 기록
 */
async function startScheduleRunner() {
  const { Schedule, Device, EnergyLog } = db;

  async function setDeviceStatusWithEnergy(device, targetStatus) {
    const now = new Date();
    const beforeStatus = device.status;

    if (device.status === targetStatus) {
      console.log(
        `[DEVICE] 변경 없음: deviceId=${device.id}, name=${device.name}, status=${device.status}`
      );
      return device;
    }

    if (device.status === 'off' && targetStatus === 'on') {
      device.status = 'on';
      device.lastOnAt = now;
      await device.save();

      console.log(
        `[DEVICE] ON  : deviceId=${device.id}, name=${device.name}, power=${device.powerW || 100}W, lastOnAt=${now.toISOString()}`
      );
      return device;
    }

    if (device.status === 'on' && targetStatus === 'off') {
      let amountKWh = 0;
      let hours = 0;
      const powerW = device.powerW || 100;

      if (device.lastOnAt) {
        hours =
          (now.getTime() - device.lastOnAt.getTime()) / (1000 * 60 * 60);
        amountKWh = (powerW / 1000) * hours;

        if (amountKWh > 0) {
          await EnergyLog.create({
            deviceId: device.id,
            amount: amountKWh,
            loggedAt: now,
          });

          console.log(
            `[ENERGY] deviceId=${device.id}, name=${device.name}, hours=${hours.toFixed(
              3
            )}h, power=${powerW}W, used=${amountKWh.toFixed(3)}kWh`
          );
        }
      }

      device.status = 'off';
      device.lastOnAt = null;
      await device.save();

      console.log(
        `[DEVICE] OFF : deviceId=${device.id}, name=${device.name}, 이전상태=${beforeStatus}, 사용량=${amountKWh.toFixed(
          3
        )}kWh`
      );
      return device;
    }

    device.status = targetStatus;
    await device.save();
    console.log(
      `[DEVICE] 상태 변경: deviceId=${device.id}, name=${device.name}, ${beforeStatus} -> ${targetStatus}`
    );
    return device;
  }

  setInterval(async () => {
    try {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const current = `${hh}:${mm}`;

      console.log(`\n[TICK] 현재 시각 ${current} 기준 스케줄 검사`);

      const schedules = await Schedule.findAll({
        where: { cron: current, isActive: true },
      });

      if (schedules.length === 0) {
        console.log('[SCHEDULE] 실행할 스케줄 없음');
        return;
      }

      console.log(
        `[SCHEDULE] ${current} 에 실행할 스케줄 ${schedules.length}개 발견`
      );

      for (const sch of schedules) {
        console.log(
          `[SCHEDULE] 실행: id=${sch.id}, name="${sch.name}", action=${sch.action}, roomId=${sch.roomId}`
        );

        const devices = await Device.findAll({ where: { roomId: sch.roomId } });

        for (const dev of devices) {
          const target =
            sch.action === 'turn_on'
              ? 'on'
              : sch.action === 'turn_off'
              ? 'off'
              : dev.status;

          console.log(
            `  ├─ 대상 디바이스: id=${dev.id}, name=${dev.name}, 현재상태=${dev.status}, 목표상태=${target}`
          );

          await setDeviceStatusWithEnergy(dev, target);
        }

        console.log(`[SCHEDULE] id=${sch.id} 처리 완료`);
      }
    } catch (err) {
      console.error('[SCHEDULE] 스케줄 처리 중 오류:', err.message);
    }
  }, 60 * 1000);
}

// 서버 포트
const PORT = 4000;

// DB sync 후 서버 + 루프 시작
db.sequelize
  .sync({ alter: true })
  .then(async () => {
    console.log('DB connected & synced');

    console.log('센서 자동 측정 루프를 시작합니다. (5초마다)');
    startSensorMeasurementLoop();

    console.log('스케줄러를 시작합니다. (1분마다)');
    startScheduleRunner();

    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('DB 연결/동기화 실패:', err.message);
  });
