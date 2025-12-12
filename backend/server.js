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

/**
 * 스케줄러 실행 함수
 * - 1분마다 현재 시각(HH:MM)을 기준으로 Schedule 테이블 조회
 * - isActive=true + cron이 일치하는 스케줄 실행
 * - 해당 roomId의 Device들을 켜거나 끄고, 에너지 사용량 기록
 * - 콘솔에 보기 좋은 로그 출력
 */
async function startScheduleRunner() {
  const { Schedule, Device, EnergyLog } = db;

  // 디바이스 상태 변경 + 에너지 계산 헬퍼
  async function setDeviceStatusWithEnergy(device, targetStatus) {
    const now = new Date();
    const beforeStatus = device.status;

    // 상태가 동일하면 아무것도 하지 않음
    if (device.status === targetStatus) {
      console.log(
        `[DEVICE] 변경 없음: deviceId=${device.id}, name=${device.name}, status=${device.status}`
      );
      return device;
    }

    // OFF -> ON : 켜지면서 lastOnAt 기록
    if (device.status === 'off' && targetStatus === 'on') {
      device.status = 'on';
      device.lastOnAt = now;
      await device.save();

      console.log(
        `[DEVICE] ON  : deviceId=${device.id}, name=${device.name}, power=${device.powerW || 100}W, lastOnAt=${now.toISOString()}`
      );
      return device;
    }

    // ON -> OFF : 사용시간 계산 후 EnergyLog 생성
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
        } else {
          console.log(
            `[ENERGY] deviceId=${device.id}, name=${device.name}, 사용 시간 너무 짧아서 기록 생략`
          );
        }
      } else {
        console.log(
          `[ENERGY] deviceId=${device.id}, name=${device.name}, lastOnAt가 없어 에너지 계산 불가 (상태만 OFF로 변경)`
        );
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

    // 기타 비정상 상태 전환은 그냥 바꿔줌
    device.status = targetStatus;
    await device.save();
    console.log(
      `[DEVICE] 상태 변경: deviceId=${device.id}, name=${device.name}, ${beforeStatus} -> ${targetStatus}`
    );
    return device;
  }

  // 1분마다 반복 실행
  setInterval(async () => {
    try {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const current = `${hh}:${mm}`;

      // 매 분마다 현재 시각 로그 (선택: 너무 시끄러우면 이 줄은 주석 처리해도 됨)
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

        if (devices.length === 0) {
          console.log(
            `  └ roomId=${sch.roomId} 에 연결된 디바이스가 없습니다.`
          );
        }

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
  }, 60 * 1000); // 1분마다 실행
}

// 서버 포트
const PORT = 4000;

// DB sync 후 서버 + 스케줄러 시작
db.sequelize
  .sync({ alter: true }) // 모델 변경사항을 테이블에 반영
  .then(async () => {
    console.log('DB connected & synced');

    // 스케줄러 시작
    console.log('스케줄러를 시작합니다. (1분마다 실행)');
    startScheduleRunner();

    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('DB 연결/동기화 실패:', err.message);
  });
