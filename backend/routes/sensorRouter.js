// backend/routes/sensorRouter.js
const express = require('express');
const router = express.Router();
const { Sensor } = require('../models');

// 1) 센서 목록
router.get('/', async (req, res) => {
  const sensors = await Sensor.findAll();
  res.json(sensors);
});

// 2) 센서 생성
router.post('/', async (req, res) => {
  const { type, value, unit, deviceId } = req.body;
  try {
    const sensor = await Sensor.create({ type, value, unit, deviceId });
    res.status(201).json(sensor);
  } catch (err) {
    res.status(400).json({ message: 'Create sensor failed', error: err.message });
  }
});

// 3) 센서 상세
router.get('/:id', async (req, res) => {
  const sensor = await Sensor.findByPk(req.params.id);
  if (!sensor) return res.status(404).json({ message: 'Sensor not found' });
  res.json(sensor);
});

// 4) 센서 값 업데이트
router.put('/:id', async (req, res) => {
  const { value } = req.body;
  const sensor = await Sensor.findByPk(req.params.id);
  if (!sensor) return res.status(404).json({ message: 'Sensor not found' });

  sensor.value = value ?? sensor.value;
  await sensor.save();
  res.json(sensor);
});

// 5) 센서 삭제
router.delete('/:id', async (req, res) => {
  const sensor = await Sensor.findByPk(req.params.id);
  if (!sensor) return res.status(404).json({ message: 'Sensor not found' });

  await sensor.destroy();
  res.json({ message: 'Sensor deleted' });
});

// 6) 타입별 센서 목록
router.get('/type/:type', async (req, res) => {
  const sensors = await Sensor.findAll({ where: { type: req.params.type } });
  res.json(sensors);
});

module.exports = router;
