import { Router } from 'express';
import * as messageController from '../controllers/message.controller';
import { protect } from '../middleware/auth.middleware';
import validate from '../middleware/validate.middleware';
import { messageLimiter } from '../middleware/rateLimiter.middleware';
import { sendMessageSchema, editMessageSchema, createConversationSchema } from '../utils/validators';

const router = Router();

router.get('/', protect, messageController.fetchConversations);
router.post('/dm', protect, validate(createConversationSchema), messageController.createDMConversation);

router.get('/:conversationId/messages', protect, messageController.fetchMessages);
router.post('/:conversationId/messages', protect, messageLimiter, validate(sendMessageSchema), messageController.sendMessage);
router.put('/:conversationId/messages/:messageId', protect, validate(editMessageSchema), messageController.editMessage);
router.delete('/:conversationId/messages/:messageId', protect, messageController.deleteMessage);
router.post('/:conversationId/read', protect, messageController.markAsRead);

export default router;
