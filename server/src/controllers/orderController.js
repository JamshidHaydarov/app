import db from '../database/db.js';
import { notifyNewOrder, notifyDeliveryConfirmed } from '../bot/index.js';

export function createOrder(req, res) {
  const userId = req.telegramUser.id;
  const {
    address_street, address_apartment, address_city, address_comment,
    address_latitude, address_longitude,
    payment_method, comment, phone,
    recipient_name, recipient_phone,
  } = req.body;

  if (!address_street) {
    return res.status(400).json({ error: 'Delivery address is required' });
  }
  if (!phone) {
    return res.status(400).json({ error: 'Phone number is required' });
  }

  const cartItems = db.prepare(`
    SELECT ci.product_id, ci.quantity, p.name, p.price, p.restaurant_id
    FROM cart_items ci
    JOIN products p ON p.id = ci.product_id
    WHERE ci.user_id = ?
  `).all(userId);

  if (cartItems.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const distinctRestaurants = new Set(cartItems.map(item => item.restaurant_id).filter(Boolean));
  const restaurantCount = distinctRestaurants.size || 1;
  let deliveryFee;
  if (restaurantCount >= 3) deliveryFee = 2000000;
  else if (restaurantCount === 2) deliveryFee = 1500000;
  else deliveryFee = 1000000;
  const total = subtotal + deliveryFee;

  const estimatedDelivery = new Date(Date.now() + 45 * 60 * 1000).toISOString();

  const createOrderStmt = db.prepare(`
    INSERT INTO orders (user_id, status, address_street, address_apartment, address_city, address_comment, address_latitude, address_longitude, subtotal, delivery_fee, total, payment_method, phone, recipient_name, recipient_phone, comment, estimated_delivery)
    VALUES (?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const createItemStmt = db.prepare(`
    INSERT INTO order_items (order_id, product_id, product_name, product_price, quantity, subtotal)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const clearCartStmt = db.prepare('DELETE FROM cart_items WHERE user_id = ?');

  const transaction = db.transaction(() => {
    const result = createOrderStmt.run(
      userId, address_street, address_apartment || '', address_city || 'Ташкент',
      address_comment || '', address_latitude || null, address_longitude || null,
      subtotal, deliveryFee, total,
      payment_method || 'cash', phone,
      recipient_name || '', recipient_phone || '',
      comment || '', estimatedDelivery
    );

    const orderId = result.lastInsertRowid;

    for (const item of cartItems) {
      createItemStmt.run(orderId, item.product_id, item.name, item.price, item.quantity, item.price * item.quantity);
    }

    clearCartStmt.run(userId);

    return orderId;
  });

  const orderId = transaction();

  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId);

  // Send notification to admin group
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  notifyNewOrder(order, items, user || req.telegramUser).catch(() => {});

  res.json({ ...order, items });
}

export function getOrders(req, res) {
  const userId = req.telegramUser.id;
  const orders = db.prepare(
    'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC'
  ).all(userId);

  for (const order of orders) {
    order.items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
  }

  res.json(orders);
}

export function getOrder(req, res) {
  const userId = req.telegramUser.id;
  const { id } = req.params;

  const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(id, userId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  order.items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id);
  res.json(order);
}

export function confirmDelivery(req, res) {
  const userId = req.telegramUser.id;
  const { id } = req.params;

  const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(id, userId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  if (order.status !== 'delivering') {
    return res.status(400).json({ error: 'Order is not in delivering status' });
  }

  db.prepare("UPDATE orders SET status = 'delivered', updated_at = datetime('now') WHERE id = ?").run(id);

  // Notify admin group
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  notifyDeliveryConfirmed(order, user || req.telegramUser).catch(() => {});

  res.json({ success: true });
}

export function cancelOrder(req, res) {
  const userId = req.telegramUser.id;
  const { id } = req.params;

  const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(id, userId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  if (!['pending', 'confirmed'].includes(order.status)) {
    return res.status(400).json({ error: 'Cannot cancel this order' });
  }

  db.prepare("UPDATE orders SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?").run(id);

  res.json({ success: true });
}
