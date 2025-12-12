// backend/routes/scheduleRouter.js
const express = require('express');
const router = express.Router();
const { Schedule, Room } = require('../models');

// 1) 스케줄 목록
router.get('/', async (req, res) => {
  const schedules = await Schedule.findAll({ include: [Room] });
  res.json(schedules);
});

// 2) 스케줄 생성
router.post('/', async (req, res) => {
  const { name, cron, action, roomId } = req.body;
  try {
    const schedule = await Schedule.create({
      name,
      cron, // "HH:MM" 형식
      action, // "turn_on" / "turn_off"
      roomId,
      isActive: true,
    });
    res.status(201).json(schedule);
  } catch (err) {
    res.status(400).json({
      message: '스케줄 생성에 실패했습니다.',
      error: err.message,
    });
  }
});

// 3) 단일 스케줄 조회
router.get('/:id', async (req, res) => {
  const schedule = await Schedule.findByPk(req.params.id, { include: [Room] });
  if (!schedule)
    return res.status(404).json({ message: '스케줄을 찾을 수 없습니다.' });
  res.json(schedule);
});

// 4) 스케줄 수정
router.put('/:id', async (req, res) => {
  const { name, cron, action, isActive } = req.body;
  const schedule = await Schedule.findByPk(req.params.id);
  if (!schedule)
    return res.status(404).json({ message: '스케줄을 찾을 수 없습니다.' });

  schedule.name = name ?? schedule.name;
  schedule.cron = cron ?? schedule.cron;
  schedule.action = action ?? schedule.action;
  if (isActive !== undefined) schedule.isActive = isActive;

  await schedule.save();
  res.json(schedule);
});

// 5) 스케줄 삭제
router.delete('/:id', async (req, res) => {
  const schedule = await Schedule.findByPk(req.params.id);
  if (!schedule)
    return res.status(404).json({ message: '스케줄을 찾을 수 없습니다.' });

  await schedule.destroy();
  res.json({ message: '스케줄이 삭제되었습니다.' });
});

// 6) 활성/비활성 토글 (프론트에서 사용하는 API)
router.patch('/:id/toggle', async (req, res) => {
  const schedule = await Schedule.findByPk(req.params.id);
  if (!schedule)
    return res.status(404).json({ message: '스케줄을 찾을 수 없습니다.' });

  schedule.isActive = !schedule.isActive;
  await schedule.save();
  res.json(schedule);
});

module.exports = router;
