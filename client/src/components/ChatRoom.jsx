import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const AVATAR_COLORS = ['#667eea','#764ba2','#e74c3c','#2ecc71','#f39c12','#3498db','#1abc9c','#9b59b6','#e67e22','#2c3e50'];

const EMOJIS = ['😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇','🙂','😉','😌','😍','🥰','😘','😗','😋','😛','😜','🤪','😝','🤑','🤗','🤭','🤔','🤐','😐','😑','😶','😏','😒','🙄','😬','😮','😯','😲','😳','🥺','😢','😭','😤','😡','🤬','😈','👿','💀','☠️','💩','🤡','👹','👺','👻','👽','👾','🤖','🎃','😺','😸','😹','😻','😼','😽','🙀','😿','😾','💋','👋','🤚','🖐','✋','🖖','👌','🤌','🤏','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','👇','☝️','👍','👎','✊','👊','🤛','🤜','👏','🙌','👐','🤲','🤝','🙏','✍️','💅','🤳','💪','🦵','🦶','👂','🦻','👃','🧠','🦷','🦴','👀','👅','👄','❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❣️','💕','💞','💓','💗','💖','💘','💝','💟','👍','👎','👊','✊','🤛','🤜','👏','🙌','👐','🤲','🙏','✍️','💅','🤳','💪','🦵','🦶','👂','🦻','👃','🧠','🦷','🦴','👀','👅','👄','🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🙈','🙉','🙊','🐒','🐔','🐧','🐦','🐤','🐣','🐥','🦆','🦅','🦉','🦇','🐺','🐗','🐴','🦄','🐝','🐛','🦋','🐌','🐞','🐜','🦟','🦗','🕷','🦂','🐢','🐍','🦎','🦖','🦕','🐙','🦑','🦐','🦀','🐡','🐠','🐟','🐬','🐳','🐋','🦈','🐊','🐅','🐆','🦓','🦍','🐘','🦛','🦏','🐪','🐫','🦒','🦘','🐃','🐂','🐄','🐎','🐖','🐏','🐑','🦙','🐐','🦌','🐕','🐩','🦮','🐕‍🦺','🐈','🐓','🦃','🦚','🦜','🦢','🦩','🕊','🐇','🦝','🦡','🦨','🦦','🦥','🐁','🐀','🐿','🦔','🐾','🐉','🐲','🌵','🎄','🌲','🌳','🌴','🌱','🌿','☘️','🍀','🎍','🍃','🍂','🍁','🍄','🐚','🌾','💐','🌷','🌹','🥀','🌺','🌸','🌼','🌻','🌞','🌝','🌛','🌜','🌚','🌕','🌖','🌗','🌘','🌑','🌒','🌓','🌔','🌙','🌎','🌍','🌏','💫','⭐','🌟','✨','⚡','☄','💥','🔥','🌪','🌈','☀️','🌤','⛅','🌥','☁️','🌦','🌧','⛈','🌩','🌨','❄️','☃️','⛄','🌬','💨','💧','💦','☔','☂','🌊','🌫','🍏','🍎','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🫐','🍈','🍒','🍑','🥭','🍍','🥥','🥝','🍅','🍆','🥑','🥦','🥬','🥒','🌶','🫑','🌽','🥕','🫒','🧄','🧅','🥔','🍠','🥐','🍞','🥖','🥨','🧀','🥚','🍳','🥞','🧇','🥓','🥩','🍗','🍖','🦴','🌭','🍔','🍟','🍕','🫓','🥪','🥙','🧆','🌮','🌯','🥗','🥘','🫕','🥫','🍝','🍜','🍲','🍛','🍣','🍱','🥟','🦪','🍤','🍙','🍚','🍘','🍥','🥠','🥮','🍢','🍡','🍧','🍨','🍦','🥧','🧁','🍰','🎂','🍮','🍭','🍬','🍫','🍿','🍩','🍪','🌰','🥜','🍯','🥛','🍼','☕','🍵','🧃','🥤','🍶','🍺','🍻','🥂','🍷','🫗','🥃','🍸','🍹','🧉','🍾','🧊','🥄','🍴','🍽','🥣','🥡','🥢','🧂','🎉','🎊','🎈','🎁','🎀','🪄','🪅','🎃','🎄','🎆','🎇','✨','🎨','🎭','🎪','🎤','🎧','🎶','🎵','🎼','🎹','🥁','🎷','🎺','🎸','🎻','🪕','🎲','♟','🎯','🏀','⚽','⚾','🎾','🏐','🏉','🎱','🏓','🏸','🥊','🥋','⛸','🛷','🎿','⛷','🏂','🤺','🤼','🤸','🤾','🏌','🏇','🧘','🏄','🏊','🤽','🚣','🧗','🚵','🚴','🎪','🎭','🎨','🎬','🎤','🎧','🎼','🎹','🥁','🎷','🎺','🎸','🎻','🪕','🎲','♟','🎯','🏀','⚽','⚾','🎾','🏐','🏉','🎱','🏓','🏸','🥊','🥋','⛸','🛷','🎿','⛷','🏂','🤺','🤼','🤸','🤾','🏌','🏇','🧘','🏄','🏊','🤽','🚣','🧗','🚵','🚴','🚀','✈️','🚁','🛸','🚂','🚃','🚄','🚅','🚆','🚇','🚈','🚉','🚊','🚝','🚞','🚋','🚌','🚍','🚎','🚐','🚑','🚒','🚓','🚔','🚕','🚖','🚗','🚘','🚙','🛻','🚚','🚛','🚜','🏎','🏍','🛵','🛺','🚲','🛴','🛹','🛼','🚏','🛣','🛤','⛽','🛳','⛴','🛥','🚢','⚓','🪝','🚧','🚦','🚥']

