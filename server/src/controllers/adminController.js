import db from '../database/db.js';
import { notifyUserOrderStatus } from '../bot/index.js';


export function getStats(req, res) {
  const rid = req.adminRestaurantId;

  if (rid) {
      const orderIds = db.prepare(`
      SELECT DISTINCT o.id FROM orders o
      JOIN order_items oi ON oi.order_id = o.id
      JOIN products p ON p.id = oi.product_id
      WHERE p.restaurant_id = ?
    `).all(rid).map(r => r.id);

    const idList = orderIds.length > 0 ? orderIds.join(',') : '0';

    const totalOrders = orderIds.length;
    const totalRevenue = orderIds.length > 0
      ? db.prepare(`SELECT COALESCE(SUM(total), 0) as total FROM orders WHERE id IN (${idList}) AND status != 'cancelled'`).get().total
      : 0;
    const todayOrders = orderIds.length > 0
      ? db.prepare(`SELECT COUNT(*) as count FROM orders WHERE id IN (${idList}) AND date(created_at) = date('now')`).get().count
      : 0;
    const todayRevenue = orderIds.length > 0
      ? db.prepare(`SELECT COALESCE(SUM(total), 0) as total FROM orders WHERE id IN (${idList}) AND date(created_at) = date('now') AND status != 'cancelled'`).get().total
      : 0;
    const pendingOrders = orderIds.length > 0
      ? db.prepare(`SELECT COUNT(*) as count FROM orders WHERE id IN (${idList}) AND status = 'pending'`).get().count
      : 0;
    const totalProducts = db.prepare('SELECT COUNT(*) as count FROM products WHERE restaurant_id = ?').get(rid).count;

    const popularProducts = db.prepare(`
      SELECT p.id, p.name, p.image_url, SUM(oi.quantity) as total_sold,
             SUM(oi.subtotal) as total_revenue
      FROM order_items oi
      JOIN products p ON p.id = oi.product_id
      JOIN orders o ON o.id = oi.order_id
      WHERE o.status != 'cancelled' AND p.restaurant_id = ?
      GROUP BY p.id
      ORDER BY total_sold DESC
      LIMIT 5
    `).all(rid);

    const ordersByStatus = orderIds.length > 0
      ? db.prepare(`SELECT status, COUNT(*) as count FROM orders WHERE id IN (${idList}) GROUP BY status`).all()
      : [];

    return res.json({
      total_orders: totalOrders,
      total_revenue: totalRevenue,
      today_orders: todayOrders,
      today_revenue: todayRevenue,
      pending_orders: pendingOrders,
      total_products: totalProducts,
      popular_products: popularProducts,
      orders_by_status: ordersByStatus,
    });
  }

  const totalOrders = db.prepare('SELECT COUNT(*) as count FROM orders').get();
  const totalRevenue = db.prepare(
    "SELECT COALESCE(SUM(total), 0) as total FROM orders WHERE status != 'cancelled'"
  ).get();
  const todayOrders = db.prepare(
    "SELECT COUNT(*) as count FROM orders WHERE date(created_at) = date('now')"
  ).get();
  const todayRevenue = db.prepare(
    "SELECT COALESCE(SUM(total), 0) as total FROM orders WHERE date(created_at) = date('now') AND status != 'cancelled'"
  ).get();
  const pendingOrders = db.prepare(
    "SELECT COUNT(*) as count FROM orders WHERE status = 'pending'"
  ).get();
  const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get();
  const totalProducts = db.prepare('SELECT COUNT(*) as count FROM products').get();

  const popularProducts = db.prepare(`
    SELECT p.id, p.name, p.image_url, SUM(oi.quantity) as total_sold,
           SUM(oi.subtotal) as total_revenue
    FROM order_items oi
    JOIN products p ON p.id = oi.product_id
    JOIN orders o ON o.id = oi.order_id
    WHERE o.status != 'cancelled'
    GROUP BY p.id
    ORDER BY total_sold DESC
    LIMIT 5
  `).all();

  const ordersByStatus = db.prepare(
    'SELECT status, COUNT(*) as count FROM orders GROUP BY status'
  ).all();

  res.json({
    total_orders: totalOrders.count,
    total_revenue: totalRevenue.total,
    today_orders: todayOrders.count,
    today_revenue: todayRevenue.total,
    pending_orders: pendingOrders.count,
    total_users: totalUsers.count,
    total_products: totalProducts.count,
    popular_products: popularProducts,
    orders_by_status: ordersByStatus,
  });
}


