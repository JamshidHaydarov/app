import db from '../database/db.js';

export function getProducts(req, res) {
  const { category_id, restaurant_id, popular, search, page = 1, limit = 500 } = req.query;
  const offset = (page - 1) * limit;

  let query = 'SELECT p.*, r.name as restaurant_name FROM products p LEFT JOIN restaurants r ON r.id = p.restaurant_id WHERE p.is_available = 1';
  const params = [];

  if (category_id) {
    query += ' AND p.category_id = ?';
    params.push(category_id);
  }

  if (restaurant_id) {
    query += ' AND p.restaurant_id = ?';
    params.push(restaurant_id);
  }

  if (popular) {
    query += ' AND p.is_popular = 1';
  }

  if (search) {
    query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY p.is_popular DESC, p.name LIMIT ? OFFSET ?';
  params.push(Number(limit), Number(offset));

  const products = db.prepare(query).all(...params);
  res.json(products);
}

export function getProduct(req, res) {
  const { id } = req.params;
  const product = db.prepare('SELECT p.*, r.name as restaurant_name FROM products p LEFT JOIN restaurants r ON r.id = p.restaurant_id WHERE p.id = ?').get(id);

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const stats = db.prepare(
    'SELECT AVG(rating) as avg_rating, COUNT(*) as review_count FROM reviews WHERE product_id = ?'
  ).get(id);

  res.json({
    ...product,
    avg_rating: stats.avg_rating ? Math.round(stats.avg_rating * 10) / 10 : 0,
    review_count: stats.review_count,
  });
}

export function searchProducts(req, res) {
  const { q } = req.query;
  if (!q || q.length < 2) {
    return res.json([]);
  }

  const products = db.prepare(
    'SELECT p.*, r.name as restaurant_name FROM products p LEFT JOIN restaurants r ON r.id = p.restaurant_id WHERE p.is_available = 1 AND (p.name LIKE ? OR p.description LIKE ?) LIMIT 20'
  ).all(`%${q}%`, `%${q}%`);

  res.json(products);
}
