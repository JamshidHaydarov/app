import { Router } from 'express';
import { adminAuth, superAdminOnly } from '../middleware/adminAuth.js';
import {
  getStats, checkAdmin,
  getAdminProducts, createProduct, updateProduct, deleteProduct,
  getAdminCategories, createCategory, updateCategory, deleteCategory, reorderCategories,
  getAdminOrders, updateOrderStatus,
  getAdminRestaurants, createRestaurant, updateRestaurant, deleteRestaurant,
  getRestaurantAdmins, addRestaurantAdmin, removeRestaurantAdmin,
} from '../controllers/adminController.js';

const router = Router();

router.use(adminAuth);

router.get('/check', checkAdmin);
router.get('/stats', getStats);

router.get('/products', getAdminProducts);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

router.get('/categories', getAdminCategories);
router.post('/categories', superAdminOnly, createCategory);
router.put('/categories/reorder', superAdminOnly, reorderCategories);
router.put('/categories/:id', superAdminOnly, updateCategory);
router.delete('/categories/:id', superAdminOnly, deleteCategory);

router.get('/restaurants', getAdminRestaurants);
router.post('/restaurants', superAdminOnly, createRestaurant);
router.put('/restaurants/:id', superAdminOnly, updateRestaurant);
router.delete('/restaurants/:id', superAdminOnly, deleteRestaurant);

router.get('/orders', getAdminOrders);
router.put('/orders/:id/status', updateOrderStatus);

router.get('/restaurant-admins', superAdminOnly, getRestaurantAdmins);
router.post('/restaurant-admins', superAdminOnly, addRestaurantAdmin);
router.delete('/restaurant-admins/:id', superAdminOnly, removeRestaurantAdmin);

export default router;
