// backend/routes/sensorRouter.js
const express = require('express');
const router = express.Router();
const { Sensor, Device } = require('../models');

const SENSOR_SPEC = {
  temperature: { unit: '°C', min: 16, max: 30 },
  humidity: { unit: '%', min: 20, max: 70 },
  motion: { unit: 'bool', min: 0, max: 1 },
  light: { unit: 'lx', min: 0, max: 800 },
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

router.get('/', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    log('SENSOR', '센서 목록 조회', {});
    const sensors = await Sensor.findAll({ include: [{ model: Device, attributes: ['name'] }] });
    log('SENSOR', '센서 목록 조회 결과', { count: sensors.length });
    res.json(sensors);
  } catch (err) {
    log('SENSOR', '센서 목록 조회 서버에러', { error: err.message });
    res.status(500).json({ message: '센서 목록 조회 실패', error: err.message });
  }
});

// 생성: type, deviceId만 받음(단위/범위는 서버 강제)
router.post('/', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const { type, deviceId } = req.body;
    log('SENSOR', '센서 생성 요청', { type, deviceId });

    if (!type || !deviceId) {
      log('SENSOR', '센서 생성 실패(필수값 누락)', { type, deviceId });
      return res.status(400).json({ message: 'type, deviceId는 필수입니다.' });
    }

    const device = await Device.findByPk(deviceId);
    if (!device) {
      log('SENSOR', '센서 생성 실패(디바이스 없음)', { deviceId });
      return res.status(404).json({ message: '연결할 디바이스를 찾을 수 없습니다.' });
    }

    const spec = getSpec(type);
    const initialValue =
      spec.unit === 'bool' ? (Math.random() < 0.1 ? 1 : 0) : randomInRange(spec.min, spec.max);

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

    log('SENSOR', '센서 생성 성공', sensor.toJSON());
    res.status(201).json(sensor);
  } catch (err) {
    log('SENSOR', '센서 생성 서버에러', { error: err.message });
    res.status(500).json({ message: '센서 생성 실패', error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    log('SENSOR', '센서 상세 조회 요청', { id });

    const sensor = await Sensor.findByPk(id, { include: [{ model: Device, attributes: ['name'] }] });
    if (!sensor) {
      log('SENSOR', '센서 상세 조회 실패(없음)', { id });
      return res.status(404).json({ message: '센서를 찾을 수 없습니다.' });
    }

    log('SENSOR', '센서 상세 조회 성공', { id });
    res.json(sensor);
  } catch (err) {
    log('SENSOR', '센서 상세 조회 서버에러', { error: err.message });
    res.status(500).json({ message: '센서 상세 조회 실패', error: err.message });
  }
});

// 수동 값 수정(범위 강제)
router.put('/:id', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    const { value } = req.body;
    log('SENSOR', '센서 값 수동수정 요청', { id, value });

    const sensor = await Sensor.findByPk(id);
    if (!sensor) {
      log('SENSOR', '센서 값 수동수정 실패(없음)', { id });
      return res.status(404).json({ message: '센서를 찾을 수 없습니다.' });
    }

    sensor.value = clamp(Number(value), sensor.minValue, sensor.maxValue);
    sensor.lastMeasuredAt = new Date();
    await sensor.save();

    log('SENSOR', '센서 값 수동수정 성공', sensor.toJSON());
    res.json(sensor);
  } catch (err) {
    log('SENSOR', '센서 값 수동수정 서버에러', { error: err.message });
    res.status(500).json({ message: '센서 값 수정 실패', error: err.message });
  }
});

// ON/OFF
router.patch('/:id/toggle', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    log('SENSOR', '센서 토글 요청', { id });

    const sensor = await Sensor.findByPk(id);
    if (!sensor) {
      log('SENSOR', '센서 토글 실패(없음)', { id });
      return res.status(404).json({ message: '센서를 찾을 수 없습니다.' });
    }

    sensor.isActive = !sensor.isActive;
    await sensor.save();

    log('SENSOR', sensor.isActive ? '센서 ON(측정 시작)' : '센서 OFF(측정 중지)', sensor.toJSON());
    res.json(sensor);
  } catch (err) {
    log('SENSOR', '센서 토글 서버에러', { error: err.message });
    res.status(500).json({ message: '센서 토글 실패', error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    log('SENSOR', '센서 삭제 요청', { id });

    const sensor = await Sensor.findByPk(id);
    if (!sensor) {
      log('SENSOR', '센서 삭제 실패(없음)', { id });
      return res.status(404).json({ message: '센서를 찾을 수 없습니다.' });
    }

    await sensor.destroy();
    log('SENSOR', '센서 삭제 성공', { id });
    res.json({ message: '센서가 삭제되었습니다.' });
  } catch (err) {
    log('SENSOR', '센서 삭제 서버에러', { error: err.message });
    res.status(500).json({ message: '센서 삭제 실패', error: err.message });
  }
});

module.exports = router;
