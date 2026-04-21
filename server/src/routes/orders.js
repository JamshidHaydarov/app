import { Router } from 'express';
import { createOrder, getOrders, getOrder, cancelOrder, confirmDelivery } from '../controllers/orderController.js';

const router = Router();

router.post('/', createOrder);
router.get('/', getOrders);
router.get('/:id', getOrder);
router.put('/:id/cancel', cancelOrder);
router.put('/:id/confirm', confirmDelivery);

export default router;
