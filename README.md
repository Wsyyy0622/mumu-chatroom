# 💬 mumu聊天室

一个基于 React + Node.js + SQLite 的实时聊天室应用。

## 技术栈

| 层级 | 技术 |
|------|------|
| **前端** | React 18 + Vite |
| **后端** | Node.js + Express |
| **数据库** | SQLite (sql.js) |
| **实时通信** | Socket.IO |
| **HTTP 客户端** | Axios |

## 项目结构

```
mumu-chatroom/
├── client/                 # 前端 React 项目
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.jsx       # 登录/注册页面
│   │   │   └── ChatRoom.jsx    # 聊天室主界面
│   │   ├── App.jsx             # 主应用组件
│   │   └── App.css             # 全局样式
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── server/                 # 后端 Express 项目
│   ├── db/
│   │   └── database.js      # 数据库操作层
│   ├── routes/
│   │   ├── users.js         # 用户 API (注册/登录/在线)
│   │   └── messages.js      # 消息 API (发送/获取/删除)
│   ├── server.js            # 服务器入口 (HTTP + WebSocket)
│   └── package.json
└── README.md
```

## 快速开始

### 1. 安装依赖

```bash
# 后端
cd server
npm install

# 前端
cd ../client
npm install
```

### 2. 启动服务

**启动后端**（端口 3001）：
```bash
cd server
npm start
```

**启动前端**（端口 5173）：
```bash
cd client
npm run dev
```

### 3. 访问应用

打开浏览器访问 http://localhost:5173

## API 接口文档

### 健康检查
- `GET /api/health` - 服务器健康状态

### 用户
| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/users/register` | 注册新用户（支持 `avatar_color`） |
| POST | `/api/users/login` | 用户登录 |
| GET  | `/api/users/online` | 获取在线用户 |
| GET  | `/api/users/all` | 获取全部用户 |
| GET  | `/api/users/:id` | 获取用户信息 |
| PUT  | `/api/users/avatar` | 更新头像（base64） |
| PUT  | `/api/users/avatar-color` | 更新头像颜色 |
| PUT  | `/api/users/nickname` | 更新昵称 |

### 消息
| 方法 | 路径 | 说明 |
|------|------|------|
| GET  | `/api/messages` | 获取公共历史消息 |
| GET  | `/api/messages/search` | 搜索消息（?keyword=xxx） |
| GET  | `/api/messages/private` | 获取私聊消息（?userId1=xxx&userId2=xxx） |
| POST | `/api/messages` | 发送消息（支持文件/图片 base64） |
| DELETE | `/api/messages/:id` | 删除消息 |

### WebSocket 事件

| 事件 | 方向 | 说明 |
|------|------|------|
| `user:join` | Client → Server | 用户加入聊天室 |
| `message:send` | Client → Server | 发送公共消息（支持文件/图片） |
| `message:new` | Server → Client | 新公共消息广播 |
| `private:send` | Client → Server | 发送私聊消息 |
| `private:new` | Server → Client | 新私聊消息 |
| `private:typing` | Client/Server | 私聊输入提示 |
| `private:stopTyping` | Client/Server | 停止私聊输入 |
| `system:message` | Server → Client | 系统通知 |
| `users:online` | Server → Client | 在线用户更新 |
| `user:typing` | Client → Server | 正在输入提示 |
| `user:stopTyping` | Client → Server | 停止输入 |
| `message:deleted` | Client/Server | 消息被删除通知 |

## 功能特性

- ✅ 用户注册 / 登录（含头像颜色选择）
- ✅ 实时消息收发（Socket.IO）
- ✅ 在线用户列表 + 全部用户列表
- ✅ **私聊功能** - 点击用户头像即可私聊
- ✅ **Emoji 表情选择器** - 500+ 表情随意选
- ✅ **图片/文件发送** - 支持图片预览和文件下载
- ✅ **消息搜索** - 实时搜索聊天记录（关键词高亮）
- ✅ **管理员系统** - 第一个注册用户自动成为管理员，可删除任意消息
- ✅ **自定义头像颜色** - 点击头像即可更换颜色
- ✅ **深色模式** - 🌙/☀️ 一键切换
- ✅ 输入状态提示（公共 + 私聊）
- ✅ 系统消息通知（加入/离开）
- ✅ 响应式设计
- ✅ SQLite 持久化存储
