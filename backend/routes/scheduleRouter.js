// backend/routes/scheduleRouter.js
const express = require('express');
const router = express.Router();
const { Schedule } = require('../models');

router.get('/', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    log('SCHEDULE', '스케줄 목록 조회', {});
    const rows = await Schedule.findAll({ order: [['id', 'DESC']] });
    log('SCHEDULE', '스케줄 목록 조회 결과', { count: rows.length });
    res.json(rows);
  } catch (err) {
    log('SCHEDULE', '스케줄 목록 조회 서버에러', { error: err.message });
    res.status(500).json({ message: '스케줄 목록 조회 실패', error: err.message });
  }
});

// ✅ 추가: 방(roomId) 기준 스케줄 목록
router.get('/room/:roomId', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const roomId = Number(req.params.roomId);
    log('SCHEDULE', '방별 스케줄 목록 조회 요청', { roomId });

    const rows = await Schedule.findAll({
      where: { roomId },
      order: [['id', 'DESC']],
    });

    log('SCHEDULE', '방별 스케줄 목록 조회 결과', { roomId, count: rows.length });
    res.json(rows);
  } catch (err) {
    log('SCHEDULE', '방별 스케줄 목록 조회 서버에러', { error: err.message });
    res.status(500).json({ message: '방별 스케줄 목록 조회 실패', error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    log('SCHEDULE', '스케줄 상세 조회 요청', { id });

    const row = await Schedule.findByPk(id);
    if (!row) {
      log('SCHEDULE', '스케줄 상세 조회 실패(없음)', { id });
      return res.status(404).json({ message: '스케줄을 찾을 수 없습니다.' });
    }

    log('SCHEDULE', '스케줄 상세 조회 성공', row.toJSON());
    res.json(row);
  } catch (err) {
    log('SCHEDULE', '스케줄 상세 조회 서버에러', { error: err.message });
    res.status(500).json({ message: '스케줄 상세 조회 실패', error: err.message });
  }
});

router.post('/', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const { name, cron, action, roomId } = req.body;
    log('SCHEDULE', '스케줄 생성 요청', { name, cron, action, roomId });

    if (!name || !cron || !action || !roomId) {
      log('SCHEDULE', '스케줄 생성 실패(필수값 누락)', { name, cron, action, roomId });
      return res.status(400).json({ message: 'name, cron, action, roomId는 필수입니다.' });
    }

    const row = await Schedule.create({
      name,
      cron, // "HH:MM"
      action, // "turn_on" | "turn_off"
      isActive: true,
      roomId,
    });

    log('SCHEDULE', '스케줄 생성 성공', row.toJSON());
    res.status(201).json(row);
  } catch (err) {
    log('SCHEDULE', '스케줄 생성 서버에러', { error: err.message });
    res.status(500).json({ message: '스케줄 생성 실패', error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    const { name, cron, action, roomId } = req.body;
    log('SCHEDULE', '스케줄 수정 요청', { id, name, cron, action, roomId });

    const row = await Schedule.findByPk(id);
    if (!row) {
      log('SCHEDULE', '스케줄 수정 실패(없음)', { id });
      return res.status(404).json({ message: '스케줄을 찾을 수 없습니다.' });
    }

    if (name !== undefined) row.name = name;
    if (cron !== undefined) row.cron = cron;
    if (action !== undefined) row.action = action;
    if (roomId !== undefined) row.roomId = roomId;

    await row.save();

    log('SCHEDULE', '스케줄 수정 성공', row.toJSON());
    res.json(row);
  } catch (err) {
    log('SCHEDULE', '스케줄 수정 서버에러', { error: err.message });
    res.status(500).json({ message: '스케줄 수정 실패', error: err.message });
  }
});

router.patch('/:id/toggle', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    log('SCHEDULE', '스케줄 토글 요청', { id });

    const row = await Schedule.findByPk(id);
    if (!row) {
      log('SCHEDULE', '스케줄 토글 실패(없음)', { id });
      return res.status(404).json({ message: '스케줄을 찾을 수 없습니다.' });
    }

    row.isActive = !row.isActive;
    await row.save();

    log('SCHEDULE', row.isActive ? '스케줄 활성화' : '스케줄 비활성화', row.toJSON());
    res.json(row);
  } catch (err) {
    log('SCHEDULE', '스케줄 토글 서버에러', { error: err.message });
    res.status(500).json({ message: '스케줄 토글 실패', error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    log('SCHEDULE', '스케줄 삭제 요청', { id });

    const row = await Schedule.findByPk(id);
    if (!row) {
      log('SCHEDULE', '스케줄 삭제 실패(없음)', { id });
      return res.status(404).json({ message: '스케줄을 찾을 수 없습니다.' });
    }

    await row.destroy();
    log('SCHEDULE', '스케줄 삭제 성공', { id });
    res.json({ message: '스케줄이 삭제되었습니다.' });
  } catch (err) {
    log('SCHEDULE', '스케줄 삭제 서버에러', { error: err.message });
    res.status(500).json({ message: '스케줄 삭제 실패', error: err.message });
  }
});

module.exports = router;
