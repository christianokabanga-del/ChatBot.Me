import { Router } from 'express';
import { protect } from '../middleware/auth.middleware';

const router = Router();

router.get('/', protect, (_req, res) => {
  res.json({ message: 'Notifications endpoint (to be implemented)' });
});

export default router;