function ChatRoom({ user, socket, onLogout }) {
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const [inputText, setInputText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [darkMode, setDarkMode] = useState(localStorage.getItem('mumu_dark') === 'true');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  const [sidebarTab, setSidebarTab] = useState('online'); // 'online' | 'all'
  const [privateChat, setPrivateChat] = useState(null); // { id, username, nickname, avatar_color }
  const [privateMessages, setPrivateMessages] = useState([]);
  const [privateTyping, setPrivateTyping] = useState(null);
  const [avatarColorPicker, setAvatarColorPicker] = useState(false);

  const messageListRef = useRef(null);
  const typingTimerRef = useRef(null);
  const isTypingRef = useRef(false);
  const fileInputRef = useRef(null);

  // 应用深色模式
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
    localStorage.setItem('mumu_dark', darkMode);
  }, [darkMode]);

  // 加载历史消息
  useEffect(() => {
    const loadMessages = async () => {
      try {
        const res = await axios.get(`${API_URL}/messages?limit=50`);
        setMessages(res.data);
      } catch (err) {
        console.error('加载消息失败:', err);
      }
    };
    loadMessages();
  }, []);

  // 加载所有用户列表（管理员用）
  useEffect(() => {
    const loadAllUsers = async () => {
      try {
        const res = await axios.get(`${API_URL}/users/all`);
        setAllUsers(res.data);
      } catch (err) { /* ignore */ }
    };
    loadAllUsers();
  }, []);

  // 加载私聊历史
  useEffect(() => {
    if (!privateChat) return;
    const loadPrivate = async () => {
      try {
        const res = await axios.get(`${API_URL}/messages/private`, {
          params: { userId1: user.id, userId2: privateChat.id }
        });
        setPrivateMessages(res.data);
      } catch (err) {
        console.error('加载私聊消息失败:', err);
      }
    };
    loadPrivate();
  }, [privateChat, user.id]);

  // Socket.IO 事件监听
  useEffect(() => {
    if (!socket) return;

    socket.on('message:new', (message) => {
      if (!privateChat) setMessages((prev) => [...prev, message]);
    });

    socket.on('system:message', (message) => {
      if (!privateChat) setMessages((prev) => [...prev, message]);
    });

    socket.on('private:new', (message) => {
      const chatPartnerId = message.user_id === user.id ? message.to_user_id : message.user_id;
      if (privateChat && privateChat.id === chatPartnerId) {
        setPrivateMessages((prev) => [...prev, message]);
      }
    });

    socket.on('users:online', (users) => {
      setOnlineUsers(users);
    });

    socket.on('user:typing', (data) => {
      if (data.username !== user.username && !privateChat) {
        setTypingUser(data.nickname);
      }
    });

    socket.on('user:stopTyping', (data) => {
      if (data.username !== user.username && !privateChat) {
        setTypingUser(null);
      }
    });

    socket.on('private:typing', (data) => {
      if (data.username !== user.username) setPrivateTyping(data.nickname);
    });

    socket.on('private:stopTyping', (data) => {
      if (data.username !== user.username) setPrivateTyping(null);
    });

    socket.on('message:deleted', (messageId) => {
      setMessages((prev) => prev.filter(m => m.id !== messageId));
      setPrivateMessages((prev) => prev.filter(m => m.id !== messageId));
    });

    return () => {
      socket.off('message:new');
      socket.off('system:message');
      socket.off('private:new');
      socket.off('users:online');
      socket.off('user:typing');
      socket.off('user:stopTyping');
      socket.off('private:typing');
      socket.off('private:stopTyping');
      socket.off('message:deleted');
    };
  }, [socket, user, privateChat]);

  // 自动滚动到底部
  useEffect(() => {
    if (messageListRef.current) {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
    }
  }, [messages, privateMessages]);

  // 发送消息（公共）
  const handleSend = useCallback(() => {
    const text = inputText.trim();
    if (!text || !socket) return;

    if (previewFile) {
      // 发送文件消息
      socket.emit('message:send', {
        userId: user.id,
        username: user.username,
        nickname: user.nickname,
        content: previewFile.data,
        type: previewFile.isImage ? 'image' : 'file',
        fileName: previewFile.name,
        fileSize: previewFile.size,
        fileMimeType: previewFile.type
      });
      setPreviewFile(null);
    } else {
      socket.emit('message:send', {
        userId: user.id,
        username: user.username,
        nickname: user.nickname,
        content: text
      });
    }

    setInputText('');
    if (isTypingRef.current) {
      socket.emit('user:stopTyping', { username: user.username });
      isTypingRef.current = false;
    }
  }, [inputText, socket, user, previewFile]);

  // 发送私聊消息
  const handlePrivateSend = useCallback(() => {
    const text = inputText.trim();
    if (!text || !socket || !privateChat) return;

    socket.emit('private:send', {
      userId: user.id,
      username: user.username,
      nickname: user.nickname,
      content: text,
      toUserId: privateChat.id,
      toUsername: privateChat.username
    });

    setInputText('');
    if (isTypingRef.current) {
      socket.emit('private:stopTyping', { toUserId: privateChat.id, username: user.username });
      isTypingRef.current = false;
    }
  }, [inputText, socket, user, privateChat]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (privateChat) handlePrivateSend();
      else handleSend();
    }
  };

  const handleInputChange = (e) => {
    setInputText(e.target.value);
    if (!socket || !e.target.value.trim()) return;

    if (!isTypingRef.current) {
      isTypingRef.current = true;
      if (privateChat) {
        socket.emit('private:typing', { toUserId: privateChat.id, username: user.username, nickname: user.nickname });
      } else {
        socket.emit('user:typing', { username: user.username, nickname: user.nickname });
      }
    }

    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      if (isTypingRef.current) {
        isTypingRef.current = false;
        if (privateChat) {
          socket.emit('private:stopTyping', { toUserId: privateChat.id, username: user.username });
        } else {
          socket.emit('user:stopTyping', { username: user.username });
        }
      }
    }, 2000);
  };

  // 插入 Emoji
  const insertEmoji = (emoji) => {
    setInputText((prev) => prev + emoji);
    setShowEmoji(false);
  };

  // 文件上传
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = evt.target.result;
      const isImage = file.type.startsWith('image/');
      setPreviewFile({
        name: file.name,
        size: file.size,
        type: file.type,
        data: data,
        isImage
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // 搜索消息
  const handleSearch = async () => {
    const keyword = searchKeyword.trim();
    if (!keyword) {
      setSearchResults(null);
      return;
    }
    setSearching(true);
    try {
      const res = await axios.get(`${API_URL}/messages/search`, { params: { keyword } });
      setSearchResults(res.data);
    } catch (err) {
      console.error('搜索失败:', err);
    }
    setSearching(false);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  // 删除消息（管理员）
  const handleDeleteMessage = async (messageId) => {
    if (!confirm('确定要删除这条消息吗？')) return;
    try {
      await axios.delete(`${API_URL}/messages/${messageId}`);
      socket.emit('message:deleted', messageId);
    } catch (err) {
      console.error('删除失败:', err);
    }
  };

  // 开始私聊
  const startPrivateChat = (targetUser) => {
    setPrivateChat(targetUser);
    setPrivateMessages([]);
    setInputText('');
    setSearchResults(null);
  };

  // 更新头像颜色
  const updateAvatarColor = async (color) => {
    try {
      await axios.put(`${API_URL}/users/avatar-color`, { userId: user.id, color });
      user.avatar_color = color;
      setAvatarColorPicker(false);
    } catch (err) {
      console.error('更新头像颜色失败:', err);
    }
  };

  // 格式化时间
  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const time = date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    if (isToday) return time;
    return `${date.getMonth() + 1}/${date.getDate()} ${time}`;
  };

  const getAvatar = (name) => name ? name.charAt(0).toUpperCase() : '?';

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + 'B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + 'KB';
    return (bytes / 1024 / 1024).toFixed(1) + 'MB';
  };

  // 渲染消息气泡
  const renderMessage = (msg, isPrivate = false) => {
    if (msg.type === 'system') {
      return <div key={msg.id} className="system-message">{msg.content}</div>;
    }

    const isSelf = msg.username === user.username;
    const isAdmin = user.role === 'admin';
    const avatarColor = msg.avatar_color || '#667eea';

    return (
      <div key={msg.id} className={`message-item ${isSelf ? 'self' : ''} ${searchResults ? 'search-result' : ''}`}
           onClick={() => { if (searchResults) setSearchResults(null); }}>
        <div className="message-avatar" style={{ background: avatarColor }}>
          {getAvatar(msg.nickname || msg.username)}
          {msg.role === 'admin' && <span className="admin-star">⭐</span>}
        </div>
        <div className="message-content">
          <div className="message-meta">
            <span className="message-username">{isSelf ? '我' : (msg.nickname || msg.username)}</span>
            {msg.type === 'private' && <span className="message-private-tag">私聊</span>}
            <span className="message-time">{formatTime(msg.created_at)}</span>
          </div>
          <div className="message-bubble">
            {msg.type === 'image' && (
              <img src={msg.content} alt={msg.file_name || '图片'} className="message-image"
                   onClick={() => window.open(msg.content, '_blank')} />
            )}
            {msg.type === 'file' && (
              <>
                {msg.content.startsWith('data:') && (
                  <div className="message-file">
                    <span className="file-icon">📎</span>
                    <div className="file-info">
                      <div className="file-name">{msg.file_name || '文件'}</div>
                      {msg.file_size && <div className="file-size">{formatFileSize(msg.file_size)}</div>}
                    </div>
                    <a href={msg.content} download={msg.file_name} className="file-download">⬇️</a>
                  </div>
                )}
              </>
            )}
            {msg.type !== 'image' && msg.type !== 'file' && (
              searchResults ? (
                <span dangerouslySetInnerHTML={{
                  __html: msg.content.replace(
                    new RegExp(searchKeyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'),
                    (m) => `<span class="search-highlight">${m}</span>`
                  )
                }} />
              ) : msg.content
            )}
          </div>
        </div>
        {(isAdmin || isSelf) && (
          <div className="message-actions">
            <button onClick={(e) => { e.stopPropagation(); handleDeleteMessage(msg.id); }}>🗑️ 删除</button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="chat-container">
      {/* ====== 侧边栏 ====== */}
      <div className="chat-sidebar">
        <div className="sidebar-header">
          <h2>💬 mumu</h2>
          <p>mumu聊天室</p>
          <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>

        <div className="sidebar-user" style={{ cursor: 'pointer' }} onClick={() => setAvatarColorPicker(!avatarColorPicker)}>
          <div className="user-avatar-sm" style={{ background: user.avatar_color || '#667eea' }}>
            {getAvatar(user.nickname || user.username)}
            {user.role === 'admin' && <span className="admin-star" style={{ position: 'absolute', bottom: -2, right: -2, fontSize: 10 }}>⭐</span>}
          </div>
          <div className="user-info">
            <div className="username">{user.nickname || user.username}</div>
            <div className="nickname">@{user.username}{user.role === 'admin' && <span className="admin-badge">管理员</span>}</div>
          </div>
        </div>

        {avatarColorPicker && (
          <div style={{ padding: '10px 16px', borderBottom: '1px solid var(--border-light)' }}>
            <div className="avatar-color-picker">
              {AVATAR_COLORS.map(c => (
                <button key={c} className={`avatar-color-btn ${(user.avatar_color || '#667eea') === c ? 'selected' : ''}`}
                        style={{ background: c }} onClick={() => updateAvatarColor(c)} />
              ))}
            </div>
          </div>
        )}

        <div className="sidebar-tabs">
          <button className={`sidebar-tab ${sidebarTab === 'online' ? 'active' : ''}`}
                  onClick={() => setSidebarTab('online')}>在线</button>
          <button className={`sidebar-tab ${sidebarTab === 'all' ? 'active' : ''}`}
                  onClick={() => setSidebarTab('all')}>全部</button>
        </div>

        <div className="online-count">🟢 在线 <span>{onlineUsers.length}</span> 人</div>

        <div className="online-users">
          {(sidebarTab === 'online' ? onlineUsers : allUsers).map((u) => {
            if (u.id === user.id) return null;
            return (
              <div key={u.id} className="online-user-item" onClick={() => startPrivateChat(u)}>
                <div className="user-avatar-sm" style={{ background: u.avatar_color || '#667eea' }}>
                  {getAvatar(u.nickname || u.username)}
                </div>
                <span className="user-name">{u.nickname || u.username}</span>
                {sidebarTab === 'online' && <div className="user-status" />}
                <span className="private-chat-icon">💬</span>
              </div>
            );
          })}
          {(sidebarTab === 'online' ? onlineUsers : allUsers).filter(u => u.id !== user.id).length === 0 && (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-light)', fontSize: '12px' }}>
              {sidebarTab === 'online' ? '暂无其他在线用户' : '暂无其他用户'}
            </div>
          )}
        </div>

        <button className="logout-btn" onClick={onLogout}>退出登录</button>
      </div>

      {/* ====== 主聊天区域 ====== */}
      <div className="chat-main">
        {privateChat ? (
          /* ---- 私聊模式 ---- */
          <>
            <div className="private-chat-header">
              <button className="back-btn" onClick={() => { setPrivateChat(null); setPrivateMessages([]); }}>←</button>
              <div className="chat-partner">
                <div className="chat-partner-avatar" style={{ background: privateChat.avatar_color || '#667eea' }}>
                  {getAvatar(privateChat.nickname || privateChat.username)}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{privateChat.nickname || privateChat.username}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>@{privateChat.username} · 私聊</div>
                </div>
              </div>
            </div>
            <div className="message-list" ref={messageListRef}>
              {privateMessages.length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-light)', padding: '40px', fontSize: '13px' }}>
                  开始私聊吧 👋
                </div>
              )}
              {privateMessages.map((msg) => renderMessage(msg, true))}
            </div>
          </>
        ) : (
          /* ---- 公共聊天模式 ---- */
          <>
            <div className="chat-header">
              <div className="chat-header-left">
                <h3># 公共聊天室</h3>
                {typingUser && <span className="typing-indicator">{typingUser} 正在输入...</span>}
              </div>
              <div className="chat-header-right">
                <div className="search-bar">
                  <input type="text" placeholder="搜索消息..." value={searchKeyword}
                         onChange={(e) => setSearchKeyword(e.target.value)} onKeyDown={handleSearchKeyDown} />
                  <button onClick={handleSearch}>🔍</button>
                  {searchResults !== null && (
                    <>
                      <span className="search-results-count">{searchResults.length}条</span>
                      <button onClick={() => { setSearchResults(null); setSearchKeyword(''); }}>✕</button>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="message-list" ref={messageListRef}>
              {(searchResults !== null ? searchResults : messages).length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-light)', padding: '40px', fontSize: '13px' }}>
                  {searchResults !== null ? '未找到匹配的消息' : '暂无消息，快来发第一条消息吧！'}
                </div>
              )}
              {(searchResults !== null ? searchResults : messages).map((msg) => renderMessage(msg))}
            </div>
          </>
        )}

        {/* 图片预览 */}
        {previewFile && (
          <div className="image-preview">
            {previewFile.isImage ? (
              <img src={previewFile.data} alt="预览" />
            ) : (
              <span style={{ fontSize: 24 }}>📎</span>
            )}
            <div className="preview-info">{previewFile.name} ({formatFileSize(previewFile.size)})</div>
            <button className="preview-close" onClick={() => setPreviewFile(null)}>✕</button>
          </div>
        )}

        {/* 输入区域 */}
        <div className="message-input-area">
          <div className="input-toolbar">
            <div className="emoji-picker-overlay">
              <button className="toolbar-btn" onClick={() => setShowEmoji(!showEmoji)}>😊</button>
              {showEmoji && (
                <div className="emoji-picker">
                  <div className="emoji-grid">
                    {EMOJIS.map((emoji, i) => (
                      <button key={i} className="emoji-item" onClick={() => insertEmoji(emoji)}>{emoji}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button className="toolbar-btn" onClick={() => fileInputRef.current?.click()}>📎</button>
            <input type="file" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileSelect} accept="image/*,.pdf,.doc,.docx,.txt,.zip" />
          </div>
          <textarea className="message-input" placeholder="输入消息... (Enter 发送, Shift+Enter 换行)"
                    value={inputText} onChange={handleInputChange} onKeyDown={handleKeyDown} rows={1} />
          <button className="send-btn" onClick={privateChat ? handlePrivateSend : handleSend}
                  disabled={!inputText.trim() && !previewFile}>
            {previewFile ? '发送文件' : '发送'}
          </button>
        </div>

        {/* 私聊输入提示 */}
        {privateChat && privateTyping && (
          <div style={{ padding: '4px 16px', fontSize: 11, color: 'var(--text-muted)', fontStyle: 'italic', background: 'var(--bg-primary)' }}>
            {privateTyping} 正在输入...
          </div>
        )}
      </div>
    </div>
  );
}

export default ChatRoom;
