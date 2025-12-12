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
    res.status(400).json({
      message: '회원가입에 실패했습니다.',
      error: err.message,
    });
  }
});

// 2) 로그인 (단순 예제: 비밀번호 평문 비교)
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ where: { email, password } });
  if (!user)
    return res.status(401).json({ message: '이메일 또는 비밀번호가 올바르지 않습니다.' });
  res.json({ message: '로그인에 성공했습니다.', user });
});

// 3) 모든 유저 조회 (관리자용)
router.get('/', async (req, res) => {
  const users = await User.findAll();
  res.json(users);
});

// 4) 특정 유저 조회
router.get('/:id', async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ message: '사용자를 찾을 수 없습니다.' });
  res.json(user);
});

// 5) 유저 정보 수정
router.put('/:id', async (req, res) => {
  const { name, password } = req.body;
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ message: '사용자를 찾을 수 없습니다.' });

  user.name = name ?? user.name;
  user.password = password ?? user.password;
  await user.save();
  res.json(user);
});

// 6) 유저 삭제
router.delete('/:id', async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return res.status(404).json({ message: '사용자를 찾을 수 없습니다.' });

  await user.destroy();
  res.json({ message: '사용자가 삭제되었습니다.' });
});

module.exports = router;
