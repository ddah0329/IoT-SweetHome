// backend/routes/roomRouter.js
const express = require('express');
const router = express.Router();
const { Room, Device } = require('../models');

// 1) 방 목록 조회
router.get('/', async (req, res) => {
  const rooms = await Room.findAll();
  res.json(rooms);
});

// 2) 방 생성
router.post('/', async (req, res) => {
  const { name, description, userId } = req.body;
  try {
    const room = await Room.create({ name, description, userId });
    res.status(201).json(room);
  } catch (err) {
    res.status(400).json({
      message: '방 생성에 실패했습니다.',
      error: err.message,
    });
  }
});

// 3) 방 상세 조회
router.get('/:id', async (req, res) => {
  const room = await Room.findByPk(req.params.id, { include: [Device] });
  if (!room) return res.status(404).json({ message: '방을 찾을 수 없습니다.' });
  res.json(room);
});

// 4) 방 수정
router.put('/:id', async (req, res) => {
  const { name, description } = req.body;
  const room = await Room.findByPk(req.params.id);
  if (!room) return res.status(404).json({ message: '방을 찾을 수 없습니다.' });

  room.name = name ?? room.name;
  room.description = description ?? room.description;
  await room.save();
  res.json(room);
});

// 5) 방 삭제
router.delete('/:id', async (req, res) => {
  const room = await Room.findByPk(req.params.id);
  if (!room) return res.status(404).json({ message: '방을 찾을 수 없습니다.' });

  await room.destroy();
  res.json({ message: '방이 삭제되었습니다.' });
});

// 6) 특정 방의 디바이스 목록
router.get('/:id/devices', async (req, res) => {
  const devices = await Device.findAll({ where: { roomId: req.params.id } });
  res.json(devices);
});

module.exports = router;
