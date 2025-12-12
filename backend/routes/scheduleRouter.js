// backend/routes/scheduleRouter.js
const express = require('express');
const router = express.Router();
const { Schedule } = require('../models');

// 1) 스케줄 목록
router.get('/', async (req, res) => {
  const schedules = await Schedule.findAll();
  res.json(schedules);
});

// 2) 스케줄 생성
router.post('/', async (req, res) => {
  const { name, cron, action, roomId } = req.body;
  try {
    const schedule = await Schedule.create({ name, cron, action, roomId });
    res.status(201).json(schedule);
  } catch (err) {
    res.status(400).json({ message: 'Create schedule failed', error: err.message });
  }
});

// 3) 스케줄 상세
router.get('/:id', async (req, res) => {
  const schedule = await Schedule.findByPk(req.params.id);
  if (!schedule) return res.status(404).json({ message: 'Schedule not found' });
  res.json(schedule);
});

// 4) 스케줄 수정
router.put('/:id', async (req, res) => {
  const { name, cron, action, isActive } = req.body;
  const schedule = await Schedule.findByPk(req.params.id);
  if (!schedule) return res.status(404).json({ message: 'Schedule not found' });

  schedule.name = name ?? schedule.name;
  schedule.cron = cron ?? schedule.cron;
  schedule.action = action ?? schedule.action;
  schedule.isActive = isActive ?? schedule.isActive;
  await schedule.save();
  res.json(schedule);
});

// 5) 스케줄 삭제
router.delete('/:id', async (req, res) => {
  const schedule = await Schedule.findByPk(req.params.id);
  if (!schedule) return res.status(404).json({ message: 'Schedule not found' });

  await schedule.destroy();
  res.json({ message: 'Schedule deleted' });
});

// 6) 활성/비활성 토글
router.patch('/:id/toggle', async (req, res) => {
  const schedule = await Schedule.findByPk(req.params.id);
  if (!schedule) return res.status(404).json({ message: 'Schedule not found' });

  schedule.isActive = !schedule.isActive;
  await schedule.save();
  res.json(schedule);
});

module.exports = router;
