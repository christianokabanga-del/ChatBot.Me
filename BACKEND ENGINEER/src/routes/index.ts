import { Router, Request, Response } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import messageRoutes from './message.routes';
import mediaRoutes from './media.routes';
import notificationRoutes from './notification.routes';

const router = Router();

router.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/conversations', messageRoutes);
router.use('/media', mediaRoutes);
router.use('/notifications', notificationRoutes);

export default router;
