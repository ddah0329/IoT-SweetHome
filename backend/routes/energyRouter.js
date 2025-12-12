// backend/routes/energyRouter.js
const express = require('express');
const router = express.Router();
const { EnergyLog, Device } = require('../models');
const { Op } = require('sequelize');

// 1) 에너지 로그 전체
router.get('/', async (req, res) => {
  const logs = await EnergyLog.findAll({ include: [Device] });
  res.json(logs);
});

// 2) 특정 디바이스 에너지 로그
router.get('/device/:deviceId', async (req, res) => {
  const logs = await EnergyLog.findAll({
    where: { deviceId: req.params.deviceId },
    order: [['loggedAt', 'ASC']]
  });
  res.json(logs);
});

// 3) 에너지 로그 추가
router.post('/', async (req, res) => {
  const { deviceId, amount, loggedAt } = req.body;
  try {
    const log = await EnergyLog.create({
      deviceId,
      amount,
      loggedAt: loggedAt ? new Date(loggedAt) : new Date()
    });
    res.status(201).json(log);
  } catch (err) {
    res.status(400).json({ message: 'Create energy log failed', error: err.message });
  }
});

// 4) 특정 기간 합계 (쿼리 파라미터: from, to)
router.get('/summary', async (req, res) => {
  const { from, to } = req.query;
  const where = {};
  if (from || to) {
    where.loggedAt = {};
    if (from) where.loggedAt[Op.gte] = new Date(from);
    if (to) where.loggedAt[Op.lte] = new Date(to);
  }
  const logs = await EnergyLog.findAll({ where });
  const total = logs.reduce((sum, l) => sum + l.amount, 0);
  res.json({ total, count: logs.length });
});

// 5) 로그 삭제
router.delete('/:id', async (req, res) => {
  const log = await EnergyLog.findByPk(req.params.id);
  if (!log) return res.status(404).json({ message: 'Energy log not found' });

  await log.destroy();
  res.json({ message: 'Energy log deleted' });
});

// 6) 디바이스별 오늘 사용량 (단순 예제: 오늘 00시~지금)
router.get('/today/device/:deviceId', async (req, res) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const logs = await EnergyLog.findAll({
    where: {
      deviceId: req.params.deviceId,
      loggedAt: { [Op.gte]: start }
    }
  });
  const total = logs.reduce((sum, l) => sum + l.amount, 0);
  res.json({ deviceId: req.params.deviceId, totalToday: total });
});

module.exports = router;
