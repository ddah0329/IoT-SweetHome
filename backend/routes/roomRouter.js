// backend/routes/roomRouter.js
const express = require('express');
const router = express.Router();
const { Room, Device } = require('../models');

router.get('/', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    log('ROOM', '방 목록 조회', {});
    const rooms = await Room.findAll();
    log('ROOM', '방 목록 조회 결과', { count: rooms.length });
    res.json(rooms);
  } catch (err) {
    log('ROOM', '방 목록 조회 서버에러', { error: err.message });
    res.status(500).json({ message: '방 목록 조회 실패', error: err.message });
  }
});

router.post('/', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const { name, description, userId } = req.body;
    log('ROOM', '방 생성 요청', { name, description, userId });

    if (!name || !userId) {
      log('ROOM', '방 생성 실패(필수값 누락)', { name, userId });
      return res.status(400).json({ message: 'name, userId는 필수입니다.' });
    }

    const room = await Room.create({ name, description: description || null, userId });
    log('ROOM', '방 생성 성공', { id: room.id, name: room.name, userId: room.userId });
    res.status(201).json(room);
  } catch (err) {
    log('ROOM', '방 생성 서버에러', { error: err.message });
    res.status(500).json({ message: '방 생성 실패', error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    log('ROOM', '방 상세 조회 요청', { id });

    const room = await Room.findByPk(id);
    if (!room) {
      log('ROOM', '방 상세 조회 실패(없음)', { id });
      return res.status(404).json({ message: '방을 찾을 수 없습니다.' });
    }

    log('ROOM', '방 상세 조회 성공', { id });
    res.json(room);
  } catch (err) {
    log('ROOM', '방 상세 조회 서버에러', { error: err.message });
    res.status(500).json({ message: '방 상세 조회 실패', error: err.message });
  }
});

router.get('/:id/devices', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const roomId = Number(req.params.id);
    log('ROOM', '방의 디바이스 목록 조회 요청', { roomId });

    const devices = await Device.findAll({ where: { roomId } });
    log('ROOM', '방의 디바이스 목록 조회 결과', { roomId, count: devices.length });
    res.json(devices);
  } catch (err) {
    log('ROOM', '방의 디바이스 목록 조회 서버에러', { error: err.message });
    res.status(500).json({ message: '방의 디바이스 목록 조회 실패', error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    const { name, description } = req.body;
    log('ROOM', '방 수정 요청', { id, name, description });

    const room = await Room.findByPk(id);
    if (!room) {
      log('ROOM', '방 수정 실패(없음)', { id });
      return res.status(404).json({ message: '방을 찾을 수 없습니다.' });
    }

    if (name !== undefined) room.name = name;
    if (description !== undefined) room.description = description;
    await room.save();

    log('ROOM', '방 수정 성공', { id });
    res.json(room);
  } catch (err) {
    log('ROOM', '방 수정 서버에러', { error: err.message });
    res.status(500).json({ message: '방 수정 실패', error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    log('ROOM', '방 삭제 요청', { id });

    const room = await Room.findByPk(id);
    if (!room) {
      log('ROOM', '방 삭제 실패(없음)', { id });
      return res.status(404).json({ message: '방을 찾을 수 없습니다.' });
    }

    await room.destroy();
    log('ROOM', '방 삭제 성공', { id });
    res.json({ message: '방이 삭제되었습니다.' });
  } catch (err) {
    log('ROOM', '방 삭제 서버에러', { error: err.message });
    res.status(500).json({ message: '방 삭제 실패', error: err.message });
  }
});

module.exports = router;
