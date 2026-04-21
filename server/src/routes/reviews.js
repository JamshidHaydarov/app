import { Router } from 'express';
import { getProductReviews, createReview, updateReview, deleteReview } from '../controllers/reviewController.js';

const router = Router();

router.get('/product/:productId', getProductReviews);
router.post('/', createReview);
router.put('/:id', updateReview);
router.delete('/:id', deleteReview);

export default router;
