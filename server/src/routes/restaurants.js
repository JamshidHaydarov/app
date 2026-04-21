import { Router } from 'express';
import { getRestaurants, getRestaurant, getRestaurantProducts, getRestaurantCategories } from '../controllers/restaurantController.js';

const router = Router();

router.get('/', getRestaurants);
router.get('/:id', getRestaurant);
router.get('/:id/products', getRestaurantProducts);
router.get('/:id/categories', getRestaurantCategories);

export default router;
