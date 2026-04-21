import { Router } from 'express';
import { getCart, addToCart, updateCartItem, removeCartItem, clearCart, getDeliveryInfo } from '../controllers/cartController.js';

const router = Router();

router.get('/delivery-info', getDeliveryInfo);
router.get('/', getCart);
router.post('/', addToCart);
router.put('/:id', updateCartItem);
router.delete('/:id', removeCartItem);
router.delete('/', clearCart);

export default router;
