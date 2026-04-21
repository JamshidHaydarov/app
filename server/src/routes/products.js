import { Router } from 'express';
import { getProducts, getProduct, searchProducts } from '../controllers/productController.js';

const router = Router();

router.get('/search', searchProducts);
router.get('/', getProducts);
router.get('/:id', getProduct);

export default router;
