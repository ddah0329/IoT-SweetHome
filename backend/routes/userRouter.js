// backend/routes/userRouter.js
const express = require('express');
const router = express.Router();
const { User } = require('../models');

// 회원가입
router.post('/register', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const { email, password, name } = req.body;

    log('USER', '회원가입 요청', { email, name });

    if (!email || !password || !name) {
      log('USER', '회원가입 실패(필수값 누락)', { email, name });
      return res.status(400).json({ message: 'email, password, name은 필수입니다.' });
    }

    const exists = await User.findOne({ where: { email } });
    if (exists) {
      log('USER', '회원가입 실패(중복 이메일)', { email });
      return res.status(400).json({
        message: '회원가입에 실패했습니다.',
        error: '이미 등록된 이메일입니다.',
      });
    }

    const user = await User.create({ email, password, name });

    log('USER', '회원가입 성공', { id: user.id, email: user.email, name: user.name });
    return res.status(201).json({
      message: '회원가입에 성공했습니다.',
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (err) {
    req.app.locals.apiLog('USER', '회원가입 서버에러', { error: err.message });
    return res.status(500).json({ message: '회원가입에 실패했습니다.', error: err.message });
  }
});

// 로그인
router.post('/login', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const { email, password } = req.body;

    log('USER', '로그인 요청', { email });

    if (!email || !password) {
      log('USER', '로그인 실패(필수값 누락)', { email });
      return res.status(400).json({ message: 'email, password는 필수입니다.' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user || user.password !== password) {
      log('USER', '로그인 실패(인증 실패)', { email });
      return res.status(401).json({ message: '이메일 또는 비밀번호가 올바르지 않습니다.' });
    }

    log('USER', '로그인 성공', { id: user.id, email: user.email, name: user.name });
    return res.json({
      message: '로그인에 성공했습니다.',
      user: { id: user.id, email: user.email, name: user.name },
    });
  } catch (err) {
    log('USER', '로그인 서버에러', { error: err.message });
    return res.status(500).json({ message: '로그인에 실패했습니다.', error: err.message });
  }
});

// 사용자 목록
router.get('/', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    log('USER', '사용자 목록 조회', {});
    const users = await User.findAll({ attributes: ['id', 'email', 'name', 'createdAt'] });
    log('USER', '사용자 목록 조회 결과', { count: users.length });
    res.json(users);
  } catch (err) {
    log('USER', '사용자 목록 조회 서버에러', { error: err.message });
    res.status(500).json({ message: '사용자 조회 실패', error: err.message });
  }
});

// 사용자 단일 조회
router.get('/:id', async (req, res) => {
  const log = req.app.locals.apiLog;
  try {
    const id = Number(req.params.id);
    log('USER', '사용자 조회 요청', { id });

    const user = await User.findByPk(id, { attributes: ['id', 'email', 'name', 'createdAt'] });
    if (!user) {
      log('USER', '사용자 조회 실패(없음)', { id });
      return res.status(404).json({ message: '사용자를 찾을 수 없습니다.' });
    }

    log('USER', '사용자 조회 성공', { id: user.id });
    res.json(user);
  } catch (err) {
    log('USER', '사용자 조회 서버에러', { error: err.message });
    res.status(500).json({ message: '사용자 조회 실패', error: err.message });
  }
});

module.exports = router;
