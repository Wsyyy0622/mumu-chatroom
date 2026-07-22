const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');

const router = express.Router();

/**
 * GET /api/messages - 获取公共聊天历史消息
 * Query: ?limit=50&beforeId=xxx
 */
router.get('/', (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const beforeId = req.query.beforeId || null;
    const messages = db.getMessages(limit, beforeId);
    res.json(messages);
  } catch (err) {
    console.error('获取消息失败:', err);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

/**
 * GET /api/messages/search - 搜索消息
 * Query: ?keyword=xxx&limit=50
 */
router.get('/search', (req, res) => {
  try {
    const keyword = req.query.keyword || '';
    if (!keyword.trim()) {
      return res.json([]);
    }
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const messages = db.searchMessages(keyword.trim(), limit);
    res.json(messages);
  } catch (err) {
    console.error('搜索消息失败:', err);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

/**
 * GET /api/messages/private - 获取私聊消息
 * Query: ?userId1=xxx&userId2=xxx&limit=50
 */
router.get('/private', (req, res) => {
  try {
    const { userId1, userId2 } = req.query;
    if (!userId1 || !userId2) {
      return res.status(400).json({ error: '需要两个用户ID' });
    }
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const messages = db.getPrivateMessages(userId1, userId2, limit);
    res.json(messages);
  } catch (err) {
    console.error('获取私聊消息失败:', err);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

/**
 * POST /api/messages - 发送消息（公共/私聊/文件）
 * Body: { userId, username, nickname, content, type?, toUserId?, toUsername?, fileName?, fileSize?, fileMimeType? }
 */
router.post('/', (req, res) => {
  try {
    const { userId, username, nickname, content, type, toUserId, toUsername, fileName, fileSize, fileMimeType } = req.body;

    if (!userId || !username || !content) {
      return res.status(400).json({ error: '用户ID、用户名和内容不能为空' });
    }

    if (content.length > 500000) {
      return res.status(400).json({ error: '内容过大' });
    }

    const id = uuidv4();
    const message = db.createMessage({
      id,
      userId,
      username,
      nickname: nickname || username,
      content,
      type: type || 'text',
      toUserId: toUserId || null,
      toUsername: toUsername || null,
      fileName: fileName || null,
      fileSize: fileSize || null,
      fileMimeType: fileMimeType || null
    });

    db.updateLastSeen(userId);

    res.status(201).json(message);
  } catch (err) {
    console.error('发送消息失败:', err);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

/**
 * DELETE /api/messages/:id - 删除消息
 */
router.delete('/:id', (req, res) => {
  try {
    db.deleteMessage(req.params.id);
    res.json({ success: true });
  } catch (err) {
    console.error('删除消息失败:', err);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

module.exports = router;
