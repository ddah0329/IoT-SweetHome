// backend/routes/deviceRouter.js
const express = require('express');
const router = express.Router();
const { Device, Sensor } = require('../models');

// 1) 디바이스 목록
router.get('/', async (req, res) => {
  const devices = await Device.findAll();
  res.json(devices);
});

// 2) 디바이스 생성
router.post('/', async (req, res) => {
  const { name, type, roomId } = req.body;
  try {
    const device = await Device.create({ name, type, roomId });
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
  if (!device) return res.status(404).json({ message: '디바이스를 찾을 수 없습니다.' });
  res.json(device);
});

// 4) 디바이스 수정
router.put('/:id', async (req, res) => {
  const { name, type, status } = req.body;
  const device = await Device.findByPk(req.params.id);
  if (!device) return res.status(404).json({ message: '디바이스를 찾을 수 없습니다.' });

  device.name = name ?? device.name;
  device.type = type ?? device.type;
  device.status = status ?? device.status;
  await device.save();
  res.json(device);
});

// 5) 디바이스 삭제
router.delete('/:id', async (req, res) => {
  const device = await Device.findByPk(req.params.id);
  if (!device) return res.status(404).json({ message: '디바이스를 찾을 수 없습니다.' });

  await device.destroy();
  res.json({ message: '디바이스가 삭제되었습니다.' });
});

// 6) 디바이스 on/off 토글
router.patch('/:id/toggle', async (req, res) => {
  const device = await Device.findByPk(req.params.id);
  if (!device) return res.status(404).json({ message: '디바이스를 찾을 수 없습니다.' });

  device.status = device.status === 'on' ? 'off' : 'on';
  await device.save();
  res.json(device);
});

// 7) 타입별 필터링
router.get('/type/:type', async (req, res) => {
  const devices = await Device.findAll({ where: { type: req.params.type } });
  res.json(devices);
});

module.exports = router;
