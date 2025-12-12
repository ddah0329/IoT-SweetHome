// backend/routes/deviceRouter.js
const express = require('express');
const router = express.Router();
const { Device, Sensor, EnergyLog } = require('../models');
const { Op } = require('sequelize');

// 에너지 계산 + 상태 변경 헬퍼
async function setDeviceStatusWithEnergy(device, targetStatus) {
  const now = new Date();

  // 이미 그 상태면 아무것도 안 함
  if (device.status === targetStatus) return device;

  // OFF -> ON : 켜지면서 lastOnAt 기록
  if (device.status === 'off' && targetStatus === 'on') {
    device.status = 'on';
    device.lastOnAt = now;
    await device.save();
    return device;
  }

  // ON -> OFF : 사용시간 계산 후 EnergyLog 생성
  if (device.status === 'on' && targetStatus === 'off') {
    if (device.lastOnAt) {
      const hours =
        (now.getTime() - device.lastOnAt.getTime()) / (1000 * 60 * 60);
      const powerW = device.powerW || 100;
      const amountKWh = (powerW / 1000) * hours;

      if (amountKWh > 0) {
        await EnergyLog.create({
          deviceId: device.id,
          amount: amountKWh,
          loggedAt: now,
        });
      }
    }
    device.status = 'off';
    device.lastOnAt = null;
    await device.save();
    return device;
  }

  // 나머지 경우(상태 초기 이상) – 그냥 바꿔줌
  device.status = targetStatus;
  await device.save();
  return device;
}

// 1) 디바이스 목록
router.get('/', async (req, res) => {
  const devices = await Device.findAll();
  res.json(devices);
});

// 2) 디바이스 생성
router.post('/', async (req, res) => {
  const { name, type, roomId, powerW } = req.body;
  try {
    const device = await Device.create({
      name,
      type,
      roomId,
      powerW: powerW ?? 100,
    });
    res.status(201).json(device);
  } catch (err) {
    res.status(400).json({
      message: '디바이스 생성에 실패했습니다.',
      error: err.message,
    });
  }
});

// 3) 디바이스 상세 + 센서 포함
router.get('/:id', async (req, res) => {
  const device = await Device.findByPk(req.params.id, { include: [Sensor] });
  if (!device)
    return res.status(404).json({ message: '디바이스를 찾을 수 없습니다.' });
  res.json(device);
});

// 4) 디바이스 수정
router.put('/:id', async (req, res) => {
  const { name, type, status, powerW } = req.body;
  const device = await Device.findByPk(req.params.id);
  if (!device)
    return res.status(404).json({ message: '디바이스를 찾을 수 없습니다.' });

  device.name = name ?? device.name;
  device.type = type ?? device.type;
  if (powerW !== undefined) device.powerW = powerW;

  // status까지 직접 바꾸고 싶을 때: 에너지 로직 적용
  if (status) {
    await setDeviceStatusWithEnergy(device, status);
  } else {
    await device.save();
  }

  res.json(device);
});

// 5) 디바이스 삭제
router.delete('/:id', async (req, res) => {
  const device = await Device.findByPk(req.params.id);
  if (!device)
    return res.status(404).json({ message: '디바이스를 찾을 수 없습니다.' });

  await device.destroy();
  res.json({ message: '디바이스가 삭제되었습니다.' });
});

// 6) 디바이스 on/off 토글 (버튼용)
router.patch('/:id/toggle', async (req, res) => {
  const device = await Device.findByPk(req.params.id);
  if (!device)
    return res.status(404).json({ message: '디바이스를 찾을 수 없습니다.' });

  const targetStatus = device.status === 'on' ? 'off' : 'on';
  const updated = await setDeviceStatusWithEnergy(device, targetStatus);
  res.json(updated);
});

// 7) 타입별 필터링
router.get('/type/:type', async (req, res) => {
  const devices = await Device.findAll({ where: { type: req.params.type } });
  res.json(devices);
});

module.exports = router;
