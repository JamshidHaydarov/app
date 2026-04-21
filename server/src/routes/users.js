import { Router } from 'express';
import { getProfile, updateProfile, updateLanguage, getAddresses, addAddress, updateAddress, deleteAddress, setDefaultAddress } from '../controllers/userController.js';

const router = Router();

router.get('/me', getProfile);
router.put('/me', updateProfile);
router.put('/me/language', updateLanguage);
router.get('/me/addresses', getAddresses);
router.post('/me/addresses', addAddress);
router.put('/me/addresses/:id', updateAddress);
router.delete('/me/addresses/:id', deleteAddress);
router.put('/me/addresses/:id/default', setDefaultAddress);

export default router;
