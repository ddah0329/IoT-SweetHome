// backend/routes/sensorRouter.js
const express = require('express');
const router = express.Router();
const { Sensor, Device } = require('../models');

// 타입별 “현실적인” 단위/범위 설정 (백엔드가 강제)
const SENSOR_SPEC = {
  temperature: { unit: '°C', min: 16, max: 30 },  // 실내 온도
  humidity: { unit: '%', min: 20, max: 70 },      // 실내 습도
  motion: { unit: 'bool', min: 0, max: 1 },       // 감지(0/1)
  light: { unit: 'lx', min: 0, max: 800 },        // 조도(실내)
  etc: { unit: 'unit', min: 0, max: 100 },
};

function getSpec(type) {
  return SENSOR_SPEC[type] || SENSOR_SPEC.etc;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function randomInRange(min, max) {
  return min + Math.random() * (max - min);
}

// 1) 센서 목록
router.get('/', async (req, res) => {
  const sensors = await Sensor.findAll({ include: [{ model: Device, attributes: ['name'] }] });
  res.json(sensors);
});

// 2) 센서 생성 (unit/min/max는 백엔드가 자동 지정)
router.post('/', async (req, res) => {
  try {
    const { type, deviceId } = req.body;

    if (!type || !deviceId) {
      return res.status(400).json({ message: 'type, deviceId는 필수입니다.' });
    }

    const device = await Device.findByPk(deviceId);
    if (!device) {
      return res.status(404).json({ message: '연결할 디바이스를 찾을 수 없습니다.' });
    }

    const spec = getSpec(type);

    // 초기값은 현실적으로 범위 안 임의값
    const initialValue = spec.unit === 'bool'
      ? (Math.random() < 0.1 ? 1 : 0) // 모션은 자주 0, 가끔 1
      : randomInRange(spec.min, spec.max);

    const sensor = await Sensor.create({
      type,
      unit: spec.unit,
      minValue: spec.min,
      maxValue: spec.max,
      value: clamp(initialValue, spec.min, spec.max),
      isActive: true,
      lastMeasuredAt: new Date(),
      deviceId,
    });

    res.status(201).json(sensor);
  } catch (err) {
    res.status(400).json({
      message: '센서 생성에 실패했습니다.',
      error: err.message,
    });
  }
});

// 3) 센서 단일 조회
router.get('/:id', async (req, res) => {
  const sensor = await Sensor.findByPk(req.params.id, { include: [{ model: Device, attributes: ['name'] }] });
  if (!sensor) return res.status(404).json({ message: '센서를 찾을 수 없습니다.' });
  res.json(sensor);
});

// 4) 센서 값 수동 수정(필요 시) - 범위 강제
router.put('/:id', async (req, res) => {
  try {
    const sensor = await Sensor.findByPk(req.params.id);
    if (!sensor) return res.status(404).json({ message: '센서를 찾을 수 없습니다.' });

    const { value } = req.body;
    if (value === undefined) {
      return res.status(400).json({ message: 'value가 필요합니다.' });
    }

    // 범위 강제
    sensor.value = clamp(Number(value), sensor.minValue, sensor.maxValue);
    sensor.lastMeasuredAt = new Date();
    await sensor.save();

    res.json(sensor);
  } catch (err) {
    res.status(400).json({
      message: '센서 값 수정에 실패했습니다.',
      error: err.message,
    });
  }
});

// 5) 센서 활성/비활성 토글 (ON/OFF 버튼)
router.patch('/:id/toggle', async (req, res) => {
  const sensor = await Sensor.findByPk(req.params.id);
  if (!sensor) return res.status(404).json({ message: '센서를 찾을 수 없습니다.' });

  sensor.isActive = !sensor.isActive;
  await sensor.save();

  res.json(sensor);
});

// 6) 센서 삭제
router.delete('/:id', async (req, res) => {
  const sensor = await Sensor.findByPk(req.params.id);
  if (!sensor) return res.status(404).json({ message: '센서를 찾을 수 없습니다.' });

  await sensor.destroy();
  res.json({ message: '센서가 삭제되었습니다.' });
});

module.exports = router;