function checkProductOwnership(req, productId) {
  if (!req.adminRestaurantId) return null;
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
  if (!product) return { status: 404, error: 'Product not found' };
  if (product.restaurant_id !== req.adminRestaurantId) {
    return { status: 403, error: 'Access denied: product belongs to another restaurant' };
  }
  return null;
}

export function getAdminProducts(req, res) {
  const { category_id, restaurant_id, search } = req.query;
  let query = 'SELECT p.*, c.name as category_name, r.name as restaurant_name FROM products p LEFT JOIN categories c ON c.id = p.category_id LEFT JOIN restaurants r ON r.id = p.restaurant_id WHERE 1=1';
  const params = [];

  if (req.adminRestaurantId) {
    query += ' AND p.restaurant_id = ?';
    params.push(req.adminRestaurantId);
  } else if (restaurant_id) {
    query += ' AND p.restaurant_id = ?';
    params.push(restaurant_id);
  }

  if (category_id) {
    query += ' AND p.category_id = ?';
    params.push(category_id);
  }
  if (search) {
    query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY p.category_id, p.name';
  const products = db.prepare(query).all(...params);
  res.json(products);
}

export function createProduct(req, res) {
  const { category_id, restaurant_id, name, name_uz, name_en, description, description_uz, description_en, price, old_price, image_url, weight, calories, is_popular, is_available } = req.body;

  if (!name || !price || !category_id) {
    return res.status(400).json({ error: 'name, price, and category_id are required' });
  }

  const effectiveRestaurantId = req.adminRestaurantId || restaurant_id || null;
  if (req.adminRestaurantId && restaurant_id && Number(restaurant_id) !== req.adminRestaurantId) {
    return res.status(403).json({ error: 'Cannot create products for another restaurant' });
  }

  const result = db.prepare(`
    INSERT INTO products (category_id, restaurant_id, name, name_uz, name_en, description, description_uz, description_en, price, old_price, image_url, weight, calories, is_popular, is_available)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    category_id, effectiveRestaurantId, name, name_uz || '', name_en || '', description || '', description_uz || '', description_en || '', Number(price), old_price ? Number(old_price) : null,
    image_url || '', weight || '', calories ? Number(calories) : null,
    is_popular ? 1 : 0, is_available !== false ? 1 : 0
  );

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
  res.json(product);
}

export function updateProduct(req, res) {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const ownershipError = checkProductOwnership(req, id);
  if (ownershipError) return res.status(ownershipError.status).json({ error: ownershipError.error });

  let { category_id, restaurant_id, name, name_uz, name_en, description, description_uz, description_en, price, old_price, image_url, weight, calories, is_popular, is_available } = req.body;

  if (req.adminRestaurantId) {
    restaurant_id = existing.restaurant_id;
  }

  db.prepare(`
    UPDATE products SET
      category_id = ?, restaurant_id = ?, name = ?, name_uz = ?, name_en = ?, description = ?, description_uz = ?, description_en = ?, price = ?, old_price = ?,
      image_url = ?, weight = ?, calories = ?, is_popular = ?, is_available = ?
    WHERE id = ?
  `).run(
    category_id ?? existing.category_id,
    restaurant_id !== undefined ? (restaurant_id || null) : existing.restaurant_id,
    name ?? existing.name,
    name_uz ?? existing.name_uz,
    name_en ?? existing.name_en,
    description ?? existing.description,
    description_uz ?? existing.description_uz,
    description_en ?? existing.description_en,
    price !== undefined ? Number(price) : existing.price,
    old_price !== undefined ? (old_price ? Number(old_price) : null) : existing.old_price,
    image_url ?? existing.image_url,
    weight ?? existing.weight,
    calories !== undefined ? (calories ? Number(calories) : null) : existing.calories,
    is_popular !== undefined ? (is_popular ? 1 : 0) : existing.is_popular,
    is_available !== undefined ? (is_available ? 1 : 0) : existing.is_available,
    id
  );

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  res.json(product);
}

export function deleteProduct(req, res) {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const ownershipError = checkProductOwnership(req, id);
  if (ownershipError) return res.status(ownershipError.status).json({ error: ownershipError.error });

  db.prepare('DELETE FROM cart_items WHERE product_id = ?').run(id);
  db.prepare('DELETE FROM favorites WHERE product_id = ?').run(id);
  db.prepare('DELETE FROM reviews WHERE product_id = ?').run(id);
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  res.json({ success: true });
}


export function getAdminCategories(req, res) {
  const categories = db.prepare(`
    SELECT c.*, (SELECT COUNT(*) FROM products WHERE category_id = c.id) as product_count
    FROM categories c ORDER BY c.sort_order
  `).all();
  res.json(categories);
}

export function createCategory(req, res) {
  const { name, name_uz, name_en, icon, image_url, sort_order, is_active } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'name is required' });
  }

  const maxOrder = db.prepare('SELECT MAX(sort_order) as max_order FROM categories').get();
  const order = sort_order !== undefined ? Number(sort_order) : (maxOrder.max_order || 0) + 1;

  const result = db.prepare(
    'INSERT INTO categories (name, name_uz, name_en, icon, image_url, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(name, name_uz || '', name_en || '', icon || '', image_url || '', order, is_active !== false ? 1 : 0);

  const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid);
  res.json(category);
}

export function updateCategory(req, res) {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Category not found' });
  }

  const { name, name_uz, name_en, icon, image_url, sort_order, is_active } = req.body;

  db.prepare(
    'UPDATE categories SET name = ?, name_uz = ?, name_en = ?, icon = ?, image_url = ?, sort_order = ?, is_active = ? WHERE id = ?'
  ).run(
    name ?? existing.name,
    name_uz ?? existing.name_uz,
    name_en ?? existing.name_en,
    icon ?? existing.icon,
    image_url ?? existing.image_url,
    sort_order !== undefined ? Number(sort_order) : existing.sort_order,
    is_active !== undefined ? (is_active ? 1 : 0) : existing.is_active,
    id
  );

  const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  res.json(category);
}

export function deleteCategory(req, res) {
  const { id } = req.params;
  const productCount = db.prepare('SELECT COUNT(*) as count FROM products WHERE category_id = ?').get(id);
  if (productCount.count > 0) {
    return res.status(400).json({ error: `Нельзя удалить категорию с ${productCount.count} товарами. Сначала удалите или переместите товары.` });
  }

  db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  res.json({ success: true });
}

export function reorderCategories(req, res) {
  const { order } = req.body;
  if (!Array.isArray(order)) {
    return res.status(400).json({ error: 'order must be an array' });
  }

  const updateStmt = db.prepare('UPDATE categories SET sort_order = ? WHERE id = ?');
  db.transaction(() => {
    for (const item of order) {
      updateStmt.run(item.sort_order, item.id);
    }
  })();

  const categories = db.prepare('SELECT * FROM categories ORDER BY sort_order').all();
  res.json(categories);
}


export function getAdminOrders(req, res) {
  const { status, page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;

  let query, countQuery;
  const params = [];
  const countParams = [];

  if (req.adminRestaurantId) {
    query = `
      SELECT DISTINCT o.*, u.first_name, u.last_name, u.username, u.phone as user_phone
      FROM orders o
      LEFT JOIN users u ON u.id = o.user_id
      JOIN order_items oi ON oi.order_id = o.id
      JOIN products p ON p.id = oi.product_id
      WHERE p.restaurant_id = ?
    `;
    params.push(req.adminRestaurantId);
    countQuery = `
      SELECT COUNT(DISTINCT o.id) as count FROM orders o
      JOIN order_items oi ON oi.order_id = o.id
      JOIN products p ON p.id = oi.product_id
      WHERE p.restaurant_id = ?
    `;
    countParams.push(req.adminRestaurantId);
  } else {
    query = `
      SELECT o.*, u.first_name, u.last_name, u.username, u.phone as user_phone
      FROM orders o LEFT JOIN users u ON u.id = o.user_id WHERE 1=1
    `;
    countQuery = 'SELECT COUNT(*) as count FROM orders WHERE 1=1';
  }

  if (status) {
    query += ' AND o.status = ?';
    params.push(status);
    countQuery += ' AND o.status = ?';
    countParams.push(status);
  }

  query += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), Number(offset));

  const orders = db.prepare(query).all(...params);

  for (const order of orders) {
    order.items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
  }

  const totalCount = db.prepare(countQuery).get(...countParams);

  res.json({
    orders,
    total: totalCount.count,
    page: Number(page),
    limit: Number(limit),
  });
}

export function updateOrderStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['pending', 'confirmed', 'preparing', 'delivering', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  if (req.adminRestaurantId) {
    const hasProducts = db.prepare(`
      SELECT COUNT(*) as count FROM order_items oi
      JOIN products p ON p.id = oi.product_id
      WHERE oi.order_id = ? AND p.restaurant_id = ?
    `).get(id, req.adminRestaurantId);
    if (!hasProducts || hasProducts.count === 0) {
      return res.status(403).json({ error: 'Access denied: order does not belong to your restaurant' });
    }
  }

  db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, id);

  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  updated.items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(id);

  notifyUserOrderStatus(updated.user_id, updated, status, updated.items).catch(() => {});

  res.json(updated);
}


export function checkAdmin(req, res) {
  res.json({
    is_admin: true,
    is_super_admin: !!req.isSuperAdmin,
    restaurant_id: req.adminRestaurantId || null,
  });
}


export function getAdminRestaurants(req, res) {
  const restaurants = db.prepare(`
    SELECT r.*, (SELECT COUNT(*) FROM products WHERE restaurant_id = r.id) as product_count
    FROM restaurants r ORDER BY r.sort_order
  `).all();
  res.json(restaurants);
}

export function createRestaurant(req, res) {
  const { name, name_uz, name_en, description, description_uz, description_en, cuisine_type, telegram_chat_id, image_url, logo_url, rating, delivery_time, min_order, is_active, sort_order } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });

  const maxOrder = db.prepare('SELECT MAX(sort_order) as max_order FROM restaurants').get();
  const order = sort_order !== undefined ? Number(sort_order) : (maxOrder.max_order || 0) + 1;
  const clean_chat_id = telegram_chat_id ? String(telegram_chat_id).trim() : '';

  const result = db.prepare(
    'INSERT INTO restaurants (name, name_uz, name_en, description, description_uz, description_en, cuisine_type, telegram_chat_id, image_url, logo_url, rating, delivery_time, min_order, is_active, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(name, name_uz || '', name_en || '', description || '', description_uz || '', description_en || '', cuisine_type || '', clean_chat_id, image_url || '', logo_url || '', rating || 4.5, delivery_time || '30-45 мин', min_order || 0, is_active !== false ? 1 : 0, order);

  const restaurant = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(result.lastInsertRowid);
  res.json(restaurant);
}

export function updateRestaurant(req, res) {
  const { id } = req.params;
  const existing = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Restaurant not found' });

  const { name, name_uz, name_en, description, description_uz, description_en, cuisine_type, telegram_chat_id, image_url, logo_url, rating, delivery_time, min_order, is_active, sort_order } = req.body;
  const clean_chat_id = telegram_chat_id !== undefined ? String(telegram_chat_id).trim() : undefined;

  db.prepare(
    'UPDATE restaurants SET name = ?, name_uz = ?, name_en = ?, description = ?, description_uz = ?, description_en = ?, cuisine_type = ?, telegram_chat_id = ?, image_url = ?, logo_url = ?, rating = ?, delivery_time = ?, min_order = ?, is_active = ?, sort_order = ? WHERE id = ?'
  ).run(
    name ?? existing.name, name_uz ?? existing.name_uz, name_en ?? existing.name_en, description ?? existing.description, description_uz ?? existing.description_uz, description_en ?? existing.description_en, cuisine_type ?? existing.cuisine_type,
    clean_chat_id ?? existing.telegram_chat_id, image_url ?? existing.image_url, logo_url ?? existing.logo_url,
    rating !== undefined ? Number(rating) : existing.rating,
    delivery_time ?? existing.delivery_time,
    min_order !== undefined ? Number(min_order) : existing.min_order,
    is_active !== undefined ? (is_active ? 1 : 0) : existing.is_active,
    sort_order !== undefined ? Number(sort_order) : existing.sort_order, id
  );

  const restaurant = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(id);
  res.json(restaurant);
}

export function deleteRestaurant(req, res) {
  const { id } = req.params;
  const productCount = db.prepare('SELECT COUNT(*) as count FROM products WHERE restaurant_id = ?').get(id);
  if (productCount.count > 0) {
    return res.status(400).json({ error: `Нельзя удалить ресторан с ${productCount.count} товарами.` });
  }
  db.prepare('DELETE FROM restaurant_admins WHERE restaurant_id = ?').run(id);
  db.prepare('DELETE FROM restaurants WHERE id = ?').run(id);
  res.json({ success: true });
}


export function getRestaurantAdmins(req, res) {
  const admins = db.prepare(`
    SELECT ra.id, ra.user_id, ra.restaurant_id, ra.created_at,
           r.name as restaurant_name,
           u.first_name, u.last_name, u.username
    FROM restaurant_admins ra
    JOIN restaurants r ON r.id = ra.restaurant_id
    LEFT JOIN users u ON u.id = ra.user_id
    ORDER BY ra.created_at DESC
  `).all();
  res.json(admins);
}

export function addRestaurantAdmin(req, res) {
  const { user_id, restaurant_id } = req.body;

  if (!user_id || !restaurant_id) {
    return res.status(400).json({ error: 'user_id and restaurant_id are required' });
  }

  const restaurant = db.prepare('SELECT id FROM restaurants WHERE id = ?').get(restaurant_id);
  if (!restaurant) {
    return res.status(404).json({ error: 'Restaurant not found' });
  }

  const existing = db.prepare(
    'SELECT id FROM restaurant_admins WHERE user_id = ? AND restaurant_id = ?'
  ).get(String(user_id), restaurant_id);
  if (existing) {
    return res.status(409).json({ error: 'This user is already an admin of this restaurant' });
  }

  const result = db.prepare(
    'INSERT INTO restaurant_admins (user_id, restaurant_id) VALUES (?, ?)'
  ).run(String(user_id), restaurant_id);

  const admin = db.prepare(`
    SELECT ra.id, ra.user_id, ra.restaurant_id, ra.created_at,
           r.name as restaurant_name,
           u.first_name, u.last_name, u.username
    FROM restaurant_admins ra
    JOIN restaurants r ON r.id = ra.restaurant_id
    LEFT JOIN users u ON u.id = ra.user_id
    WHERE ra.id = ?
  `).get(result.lastInsertRowid);

  res.json(admin);
}

export function removeRestaurantAdmin(req, res) {
  const { id } = req.params;
  const existing = db.prepare('SELECT id FROM restaurant_admins WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Restaurant admin not found' });
  }
  db.prepare('DELETE FROM restaurant_admins WHERE id = ?').run(id);
  res.json({ success: true });
}
