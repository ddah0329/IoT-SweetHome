// backend/routes/energyRouter.js
const express = require('express');
const router = express.Router();

// models 전체 가져오기
const db = require('../models');
const { EnergyLog, Device } = db;
const { Op, fn, col } = db.Sequelize;

/**
 * GET /restapi/api/energy/logs
 * 기간(from~to) 조건으로 에너지 로그 목록 조회
 * query:
 *   from: YYYY-MM-DD (optional)
 *   to:   YYYY-MM-DD (optional)
 */

router.get('/logs', async (req, res) => {
  try {
    const { from, to } = req.query;
    console.log('[ENERGY] GET /energy/logs', req.query);

    const where = {};
    if (from || to) {
      where.loggedAt = {};
      if (from) where.loggedAt[Op.gte] = new Date(from);
      if (to) where.loggedAt[Op.lte] = new Date(to + 'T23:59:59');
    }

    const logs = await EnergyLog.findAll({
      where,
      include: [{ model: Device, attributes: ['name'] }],
      order: [['loggedAt', 'DESC']],
    });

    res.json(logs);
  } catch (err) {
    console.error('[ENERGY] /logs 에러:', err);
    res.status(500).json({
      message: '에너지 로그 조회에 실패했습니다.',
      error: err.message,
    });
  }
});

/**
 * GET /restapi/api/energy/summary
 * 기간(from~to) 조건으로 총 사용량 + 디바이스별 사용량 요약
 * query:
 *   from: YYYY-MM-DD (optional)
 *   to:   YYYY-MM-DD (optional)
 *
 * response:
 *   {
 *     total: number,   // 전체 kWh 합
 *     count: number,   // 전체 로그 개수
 *     byDevice: [
 *       { deviceId, deviceName, total, count }
 *     ]
 *   }
 */


router.get('/summary', async (req, res) => {
  try {
    const { from, to } = req.query;
    console.log('[ENERGY] GET /energy/summary', req.query);

    const where = {};
    if (from || to) {
      where.loggedAt = {};
      if (from) where.loggedAt[Op.gte] = new Date(from);
      if (to) where.loggedAt[Op.lte] = new Date(to + 'T23:59:59');
    }

    /**
     * 핵심:
     *  - COUNT(EnergyLog.id) 로 명시해서 "Column 'id' is ambiguous" 해결
     *  - SUM(EnergyLog.amount) 도 명시
     *  - group: ['EnergyLog.deviceId', 'Device.id', 'Device.name'] 로 ONLY_FULL_GROUP_BY 대응
     *  - raw + nest 사용해서 row.Device.name 으로 접근 가능하게
     */
    const rows = await EnergyLog.findAll({
      where,
      attributes: [
        [col('EnergyLog.deviceId'), 'deviceId'],
        [fn('SUM', col('EnergyLog.amount')), 'total'],
        [fn('COUNT', col('EnergyLog.id')), 'count'],
      ],
      include: [
        {
          model: Device,
          attributes: ['id', 'name'],
        },
      ],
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

    return res.json({
      total: overallTotal,
      count: overallCount,
      byDevice,
    });
  } catch (err) {
    console.error('[ENERGY] /summary 에러:', err);
    return res.status(500).json({
      message: '에너지 요약 조회에 실패했습니다.',
      error: err.message,
    });
  }
});

module.exports = router;
