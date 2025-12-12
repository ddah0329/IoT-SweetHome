// backend/routes/sceneRouter.js
const express = require('express');
const router = express.Router();
const { Scene, Device } = require('../models');

// 1) 씬 목록
router.get('/', async (req, res) => {
  const scenes = await Scene.findAll();
  res.json(scenes);
});

// 2) 씬 생성
router.post('/', async (req, res) => {
  const { name, description, configJson, userId } = req.body;
  try {
    const scene = await Scene.create({ name, description, configJson, userId });
    res.status(201).json(scene);
  } catch (err) {
    res.status(400).json({ message: 'Create scene failed', error: err.message });
  }
});

// 3) 씬 상세
router.get('/:id', async (req, res) => {
  const scene = await Scene.findByPk(req.params.id);
  if (!scene) return res.status(404).json({ message: 'Scene not found' });
  res.json(scene);
});

// 4) 씬 수정
router.put('/:id', async (req, res) => {
  const { name, description, configJson } = req.body;
  const scene = await Scene.findByPk(req.params.id);
  if (!scene) return res.status(404).json({ message: 'Scene not found' });

  scene.name = name ?? scene.name;
  scene.description = description ?? scene.description;
  scene.configJson = configJson ?? scene.configJson;
  await scene.save();
  res.json(scene);
});

// 5) 씬 삭제
router.delete('/:id', async (req, res) => {
  const scene = await Scene.findByPk(req.params.id);
  if (!scene) return res.status(404).json({ message: 'Scene not found' });

  await scene.destroy();
  res.json({ message: 'Scene deleted' });
});

// 6) 씬 적용 (간단히: 설정을 파싱해서 디바이스 상태 변경)
router.post('/:id/apply', async (req, res) => {
  const scene = await Scene.findByPk(req.params.id);
  if (!scene) return res.status(404).json({ message: 'Scene not found' });

  const config = JSON.parse(scene.configJson); // [{deviceId, status}]
  for (const item of config) {
    const device = await Device.findByPk(item.deviceId);
    if (device) {
      device.status = item.status;
      await device.save();
    }
  }
  res.json({ message: 'Scene applied' });
});

module.exports = router;
