import db from '../database/db.js';

export function getCategories(req, res) {
  const categories = db.prepare(
    'SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order'
  ).all();
  res.json(categories);
}

export function getCategoryProducts(req, res) {
  const { id } = req.params;
  const products = db.prepare(
    'SELECT * FROM products WHERE category_id = ? AND is_available = 1 ORDER BY name'
  ).all(id);
  res.json(products);
}
