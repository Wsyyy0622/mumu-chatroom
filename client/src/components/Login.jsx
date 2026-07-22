import React, { useState } from 'react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const AVATAR_COLORS = ['#667eea','#764ba2','#e74c3c','#2ecc71','#f39c12','#3498db','#1abc9c','#9b59b6','#e67e22','#2c3e50'];

function Login({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ username: '', password: '', nickname: '' });
  const [avatarColor, setAvatarColor] = useState('#667eea');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.username || !form.password) {
      setError('请填写用户名和密码');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const endpoint = isLogin ? '/users/login' : '/users/register';
      const body = isLogin
        ? { username: form.username, password: form.password }
        : { username: form.username, password: form.password, nickname: form.nickname || form.username, avatar_color: avatarColor };

      const res = await axios.post(`${API_URL}${endpoint}`, body);
      onLogin(res.data);
    } catch (err) {
      const msg = err.response?.data?.error || '操作失败，请检查网络连接';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>💬 mumu聊天室</h1>
        <p className="subtitle">和朋友们实时畅聊</p>

        <div className="login-tabs">
          <button className={`login-tab ${isLogin ? 'active' : ''}`} onClick={() => { setIsLogin(true); setError(''); }}>登录</button>
          <button className={`login-tab ${!isLogin ? 'active' : ''}`} onClick={() => { setIsLogin(false); setError(''); }}>注册</button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>用户名</label>
            <input type="text" name="username" value={form.username} onChange={handleChange} placeholder="输入用户名" autoFocus maxLength={20} />
          </div>

          {!isLogin && (
            <>
              <div className="form-group">
                <label>昵称（可选）</label>
                <input type="text" name="nickname" value={form.nickname} onChange={handleChange} placeholder="输入昵称，默认为用户名" maxLength={20} />
              </div>
              <div className="form-group">
                <label>选择头像颜色</label>
                <div className="avatar-color-picker">
                  {AVATAR_COLORS.map(c => (
                    <button key={c} type="button" className={`avatar-color-btn ${avatarColor === c ? 'selected' : ''}`} style={{ background: c }} onClick={() => setAvatarColor(c)} />
                  ))}
                </div>
              </div>
            </>
          )}

          <div className="form-group">
            <label>密码</label>
            <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="输入密码" />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? '处理中...' : (isLogin ? '登 录' : '注 册')}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
