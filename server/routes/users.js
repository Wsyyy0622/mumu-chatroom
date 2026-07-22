const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');

const router = express.Router();

/**
 * POST /api/users/register - 注册新用户
 * Body: { username, password, nickname?, avatar_color? }
 */
router.post('/register', (req, res) => {
  try {
    const { username, password, nickname, avatar_color } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码不能为空' });
    }

    if (username.length < 2 || username.length > 20) {
      return res.status(400).json({ error: '用户名长度需在2-20个字符之间' });
    }

    const existing = db.getUserByUsername(username);
    if (existing) {
      return res.status(409).json({ error: '用户名已存在' });
    }

    const id = uuidv4();
    const user = db.createUser({ id, username, nickname: nickname || username, password, avatar_color });
    db.updateLastSeen(id);

    res.status(201).json({
      id: user.id,
      username: user.username,
      nickname: user.nickname,
      avatar: user.avatar,
      avatar_color: user.avatar_color,
      role: user.role
    });
  } catch (err) {
    console.error('注册失败:', err);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

/**
 * POST /api/users/login - 用户登录
 * Body: { username, password }
 */
router.post('/login', (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码不能为空' });
    }

    const user = db.getUserByUsername(username);
    if (!user || user.password !== password) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    db.updateLastSeen(user.id);

    res.json({
      id: user.id,
      username: user.username,
      nickname: user.nickname,
      avatar: user.avatar,
      avatar_color: user.avatar_color,
      role: user.role
    });
  } catch (err) {
    console.error('登录失败:', err);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

/**
 * PUT /api/users/avatar - 更新头像(base64)
 * Body: { userId, avatar }
 */
router.put('/avatar', (req, res) => {
  try {
    const { userId, avatar } = req.body;
    if (!userId) return res.status(400).json({ error: '用户ID不能为空' });
    db.updateAvatar(userId, avatar || '');
    res.json({ success: true });
  } catch (err) {
    console.error('更新头像失败:', err);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

/**
 * PUT /api/users/avatar-color - 更新头像颜色
 * Body: { userId, color }
 */
router.put('/avatar-color', (req, res) => {
  try {
    const { userId, color } = req.body;
    if (!userId || !color) return res.status(400).json({ error: '参数不完整' });
    db.updateAvatarColor(userId, color);
    res.json({ success: true });
  } catch (err) {
    console.error('更新头像颜色失败:', err);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

/**
 * PUT /api/users/nickname - 更新昵称
 */
router.put('/nickname', (req, res) => {
  try {
    const { userId, nickname } = req.body;
    if (!userId || !nickname) return res.status(400).json({ error: '参数不完整' });
    db.updateNickname(userId, nickname);
    res.json({ success: true });
  } catch (err) {
    console.error('更新昵称失败:', err);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

/**
 * GET /api/users/online - 获取在线用户列表
 */
router.get('/online', (req, res) => {
  try {
    const users = db.getOnlineUsers();
    res.json(users);
  } catch (err) {
    console.error('获取在线用户失败:', err);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

/**
 * GET /api/users/all - 获取所有用户（管理员用）
 */
router.get('/all', (req, res) => {
  try {
    const users = db.getAllUsers();
    res.json(users);
  } catch (err) {
    console.error('获取用户列表失败:', err);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

/**
 * GET /api/users/:id - 获取用户信息
 */
router.get('/:id', (req, res) => {
  try {
    const user = db.getUserById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }
    res.json(user);
  } catch (err) {
    console.error('获取用户信息失败:', err);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

module.exports = router;
