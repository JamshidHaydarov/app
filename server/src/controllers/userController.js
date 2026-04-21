import db from '../database/db.js';

export function getProfile(req, res) {
  const userId = req.telegramUser.id;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  const addressCount = db.prepare('SELECT COUNT(*) as count FROM addresses WHERE user_id = ?').get(userId);
  const orderCount = db.prepare('SELECT COUNT(*) as count FROM orders WHERE user_id = ?').get(userId);
  res.json({ ...user, address_count: addressCount?.count || 0, order_count: orderCount?.count || 0 });
}

export function updateLanguage(req, res) {
  const userId = req.telegramUser.id;
  const { language } = req.body;
  if (!language || !['ru', 'uz', 'en'].includes(language)) {
    return res.status(400).json({ error: 'Invalid language' });
  }
  db.prepare(`UPDATE users SET language_code = ?, updated_at = datetime('now') WHERE id = ?`).run(language, userId);
  res.json({ success: true });
}

export function updateProfile(req, res) {
  const userId = req.telegramUser.id;
  const { phone } = req.body;

  if (phone !== undefined) {
    db.prepare(`UPDATE users SET phone = ?, is_registered = 1, updated_at = datetime('now') WHERE id = ?`).run(phone, userId);
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  res.json(user);
}

export function getAddresses(req, res) {
  const userId = req.telegramUser.id;
  const addresses = db.prepare(
    'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, created_at DESC'
  ).all(userId);
  res.json(addresses);
}

export function addAddress(req, res) {
  const userId = req.telegramUser.id;
  const { label, street, apartment, city, comment, latitude, longitude, is_default } = req.body;

  if (!street) {
    return res.status(400).json({ error: 'Street is required' });
  }

  if (is_default) {
    db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(userId);
  }

  const result = db.prepare(
    'INSERT INTO addresses (user_id, label, street, apartment, city, comment, latitude, longitude, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(userId, label || 'Дом', street, apartment || '', city || 'Ташкент', comment || '', latitude || null, longitude || null, is_default ? 1 : 0);

  const address = db.prepare('SELECT * FROM addresses WHERE id = ?').get(result.lastInsertRowid);
  res.json(address);
}

export function updateAddress(req, res) {
  const userId = req.telegramUser.id;
  const { id } = req.params;
  const { label, street, apartment, city, comment } = req.body;

  const address = db.prepare('SELECT * FROM addresses WHERE id = ? AND user_id = ?').get(id, userId);
  if (!address) {
    return res.status(404).json({ error: 'Address not found' });
  }

  db.prepare(
    'UPDATE addresses SET label = ?, street = ?, apartment = ?, city = ?, comment = ? WHERE id = ?'
  ).run(label || address.label, street || address.street, apartment ?? address.apartment, city || address.city, comment ?? address.comment, id);

  res.json({ success: true });
}

export function deleteAddress(req, res) {
  const userId = req.telegramUser.id;
  const { id } = req.params;
  db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(id, userId);
  res.json({ success: true });
}

export function setDefaultAddress(req, res) {
  const userId = req.telegramUser.id;
  const { id } = req.params;

  db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(userId);
  db.prepare('UPDATE addresses SET is_default = 1 WHERE id = ? AND user_id = ?').run(id, userId);
  res.json({ success: true });
}
