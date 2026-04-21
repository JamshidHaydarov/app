import db from '../database/db.js';

export function getFavorites(req, res) {
  const userId = req.telegramUser.id;
  const favorites = db.prepare(`
    SELECT p.*, f.id as favorite_id
    FROM favorites f
    JOIN products p ON p.id = f.product_id
    WHERE f.user_id = ?
    ORDER BY f.created_at DESC
  `).all(userId);

  res.json(favorites);
}

export function addFavorite(req, res) {
  const userId = req.telegramUser.id;
  const { product_id } = req.body;

  if (!product_id) {
    return res.status(400).json({ error: 'product_id is required' });
  }

  try {
    db.prepare('INSERT INTO favorites (user_id, product_id) VALUES (?, ?)').run(userId, product_id);
    res.json({ success: true });
  } catch {
    res.json({ success: true }); // Already favorited
  }
}

export function removeFavorite(req, res) {
  const userId = req.telegramUser.id;
  const { productId } = req.params;
  db.prepare('DELETE FROM favorites WHERE user_id = ? AND product_id = ?').run(userId, productId);
  res.json({ success: true });
}
