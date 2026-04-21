import { validateInitData } from '../utils/validateInitData.js';
import config from '../config.js';
import db from '../database/db.js';

const seenUsers = new Set();

export function authTelegram(req, res, next) {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('tma ')) {
    const initData = authHeader.slice(4);

    const isValid =
      (config.BOT_TOKEN && validateInitData(initData, config.BOT_TOKEN)) ||
      (config.CLIENT_BOT_TOKEN && validateInitData(initData, config.CLIENT_BOT_TOKEN));

    if (isValid) {
      const params = new URLSearchParams(initData);
      const userStr = params.get('user');
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          req.telegramUser = user;
          ensureUser(user);
          return next();
        } catch {}
      }
    }
  }

  return res.status(401).json({ error: 'Invalid Telegram authorization' });
}

function ensureUser(user) {
  // Skip DB write if we already processed this user in this session
  if (seenUsers.has(user.id)) return;

  const existing = db.prepare('SELECT id FROM users WHERE id = ?').get(user.id);
  if (!existing) {
    db.prepare(
      'INSERT INTO users (id, first_name, last_name, username, language_code, photo_url) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(user.id, user.first_name || '', user.last_name || '', user.username || '', user.language_code || 'ru', user.photo_url || '');
  } else {
    db.prepare(
      `UPDATE users SET first_name = ?, last_name = ?, username = ?, language_code = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(user.first_name || '', user.last_name || '', user.username || '', user.language_code || 'ru', user.id);
  }

  seenUsers.add(user.id);
}
