const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'mumu-chatroom.db');

class ChatDatabase {
  constructor() {
    this.db = null;
    this.ready = false;
  }

  async initialize() {
    const SQL = await initSqlJs();

    // 如果数据库文件已存在，加载它
    if (fs.existsSync(DB_PATH)) {
      const buffer = fs.readFileSync(DB_PATH);
      this.db = new SQL.Database(buffer);
    } else {
      this.db = new SQL.Database();
    }

    this.init();
    this.save();
    this.ready = true;
    console.log('数据库初始化完成');
  }

  save() {
    if (this.db) {
      const data = this.db.export();
      const buffer = Buffer.from(data);
      fs.writeFileSync(DB_PATH, buffer);
    }
  }

  init() {
    // 用户表 - 增加 role、avatar_color
    this.db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        nickname TEXT,
        password TEXT NOT NULL,
        avatar TEXT DEFAULT '',
        avatar_color TEXT DEFAULT '#667eea',
        role TEXT DEFAULT 'user',
        created_at DATETIME DEFAULT (datetime('now', 'localtime')),
        last_seen DATETIME DEFAULT (datetime('now', 'localtime'))
      )
    `);

    // 消息表 - 增加私聊和文件字段
    this.db.run(`
      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        username TEXT NOT NULL,
        nickname TEXT,
        content TEXT NOT NULL,
        type TEXT DEFAULT 'text',
        to_user_id TEXT DEFAULT NULL,
        to_username TEXT DEFAULT NULL,
        file_name TEXT DEFAULT NULL,
        file_size INTEGER DEFAULT NULL,
        file_type TEXT DEFAULT NULL,
        created_at DATETIME DEFAULT (datetime('now', 'localtime')),
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    try { this.db.run('CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC)'); } catch (e) { }
    try { this.db.run('CREATE INDEX IF NOT EXISTS idx_messages_private ON messages(to_user_id, user_id)'); } catch (e) { }
    try { this.db.run('CREATE INDEX IF NOT EXISTS idx_users_username ON users(username)'); } catch (e) { }

    // 设置第一个注册的用户为管理员
    const count = this.db.prepare('SELECT COUNT(*) as cnt FROM users');
    count.step();
    const { cnt } = count.getAsObject();
    count.free();
    if (cnt === 0) {
      console.log('等待第一个用户注册为管理员...');
    }

    this.save();
  }

  // 工具方法：将查询结果转为对象数组
  rowsToObjects(stmt) {
    const results = [];
    while (stmt.step()) {
      const row = stmt.getAsObject();
      results.push(row);
    }
    stmt.free();
    return results;
  }

  // ========== 用户相关 ==========

  createUser({ id, username, nickname, password, avatar_color }) {
    const count = this.db.prepare('SELECT COUNT(*) as cnt FROM users');
    count.step();
    const { cnt } = count.getAsObject();
    count.free();
    const role = cnt === 0 ? 'admin' : 'user';

    this.db.run(
      'INSERT INTO users (id, username, nickname, password, avatar_color, role) VALUES (?, ?, ?, ?, ?, ?)',
      [id, username, nickname || username, password, avatar_color || '#667eea', role]
    );
    this.save();
    return this.getUserByUsername(username);
  }

  getUserByUsername(username) {
    const stmt = this.db.prepare('SELECT * FROM users WHERE username = ?');
    stmt.bind([username]);
    if (stmt.step()) {
      const user = stmt.getAsObject();
      stmt.free();
      return user;
    }
    stmt.free();
    return null;
  }

  getUserById(id) {
    const stmt = this.db.prepare(
      'SELECT id, username, nickname, avatar, avatar_color, role, created_at, last_seen FROM users WHERE id = ?'
    );
    stmt.bind([id]);
    if (stmt.step()) {
      const user = stmt.getAsObject();
      stmt.free();
      return user;
    }
    stmt.free();
    return null;
  }

  updateAvatar(id, avatar) {
    this.db.run('UPDATE users SET avatar = ? WHERE id = ?', [avatar, id]);
    this.save();
  }

  updateAvatarColor(id, color) {
    this.db.run('UPDATE users SET avatar_color = ? WHERE id = ?', [color, id]);
    this.save();
  }

  updateNickname(id, nickname) {
    this.db.run('UPDATE users SET nickname = ? WHERE id = ?', [nickname, id]);
    this.save();
  }

  updateLastSeen(id) {
    this.db.run(
      "UPDATE users SET last_seen = datetime('now', 'localtime') WHERE id = ?",
      [id]
    );
    this.save();
  }

  getOnlineUsers() {
    const stmt = this.db.prepare(
      "SELECT id, username, nickname, avatar, avatar_color, role FROM users WHERE last_seen > datetime('now', '-30 seconds', 'localtime')"
    );
    return this.rowsToObjects(stmt);
  }

  getAllUsers() {
    const stmt = this.db.prepare('SELECT id, username, nickname, avatar, avatar_color, role FROM users ORDER BY created_at ASC');
    return this.rowsToObjects(stmt);
  }

  // ========== 消息相关 ==========

  createMessage({ id, userId, username, nickname, content, type = 'text', toUserId = null, toUsername = null, fileName = null, fileSize = null, fileMimeType = null }) {
    this.db.run(
      'INSERT INTO messages (id, user_id, username, nickname, content, type, to_user_id, to_username, file_name, file_size, file_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, userId, username, nickname || username, content, type, toUserId, toUsername, fileName, fileSize, fileMimeType]
    );
    this.save();
    return this.getMessageById(id);
  }

  getMessageById(id) {
    const stmt = this.db.prepare('SELECT * FROM messages WHERE id = ?');
    stmt.bind([id]);
    if (stmt.step()) {
      const msg = stmt.getAsObject();
      stmt.free();
      return msg;
    }
    stmt.free();
    return null;
  }

  getMessages(limit = 50, beforeId = null) {
    let query = "SELECT * FROM messages WHERE to_user_id IS NULL AND type != 'private'";
    const params = [];

    if (beforeId) {
      query += ' AND id < ?';
      params.push(beforeId);
    }

    query += ' ORDER BY created_at DESC LIMIT ?';
    params.push(limit);

    const stmt = this.db.prepare(query);
    stmt.bind(params);
    const results = this.rowsToObjects(stmt);
    return results.reverse();
  }

  searchMessages(keyword, limit = 50) {
    const stmt = this.db.prepare(
      "SELECT * FROM messages WHERE content LIKE ? AND to_user_id IS NULL ORDER BY created_at DESC LIMIT ?"
    );
    stmt.bind([`%${keyword}%`, limit]);
    return this.rowsToObjects(stmt).reverse();
  }

  getPrivateMessages(userId1, userId2, limit = 50) {
    const stmt = this.db.prepare(
      `SELECT * FROM messages WHERE type = 'private' AND (
        (user_id = ? AND to_user_id = ?) OR (user_id = ? AND to_user_id = ?)
      ) ORDER BY created_at DESC LIMIT ?`
    );
    stmt.bind([userId1, userId2, userId2, userId1, limit]);
    return this.rowsToObjects(stmt).reverse();
  }

  deleteMessage(id) {
    this.db.run('DELETE FROM messages WHERE id = ?', [id]);
    this.save();
  }

  close() {
    if (this.db) {
      this.save();
      this.db.close();
    }
  }
}

// 导出单例并异步初始化
const dbInstance = new ChatDatabase();
module.exports = dbInstance;
