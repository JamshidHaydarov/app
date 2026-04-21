import { Router } from 'express';
import categoriesRouter from './categories.js';
import productsRouter from './products.js';
import cartRouter from './cart.js';
import ordersRouter from './orders.js';
import favoritesRouter from './favorites.js';
import reviewsRouter from './reviews.js';
import usersRouter from './users.js';
import restaurantsRouter from './restaurants.js';
import adminRouter from './admin.js';
import { authTelegram } from '../middleware/authTelegram.js';
import config from '../config.js';

const router = Router();

// Public endpoint (no auth required)
router.get('/config/public', (req, res) => {
  res.json({ support_phone: config.SUPPORT_PHONE });
});

router.use(authTelegram);

router.use('/categories', categoriesRouter);
router.use('/restaurants', restaurantsRouter);
router.use('/products', productsRouter);
router.use('/cart', cartRouter);
router.use('/orders', ordersRouter);
router.use('/favorites', favoritesRouter);
router.use('/reviews', reviewsRouter);
router.use('/users', usersRouter);
router.use('/admin', adminRouter);

export default router;
