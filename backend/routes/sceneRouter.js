// backend/routes/sceneRouter.js
const express = require('express');
const router = express.Router();
const { Scene, Device, EnergyLog } = require('../models');

router.get('/', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    log('SCENE', '씬 목록 조회', {});
    const rows = await Scene.findAll({ order: [['id', 'DESC']] });
    log('SCENE', '씬 목록 조회 결과', { count: rows.length });
    res.json(rows);
  } catch (err) {
    log('SCENE', '씬 목록 조회 서버에러', { error: err.message });
    res.status(500).json({ message: '씬 목록 조회 실패', error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    log('SCENE', '씬 상세 조회 요청', { id });

    const row = await Scene.findByPk(id);
    if (!row) {
      log('SCENE', '씬 상세 조회 실패(없음)', { id });
      return res.status(404).json({ message: '씬을 찾을 수 없습니다.' });
    }

    log('SCENE', '씬 상세 조회 성공', row.toJSON());
    res.json(row);
  } catch (err) {
    log('SCENE', '씬 상세 조회 서버에러', { error: err.message });
    res.status(500).json({ message: '씬 상세 조회 실패', error: err.message });
  }
});

router.post('/', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const { name, description, configJson, userId } = req.body;
    log('SCENE', '씬 생성 요청', { name, description, userId, configJson });

    if (!name || !userId || !configJson) {
      log('SCENE', '씬 생성 실패(필수값 누락)', { name, userId });
      return res.status(400).json({ message: 'name, userId, configJson은 필수입니다.' });
    }

    const row = await Scene.create({
      name,
      description: description || null,
      configJson: typeof configJson === 'string' ? configJson : JSON.stringify(configJson),
      userId,
    });

    log('SCENE', '씬 생성 성공', row.toJSON());
    res.status(201).json(row);
  } catch (err) {
    log('SCENE', '씬 생성 서버에러', { error: err.message });
    res.status(500).json({ message: '씬 생성 실패', error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    const { name, description, configJson } = req.body;
    log('SCENE', '씬 수정 요청', { id, name, description, configJson });

    const row = await Scene.findByPk(id);
    if (!row) {
      log('SCENE', '씬 수정 실패(없음)', { id });
      return res.status(404).json({ message: '씬을 찾을 수 없습니다.' });
    }

    if (name !== undefined) row.name = name;
    if (description !== undefined) row.description = description;
    if (configJson !== undefined) {
      row.configJson = typeof configJson === 'string' ? configJson : JSON.stringify(configJson);
    }
    await row.save();

    log('SCENE', '씬 수정 성공', row.toJSON());
    res.json(row);
  } catch (err) {
    log('SCENE', '씬 수정 서버에러', { error: err.message });
    res.status(500).json({ message: '씬 수정 실패', error: err.message });
  }
});

router.get('/:id/preview', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    log('SCENE', '씬 미리보기 요청', { id });

    const scene = await Scene.findByPk(id);
    if (!scene) {
      log('SCENE', '씬 미리보기 실패(없음)', { id });
      return res.status(404).json({ message: '씬을 찾을 수 없습니다.' });
    }

    let config = [];
    try {
      config = JSON.parse(scene.configJson);
      if (!Array.isArray(config)) throw new Error('configJson must be array');
    } catch (e) {
      log('SCENE', '씬 미리보기 실패(configJson 파싱 실패)', { id, error: e.message });
      return res.status(400).json({ message: '씬 구성(configJson)이 올바르지 않습니다.' });
    }

    const deviceIds = config.map((x) => Number(x.deviceId)).filter(Boolean);
    const devices = await Device.findAll({ where: { id: deviceIds } });
    const map = new Map(devices.map((d) => [d.id, d.name]));

    const preview = config.map((x) => ({
      deviceId: Number(x.deviceId),
      deviceName: map.get(Number(x.deviceId)) || null,
      status: x.status === 'on' ? 'on' : 'off',
    }));

    log('SCENE', '씬 미리보기 성공', { sceneId: id, items: preview.length });
    res.json({ sceneId: id, name: scene.name, preview });
  } catch (err) {
    log('SCENE', '씬 미리보기 서버에러', { error: err.message });
    res.status(500).json({ message: '씬 미리보기 실패', error: err.message });
  }
});

// 씬 적용
router.post('/:id/apply', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    log('SCENE', '씬 적용 요청', { id });

    const scene = await Scene.findByPk(id);
    if (!scene) {
      log('SCENE', '씬 적용 실패(없음)', { id });
      return res.status(404).json({ message: '씬을 찾을 수 없습니다.' });
    }

    let config;
    try {
      config = JSON.parse(scene.configJson);
      if (!Array.isArray(config)) throw new Error('configJson must be array');
    } catch (e) {
      log('SCENE', '씬 적용 실패(configJson 파싱 실패)', { id, error: e.message });
      return res.status(400).json({ message: '씬 구성(configJson)이 올바르지 않습니다.' });
    }

    const now = new Date();
    const changed = [];

    for (const item of config) {
      const deviceId = Number(item.deviceId);
      const targetStatus = item.status === 'on' ? 'on' : 'off';

      const device = await Device.findByPk(deviceId);
      if (!device) continue;

      // ON->OFF면 에너지 기록
      if (device.status === 'on' && targetStatus === 'off' && device.lastOnAt) {
        const powerW = device.powerW || 100;
        const hours = (now.getTime() - device.lastOnAt.getTime()) / (1000 * 60 * 60);
        const amountKWh = (powerW / 1000) * hours;

        await EnergyLog.create({ deviceId: device.id, amount: amountKWh, loggedAt: now });

        log('ENERGYLOG', '에너지 기록 생성(씬 적용으로 OFF)', {
          deviceId: device.id,
          hours,
          powerW,
          amountKWh,
        });
      }

      if (device.status !== targetStatus) {
        device.status = targetStatus;
        device.lastOnAt = targetStatus === 'on' ? now : null;
        await device.save();
        changed.push({ deviceId: device.id, status: device.status });
      }
    }

    log('SCENE', '씬 적용 완료', { sceneId: id, changedCount: changed.length, changed });
    res.json({ message: '씬이 적용되었습니다.', changed });
  } catch (err) {
    log('SCENE', '씬 적용 서버에러', { error: err.message });
    res.status(500).json({ message: '씬 적용 실패', error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    log('SCENE', '씬 삭제 요청', { id });

    const row = await Scene.findByPk(id);
    if (!row) {
      log('SCENE', '씬 삭제 실패(없음)', { id });
      return res.status(404).json({ message: '씬을 찾을 수 없습니다.' });
    }

    await row.destroy();
    log('SCENE', '씬 삭제 성공', { id });
    res.json({ message: '씬이 삭제되었습니다.' });
  } catch (err) {
    log('SCENE', '씬 삭제 서버에러', { error: err.message });
    res.status(500).json({ message: '씬 삭제 실패', error: err.message });
  }
});

module.exports = router;
