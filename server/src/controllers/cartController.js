import db from '../database/db.js';

export function getCart(req, res) {
  const userId = req.telegramUser.id;
  const items = db.prepare(`
    SELECT ci.id, ci.quantity, ci.product_id,
           p.name, p.name_uz, p.name_en, p.price, p.old_price, p.image_url, p.weight,
           p.restaurant_id, r.name as restaurant_name, r.name_uz as restaurant_name_uz, r.name_en as restaurant_name_en
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    LEFT JOIN restaurants r ON r.id = p.restaurant_id
    WHERE ci.user_id = ?
    ORDER BY ci.created_at
  `).all(userId);

  res.json(items);
}

export function addToCart(req, res) {
  const userId = req.telegramUser.id;
  const { product_id, quantity = 1 } = req.body;

  if (!product_id) {
    return res.status(400).json({ error: 'product_id is required' });
  }

  if (quantity <= 0) {
    return res.status(400).json({ error: 'invalid quantity' });
  }

  db.prepare(`
    INSERT INTO cart_items (user_id, product_id, quantity)
    VALUES (?, ?, ?)
    ON CONFLICT(user_id, product_id) DO UPDATE SET quantity = quantity + ?
  `).run(userId, product_id, quantity, quantity);

  res.json({ success: true });
}

export function updateCartItem(req, res) {
  const userId = req.telegramUser.id;
  const { id } = req.params;
  const { quantity } = req.body;

  if (quantity <= 0) {
    db.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?').run(id, userId);
  } else {
    db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?').run(quantity, id, userId);
  }

  res.json({ success: true });
}

export function removeCartItem(req, res) {
  const userId = req.telegramUser.id;
  const { id } = req.params;
  db.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?').run(id, userId);
  res.json({ success: true });
}

export function clearCart(req, res) {
  const userId = req.telegramUser.id;
  db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(userId);
  res.json({ success: true });
}

export function getDeliveryInfo(req, res) {
  const userId = req.telegramUser.id;
  const items = db.prepare(`
    SELECT ci.product_id, p.restaurant_id
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    WHERE ci.user_id = ?
  `).all(userId);

  const distinctRestaurants = new Set(items.map(i => i.restaurant_id).filter(Boolean));
  const count = distinctRestaurants.size || 1;

  let deliveryFee;
  if (items.length === 0) deliveryFee = 0;
  else if (count >= 3) deliveryFee = 2000000;
  else if (count === 2) deliveryFee = 1500000;
  else deliveryFee = 1000000;

  res.json({ restaurant_count: count, delivery_fee: deliveryFee });
}
