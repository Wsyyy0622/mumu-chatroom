import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import Login from './components/Login';
import ChatRoom from './components/ChatRoom';

// 生产环境使用同域名（空字符串），开发环境通过 Vite proxy 连接
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || '';

function App() {
  const [user, setUser] = useState(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    // 检查本地存储的登录信息
    const savedUser = localStorage.getItem('mumu_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('mumu_user');
      }
    }
  }, []);

  useEffect(() => {
    if (!user) return;

    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    // 通知服务器用户已加入
    newSocket.emit('user:join', {
      id: user.id,
      username: user.username,
      nickname: user.nickname,
      role: user.role,
      avatar_color: user.avatar_color
    });

    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('mumu_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    if (socket) {
      socket.disconnect();
    }
    setUser(null);
    setSocket(null);
    localStorage.removeItem('mumu_user');
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return <ChatRoom user={user} socket={socket} onLogout={handleLogout} />;
}

export default App;
