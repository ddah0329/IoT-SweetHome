// backend/routes/deviceRouter.js
const express = require('express');
const router = express.Router();
const { Device, Sensor, EnergyLog } = require('../models');

router.get('/', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    log('DEVICE', '디바이스 목록 조회', {});
    const devices = await Device.findAll();
    log('DEVICE', '디바이스 목록 조회 결과', { count: devices.length });
    res.json(devices);
  } catch (err) {
    log('DEVICE', '디바이스 목록 조회 서버에러', { error: err.message });
    res.status(500).json({ message: '디바이스 목록 조회 실패', error: err.message });
  }
});

router.post('/', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const { name, type, roomId, powerW } = req.body;

    log('DEVICE', '디바이스 생성 요청', { name, type, roomId, powerW });

    if (!name || !type || !roomId) {
      log('DEVICE', '디바이스 생성 실패(필수값 누락)', { name, type, roomId });
      return res.status(400).json({ message: 'name, type, roomId는 필수입니다.' });
    }

    const device = await Device.create({
      name,
      type,
      roomId,
      powerW: powerW ?? 100,
      status: 'off',
      lastOnAt: null,
    });

    log('DEVICE', '디바이스 생성 성공', device.toJSON());
    res.status(201).json(device);
  } catch (err) {
    log('DEVICE', '디바이스 생성 서버에러', { error: err.message });
    res.status(500).json({ message: '디바이스 생성 실패', error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    log('DEVICE', '디바이스 상세 조회 요청', { id });

    const device = await Device.findByPk(id, { include: [{ model: Sensor }] });
    if (!device) {
      log('DEVICE', '디바이스 상세 조회 실패(없음)', { id });
      return res.status(404).json({ message: '디바이스를 찾을 수 없습니다.' });
    }

    log('DEVICE', '디바이스 상세 조회 성공', { id });
    res.json(device);
  } catch (err) {
    log('DEVICE', '디바이스 상세 조회 서버에러', { error: err.message });
    res.status(500).json({ message: '디바이스 상세 조회 실패', error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    log('DEVICE', '디바이스 수정 요청', { id, body: req.body });

    const device = await Device.findByPk(id);
    if (!device) {
      log('DEVICE', '디바이스 수정 실패(없음)', { id });
      return res.status(404).json({ message: '디바이스를 찾을 수 없습니다.' });
    }

    const { name, type, powerW, status } = req.body;
    if (name !== undefined) device.name = name;
    if (type !== undefined) device.type = type;
    if (powerW !== undefined) device.powerW = powerW;
    if (status !== undefined) device.status = status;

    await device.save();
    log('DEVICE', '디바이스 수정 성공', device.toJSON());
    res.json(device);
  } catch (err) {
    log('DEVICE', '디바이스 수정 서버에러', { error: err.message });
    res.status(500).json({ message: '디바이스 수정 실패', error: err.message });
  }
});

// ✅ 토글(에너지 기록 핵심)
router.patch('/:id/toggle', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    log('DEVICE', '디바이스 토글 요청', { id });

    const device = await Device.findByPk(id);
    if (!device) {
      log('DEVICE', '디바이스 토글 실패(없음)', { id });
      return res.status(404).json({ message: '디바이스를 찾을 수 없습니다.' });
    }

    const now = new Date();

    if (device.status === 'off') {
      device.status = 'on';
      device.lastOnAt = now;
      await device.save();

      log('DEVICE', '디바이스 ON', device.toJSON());
      return res.json({ message: '디바이스가 켜졌습니다.', device });
    }

    if (device.status === 'on') {
      let amountKWh = 0;
      let hours = 0;
      const powerW = device.powerW || 100;

      if (device.lastOnAt) {
        hours = (now.getTime() - device.lastOnAt.getTime()) / (1000 * 60 * 60);
        amountKWh = (powerW / 1000) * hours;

        await EnergyLog.create({
          deviceId: device.id,
          amount: amountKWh,
          loggedAt: now,
        });

        log('ENERGYLOG', '에너지 기록 생성(디바이스 OFF)', {
          deviceId: device.id,
          hours,
          powerW,
          amountKWh,
        });
      }

      device.status = 'off';
      device.lastOnAt = null;
      await device.save();

      log('DEVICE', '디바이스 OFF', { ...device.toJSON(), amountKWh });
      return res.json({ message: '디바이스가 꺼졌습니다.', device, amountKWh });
    }

    log('DEVICE', '디바이스 토글(상태 변경 없음)', device.toJSON());
    res.json({ message: '상태 변경 없음', device });
  } catch (err) {
    log('DEVICE', '디바이스 토글 서버에러', { error: err.message });
    res.status(500).json({ message: '디바이스 토글 실패', error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    log('DEVICE', '디바이스 삭제 요청', { id });

    const device = await Device.findByPk(id);
    if (!device) {
      log('DEVICE', '디바이스 삭제 실패(없음)', { id });
      return res.status(404).json({ message: '디바이스를 찾을 수 없습니다.' });
    }

    await device.destroy();
    log('DEVICE', '디바이스 삭제 성공', { id });
    res.json({ message: '디바이스가 삭제되었습니다.' });
  } catch (err) {
    log('DEVICE', '디바이스 삭제 서버에러', { error: err.message });
    res.status(500).json({ message: '디바이스 삭제 실패', error: err.message });
  }
});

module.exports = router;
