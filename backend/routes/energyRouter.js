// backend/routes/energyRouter.js
const express = require('express');
const router = express.Router();
const { Op, fn, col, literal } = require('sequelize');
const { EnergyLog, Device } = require('../models');

function buildWhere(from, to) {
  const where = {};
  if (from || to) {
    where.loggedAt = {};
    if (from) where.loggedAt[Op.gte] = new Date(from);
    if (to) where.loggedAt[Op.lte] = new Date(to + 'T23:59:59');
  }
  return where;
}

router.get('/logs', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const { from, to } = req.query;
    log('ENERGYLOG', '에너지 로그 조회 요청', { from, to });

    const where = buildWhere(from, to);

    const rows = await EnergyLog.findAll({
      where,
      include: [{ model: Device, attributes: ['id', 'name'] }],
      order: [['loggedAt', 'DESC']],
    });

    log('ENERGYLOG', '에너지 로그 조회 결과', { count: rows.length });
    res.json(rows);
  } catch (err) {
    log('ENERGYLOG', '에너지 로그 조회 서버에러', { error: err.message });
    res.status(500).json({ message: '에너지 로그 조회 실패', error: err.message });
  }
});

// ✅ 추가: 에너지 로그 수동 추가(데모/테스트용)
router.post('/logs', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const { deviceId, amount, loggedAt } = req.body;
    log('ENERGYLOG', '에너지 로그 수동 생성 요청', { deviceId, amount, loggedAt });

    if (!deviceId || amount === undefined) {
      log('ENERGYLOG', '에너지 로그 수동 생성 실패(필수값 누락)', { deviceId, amount });
      return res.status(400).json({ message: 'deviceId, amount는 필수입니다.' });
    }

    const device = await Device.findByPk(Number(deviceId));
    if (!device) {
      log('ENERGYLOG', '에너지 로그 수동 생성 실패(디바이스 없음)', { deviceId });
      return res.status(404).json({ message: '디바이스를 찾을 수 없습니다.' });
    }

    const row = await EnergyLog.create({
      deviceId: Number(deviceId),
      amount: Number(amount),
      loggedAt: loggedAt ? new Date(loggedAt) : new Date(),
    });

    log('ENERGYLOG', '에너지 로그 수동 생성 성공', row.toJSON());
    res.status(201).json(row);
  } catch (err) {
    log('ENERGYLOG', '에너지 로그 수동 생성 서버에러', { error: err.message });
    res.status(500).json({ message: '에너지 로그 생성 실패', error: err.message });
  }
});

router.get('/summary', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const { from, to } = req.query;
    log('ENERGYLOG', '에너지 요약 조회 요청', { from, to });

    const where = buildWhere(from, to);

    const rows = await EnergyLog.findAll({
      where,
      attributes: [
        [col('EnergyLog.deviceId'), 'deviceId'],
        [fn('SUM', col('EnergyLog.amount')), 'total'],
        [fn('COUNT', col('EnergyLog.id')), 'count'], // ✅ ambiguous id 해결
      ],
      include: [{ model: Device, attributes: ['id', 'name'] }],
      group: ['EnergyLog.deviceId', 'Device.id', 'Device.name'],
      raw: true,
      nest: true,
    });

    let overallTotal = 0;
    let overallCount = 0;

    const byDevice = rows.map((row) => {
      const total = parseFloat(row.total) || 0;
      const count = parseInt(row.count, 10) || 0;
      overallTotal += total;
      overallCount += count;
      return {
        deviceId: row.deviceId,
        deviceName: row.Device?.name ?? null,
        total,
        count,
      };
    });

    const result = { total: overallTotal, count: overallCount, byDevice };
    log('ENERGYLOG', '에너지 요약 조회 결과', result);
    res.json(result);
  } catch (err) {
    log('ENERGYLOG', '에너지 요약 조회 서버에러', { error: err.message });
    res.status(500).json({ message: '에너지 요약 조회 실패', error: err.message });
  }
});

// 특정 디바이스 요약
router.get('/device/:deviceId/summary', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const deviceId = Number(req.params.deviceId);
    const { from, to } = req.query;
    log('ENERGYLOG', '디바이스 에너지 요약 조회 요청', { deviceId, from, to });

    const where = buildWhere(from, to);
    where.deviceId = deviceId;

    const rows = await EnergyLog.findAll({
      where,
      attributes: [
        [fn('SUM', col('EnergyLog.amount')), 'total'],
        [fn('COUNT', col('EnergyLog.id')), 'count'],
      ],
      raw: true,
    });

    const total = parseFloat(rows?.[0]?.total) || 0;
    const count = parseInt(rows?.[0]?.count, 10) || 0;

    const device = await Device.findByPk(deviceId, { attributes: ['id', 'name'] });
    const result = { deviceId, deviceName: device?.name ?? null, total, count };

    log('ENERGYLOG', '디바이스 에너지 요약 조회 결과', result);
    res.json(result);
  } catch (err) {
    log('ENERGYLOG', '디바이스 에너지 요약 조회 서버에러', { error: err.message });
    res.status(500).json({ message: '디바이스 에너지 요약 조회 실패', error: err.message });
  }
});

// 일자별 합계(그래프용)
router.get('/daily', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const { from, to } = req.query;
    log('ENERGYLOG', '일자별 에너지 조회 요청', { from, to });

    const where = buildWhere(from, to);

    // MySQL: DATE(loggedAt)
    const rows = await EnergyLog.findAll({
      where,
      attributes: [
        [fn('DATE', col('EnergyLog.loggedAt')), 'day'],
        [fn('SUM', col('EnergyLog.amount')), 'total'],
        [fn('COUNT', col('EnergyLog.id')), 'count'],
      ],
      group: [fn('DATE', col('EnergyLog.loggedAt'))],
      order: [[literal('day'), 'ASC']],
      raw: true,
    });

    const result = rows.map((r) => ({
      day: r.day, // "YYYY-MM-DD"
      total: parseFloat(r.total) || 0,
      count: parseInt(r.count, 10) || 0,
    }));

    log('ENERGYLOG', '일자별 에너지 조회 결과', { days: result.length });
    res.json(result);
  } catch (err) {
    log('ENERGYLOG', '일자별 에너지 조회 서버에러', { error: err.message });
    res.status(500).json({ message: '일자별 에너지 조회 실패', error: err.message });
  }
});

router.get('/top', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const { from, to, limit } = req.query;
    const topN = Math.max(1, Math.min(50, Number(limit) || 5));

    log('ENERGYLOG', 'TOP 디바이스 조회 요청', { from, to, limit: topN });

    const where = buildWhere(from, to);

    const rows = await EnergyLog.findAll({
      where,
      attributes: [
        [col('EnergyLog.deviceId'), 'deviceId'],
        [fn('SUM', col('EnergyLog.amount')), 'total'],
      ],
      include: [{ model: Device, attributes: ['id', 'name'] }],
      group: ['EnergyLog.deviceId', 'Device.id', 'Device.name'],
      order: [[literal('total'), 'DESC']],
      raw: true,
      nest: true,
    });

    const result = rows.slice(0, topN).map((r) => ({
      deviceId: r.deviceId,
      deviceName: r.Device?.name ?? null,
      total: parseFloat(r.total) || 0,
    }));

    log('ENERGYLOG', 'TOP 디바이스 조회 결과', { count: result.length, topN });
    res.json(result);
  } catch (err) {
    log('ENERGYLOG', 'TOP 디바이스 조회 서버에러', { error: err.message });
    res.status(500).json({ message: 'TOP 디바이스 조회 실패', error: err.message });
  }
});

module.exports = router;
