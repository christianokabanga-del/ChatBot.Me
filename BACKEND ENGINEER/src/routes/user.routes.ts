import { Router } from 'express';
import * as userController from '../controllers/user.controller';
import { protect } from '../middleware/auth.middleware';
import validate from '../middleware/validate.middleware';
import { updateProfileSchema, settingsSchema, deleteAccountSchema } from '../utils/validators';

const router = Router();

router.get('/me', protect, userController.getCurrentUser);
router.put('/me', protect, validate(updateProfileSchema), userController.updateProfile);
router.patch('/me/settings', protect, validate(settingsSchema), userController.updateSettings);
router.get('/search', protect, userController.searchUsers);
router.get('/me/blocked', protect, userController.getBlockedUsers);
router.post('/block/:userId', protect, userController.blockUser);
router.delete('/block/:userId', protect, userController.unblockUser);
router.delete('/me', protect, validate(deleteAccountSchema), userController.deleteAccount);
router.get('/:userId', protect, userController.getUserById);

export default router;
