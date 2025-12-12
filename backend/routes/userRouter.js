// backend/routes/userRouter.js
const express = require('express');
const router = express.Router();
const { User } = require('../models');

// 1) 회원가입
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    const user = await User.create({ email, password, name });
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ message: 'Register failed', error: err.message });
  }
});

// 2) 로그인 (단순 예제: 비밀번호 평문 비교)
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ where: { email, password } });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  res.json({ message: 'Login success', user });
});

// 3) 모든 유저 조회 (관리자용)
router.get('/', async (req, res) => {
  const users = await User.findAll();
  res.json(users);
});

// 4) 특정 유저 조회
router.get('/:id', async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

// 5) 유저 정보 수정
router.put('/:id', async (req, res) => {
  const { name, password } = req.body;
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  user.name = name ?? user.name;
  user.password = password ?? user.password;
  await user.save();
  res.json(user);
});

// 6) 유저 삭제
router.delete('/:id', async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  await user.destroy();
  res.json({ message: 'User deleted' });
});

module.exports = router;
