import { Router } from 'express';
import * as mediaController from '../controllers/media.controller';
import { protect } from '../middleware/auth.middleware';
import { upload, uploadAvatar } from '../middleware/upload.middleware';
import { uploadLimiter } from '../middleware/rateLimiter.middleware';

const router = Router();

router.post('/upload', protect, uploadLimiter, upload.single('file'), mediaController.uploadFile);
router.post('/upload/avatar', protect, uploadLimiter, uploadAvatar.single('file'), mediaController.uploadAvatar);
router.post('/upload/group-avatar/:groupId', protect, uploadLimiter, uploadAvatar.single('file'), mediaController.uploadGroupAvatar);
router.delete('/:publicId', protect, mediaController.deleteMedia);

export default router;
