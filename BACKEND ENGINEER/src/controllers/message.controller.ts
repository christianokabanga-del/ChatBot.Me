import { Request, Response } from 'express';
import * as messageService from '../services/message.service';
import ApiResponse from '../utils/ApiResponse';
import asyncHandler from '../utils/asyncHandler';

export const sendMessage = asyncHandler(async (req: Request, res: Response) => {
  const conversationId = req.params.conversationId as string;
  const { content, messageType, mediaUrl, mediaPublicId, replyTo } = req.body;

  const message = await messageService.sendMessage(
    conversationId,
    req.user!._id.toString(),
    content,
    messageType,
    mediaUrl,
    mediaPublicId,
    replyTo
  );

  // Emit socket event will be handled in the route/socket layer
  ApiResponse.success(res, message, 201);
});

export const editMessage = asyncHandler(async (req: Request, res: Response) => {
  const messageId = req.params.messageId as string;
  const { content } = req.body;

  const message = await messageService.editMessage(messageId, req.user!._id.toString(), content);
  ApiResponse.success(res, message);
});

export const deleteMessage = asyncHandler(async (req: Request, res: Response) => {
  const messageId = req.params.messageId as string;
  const mode = (req.query.mode as 'everyone' | 'sender') || 'sender';

  const message = await messageService.deleteMessage(messageId, req.user!._id.toString(), mode);
  ApiResponse.success(res, { message: 'Message deleted' });
});

export const fetchConversations = asyncHandler(async (req: Request, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;

  const result = await messageService.getConversations(req.user!._id.toString(), page, limit);

  // Map unread count for the requesting user
  const conversationsWithUnread = result.conversations.map((conv: any) => {
    const unreadEntry = conv.unreadCount?.find(
      (uc: any) => uc.userId?._id?.toString() === req.user!._id.toString() || uc.userId?.toString() === req.user!._id.toString()
    );
    return {
      ...conv,
      unreadCount: unreadEntry?.count || 0,
    };
  });

  ApiResponse.paginated(res, conversationsWithUnread, result.totalCount, result.page, result.limit);
});

export const createDMConversation = asyncHandler(async (req: Request, res: Response) => {
  const { recipientId } = req.body;
  const conversation = await messageService.createDMConversation(req.user!._id.toString(), recipientId);
  ApiResponse.success(res, conversation, 201);
});

export const fetchMessages = asyncHandler(async (req: Request, res: Response) => {
  const conversationId = req.params.conversationId as string;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 50;
  const before = req.query.before as string | undefined;

  const result = await messageService.getMessages(conversationId, req.user!._id.toString(), page, limit, before);
  ApiResponse.paginated(res, result.messages, result.totalCount, result.page, result.limit);
});

export const markAsRead = asyncHandler(async (req: Request, res: Response) => {
  const conversationId = req.params.conversationId as string;
  await messageService.markAsRead(conversationId, req.user!._id.toString());
  ApiResponse.success(res, { message: 'Messages marked as read' });
});
