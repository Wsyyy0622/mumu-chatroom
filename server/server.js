const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');
const { Server } = require('socket.io');
const { v4: uuidv4 } = require('uuid');
const db = require('./db/database');

const usersRouter = require('./routes/users');
const messagesRouter = require('./routes/messages');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// ========== 中间件 ==========
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// 请求日志
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// ========== API 路由 ==========
app.use('/api/users', usersRouter);
app.use('/api/messages', messagesRouter);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// ========== 生产环境: 服务前端静态文件 ==========
const clientDist = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientDist));

// SPA 回退: 所有非 API 请求返回 index.html
app.get('*', (req, res) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
    return res.status(404).json({ error: 'Not found' });
  }
  res.sendFile(path.join(clientDist, 'index.html'));
});

// ========== Socket.IO 实时通信 ==========
const onlineUsers = new Map(); // socketId -> userInfo
// Map userId -> Set of socketIds (支持多设备)
const userSockets = new Map();

io.on('connection', (socket) => {
  console.log(`用户连接: ${socket.id}`);

  // 用户加入聊天
  socket.on('user:join', (userInfo) => {
    onlineUsers.set(socket.id, userInfo);
    
    // 记录用户的所有socket连接
    if (!userSockets.has(userInfo.id)) {
      userSockets.set(userInfo.id, new Set());
    }
    userSockets.get(userInfo.id).add(socket.id);
    
    socket.broadcast.emit('system:message', {
      id: uuidv4(),
      type: 'system',
      content: `${userInfo.nickname || userInfo.username} 加入了聊天室`,
      created_at: new Date().toISOString()
    });
    io.emit('users:online', Array.from(onlineUsers.values()));
    console.log(`${userInfo.username} 加入了聊天室`);
  });

  // 发送公共消息
  socket.on('message:send', (data) => {
    const { userId, username, nickname, content, type = 'text', fileName, fileSize, fileMimeType } = data;

    if (!content || !content.trim()) return;

    const id = uuidv4();
    const message = db.createMessage({
      id,
      userId,
      username,
      nickname: nickname || username,
      content: content.trim(),
      type,
      fileName: fileName || null,
      fileSize: fileSize || null,
      fileMimeType: fileMimeType || null
    });

    db.updateLastSeen(userId);

    io.emit('message:new', message);

    const userInfo = onlineUsers.get(socket.id);
    if (userInfo) {
      onlineUsers.set(socket.id, { ...userInfo, lastActive: Date.now() });
    }
  });

  // 发送私聊消息
  socket.on('private:send', (data) => {
    const { userId, username, nickname, content, toUserId, toUsername, type = 'private' } = data;

    if (!content || !content.trim() || !toUserId) return;

    const id = uuidv4();
    const message = db.createMessage({
      id,
      userId,
      username,
      nickname: nickname || username,
      content: content.trim(),
      type: 'private',
      toUserId,
      toUsername
    });

    db.updateLastSeen(userId);

    // 发送给发送者
    const senderSockets = userSockets.get(userId);
    if (senderSockets) {
      for (const sid of senderSockets) {
        io.to(sid).emit('private:new', { ...message, isMine: true });
      }
    }

    // 发送给接收者（所有设备）
    const receiverSockets = userSockets.get(toUserId);
    if (receiverSockets) {
      for (const sid of receiverSockets) {
        io.to(sid).emit('private:new', { ...message, isMine: false });
      }
    }

    const userInfo = onlineUsers.get(socket.id);
    if (userInfo) {
      onlineUsers.set(socket.id, { ...userInfo, lastActive: Date.now() });
    }
  });

  // 用户正在输入（公共）
  socket.on('user:typing', (userInfo) => {
    socket.broadcast.emit('user:typing', {
      username: userInfo.username,
      nickname: userInfo.nickname || userInfo.username
    });
  });

  socket.on('user:stopTyping', (userInfo) => {
    socket.broadcast.emit('user:stopTyping', {
      username: userInfo.username
    });
  });

  // 用户正在输入（私聊）
  socket.on('private:typing', (data) => {
    const { toUserId, username, nickname } = data;
    const targetSockets = userSockets.get(toUserId);
    if (targetSockets) {
      for (const sid of targetSockets) {
        io.to(sid).emit('private:typing', { username, nickname });
      }
    }
  });

  socket.on('private:stopTyping', (data) => {
    const { toUserId, username } = data;
    const targetSockets = userSockets.get(toUserId);
    if (targetSockets) {
      for (const sid of targetSockets) {
        io.to(sid).emit('private:stopTyping', { username });
      }
    }
  });

  // 消息被管理员删除
  socket.on('message:deleted', (messageId) => {
    io.emit('message:deleted', messageId);
  });

  // 断开连接
  socket.on('disconnect', () => {
    const userInfo = onlineUsers.get(socket.id);
    if (userInfo) {
      // 从用户socket集合中移除
      const sockets = userSockets.get(userInfo.id);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          userSockets.delete(userInfo.id);
        }
      }

      // 检查是否还有其他设备连接
      if (!userSockets.has(userInfo.id)) {
        socket.broadcast.emit('system:message', {
          id: uuidv4(),
          type: 'system',
          content: `${userInfo.nickname || userInfo.username} 离开了聊天室`,
          created_at: new Date().toISOString()
        });
      }
      
      onlineUsers.delete(socket.id);
      io.emit('users:online', Array.from(onlineUsers.values()));
      console.log(`${userInfo.username} 离开了聊天室`);
    }
  });
});

// ========== 启动服务器 ==========
const PORT = process.env.PORT || 3001;

async function start() {
  await db.initialize();
  
  server.listen(PORT, () => {
    console.log('========================================');
    console.log(`  mumu聊天室 服务器已启动`);
    console.log(`  HTTP:    http://localhost:${PORT}`);
    console.log(`  API:     http://localhost:${PORT}/api`);
    console.log(`  Socket:  ws://localhost:${PORT}`);
    console.log('========================================');
  });
}

start().catch(err => {
  console.error('启动失败:', err);
  process.exit(1);
});
