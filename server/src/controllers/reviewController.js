import db from '../database/db.js';

export function getProductReviews(req, res) {
  const { productId } = req.params;
  const reviews = db.prepare(`
    SELECT r.*, u.first_name, u.last_name, u.username
    FROM reviews r
    JOIN users u ON u.id = r.user_id
    WHERE r.product_id = ?
    ORDER BY r.created_at DESC
  `).all(productId);

  res.json(reviews);
}

export function createReview(req, res) {
  const userId = req.telegramUser.id;
  const { product_id, rating, text, order_id } = req.body;

  if (!product_id || !rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'product_id and rating (1-5) are required' });
  }

  try {
    db.prepare(
      'INSERT INTO reviews (user_id, product_id, order_id, rating, text) VALUES (?, ?, ?, ?, ?)'
    ).run(userId, product_id, order_id || null, rating, text || '');

    res.json({ success: true });
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'You already reviewed this product' });
    }
    throw err;
  }
}

export function updateReview(req, res) {
  const userId = req.telegramUser.id;
  const { id } = req.params;
  const { rating, text } = req.body;

  const review = db.prepare('SELECT * FROM reviews WHERE id = ? AND user_id = ?').get(id, userId);
  if (!review) {
    return res.status(404).json({ error: 'Review not found' });
  }

  db.prepare('UPDATE reviews SET rating = ?, text = ? WHERE id = ?').run(
    rating || review.rating, text !== undefined ? text : review.text, id
  );

  res.json({ success: true });
}

export function deleteReview(req, res) {
  const userId = req.telegramUser.id;
  const { id } = req.params;
  db.prepare('DELETE FROM reviews WHERE id = ? AND user_id = ?').run(id, userId);
  res.json({ success: true });
}
