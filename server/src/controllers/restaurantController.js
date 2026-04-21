import db from '../database/db.js';

export function getRestaurants(req, res) {
  const restaurants = db.prepare(
    'SELECT * FROM restaurants WHERE is_active = 1 ORDER BY sort_order'
  ).all();
  res.json(restaurants);
}

export function getRestaurant(req, res) {
  const { id } = req.params;
  const restaurant = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(id);
  if (!restaurant) {
    return res.status(404).json({ error: 'Restaurant not found' });
  }
  res.json(restaurant);
}

export function getRestaurantProducts(req, res) {
  const { id } = req.params;
  const { category_id } = req.query;

  let query = 'SELECT * FROM products WHERE restaurant_id = ? AND is_available = 1';
  const params = [id];

  if (category_id) {
    query += ' AND category_id = ?';
    params.push(category_id);
  }

  query += ' ORDER BY is_popular DESC, name';
  const products = db.prepare(query).all(...params);
  res.json(products);
}

export function getRestaurantCategories(req, res) {
  const { id } = req.params;
  const categories = db.prepare(`
    SELECT DISTINCT c.* FROM categories c
    INNER JOIN products p ON p.category_id = c.id
    WHERE p.restaurant_id = ? AND p.is_available = 1 AND c.is_active = 1
    ORDER BY c.sort_order
  `).all(id);
  res.json(categories);
}
