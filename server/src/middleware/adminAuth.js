import config from '../config.js';
import db from '../database/db.js';

export function adminAuth(req, res, next) {
  const userId = req.telegramUser?.id;

  if (!userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  // Super admin (from env)
  if (config.ADMIN_USER_IDS.includes(String(userId))) {
    req.isAdmin = true;
    req.isSuperAdmin = true;
    req.adminRestaurantId = null;
    return next();
  }

  // Restaurant admin (from DB)
  const binding = db.prepare(
    'SELECT restaurant_id FROM restaurant_admins WHERE user_id = ?'
  ).get(String(userId));

  if (binding) {
    req.isAdmin = true;
    req.isSuperAdmin = false;
    req.adminRestaurantId = binding.restaurant_id;
    return next();
  }

  return res.status(403).json({ error: 'Admin access required' });
}

export function superAdminOnly(req, res, next) {
  if (!req.isSuperAdmin) {
    return res.status(403).json({ error: 'Super admin access required' });
  }
  next();
}
