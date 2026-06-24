import mongoose from 'mongoose';
import Message from '../models/Message';
import Conversation from '../models/Conversation';
import User from '../models/User';
import AppError from '../utils/AppError';

export const sendMessage = async (
  conversationId: string,
  senderId: string,
  content: string | undefined,
  messageType: string | undefined,
  mediaUrl: string | undefined,
  mediaPublicId: string | undefined,
  replyTo: string | undefined
): Promise<any> => {
  const conversation = await Conversation.findById(conversationId);
  if (!conversation) throw new AppError('Conversation not found', 404);

  if (!conversation.participants.some((p) => p.toString() === senderId)) {
    throw new AppError('You are not a participant in this conversation', 403);
  }

  // Check if recipient has blocked sender
  const otherParticipant = conversation.participants.find((p) => p.toString() !== senderId);
  if (otherParticipant) {
    const recipientUser = await User.findById(otherParticipant);
    if (recipientUser && recipientUser.blockedUsers.some((b) => b.toString() === senderId)) {
      throw new AppError('You cannot send messages to this user', 403);
    }
  }

  const message = await Message.create({
    conversation: conversationId,
    sender: senderId,
    content: content || '',
    messageType: (messageType || 'text') as 'text' | 'image' | 'video' | 'audio' | 'file' | 'system',
    mediaUrl: mediaUrl || null,
    mediaPublicId: mediaPublicId || null,
    replyTo: replyTo || null,
  });

  conversation.lastMessage = {
    content: content || (mediaUrl ? '[Media]' : ''),
    sender: new mongoose.Types.ObjectId(senderId),
    sentAt: new Date(),
  };

  // Increment unread count for all participants except sender
  conversation.unreadCount = conversation.unreadCount.map((uc) => {
    if (uc.userId.toString() !== senderId) {
      return { userId: uc.userId, count: uc.count + 1 };
    }
    return uc;
  });

  // Add unread count entries for participants that don't have one
  for (const pid of conversation.participants) {
    if (pid.toString() !== senderId) {
      const exists = conversation.unreadCount.some((uc) => uc.userId.toString() === pid.toString());
      if (!exists) {
        conversation.unreadCount.push({ userId: pid, count: 1 });
      }
    }
  }

  await conversation.save();

  const populatedMessage = await Message.findById(message._id)
    .populate('sender', 'username displayName avatar')
    .populate('replyTo');

  return populatedMessage;
};

export const editMessage = async (messageId: string, userId: string, content: string) => {
  const message = await Message.findById(messageId);
  if (!message) throw new AppError('Message not found', 404);
  if (message.sender.toString() !== userId) throw new AppError('You can only edit your own messages', 403);

  message.content = content;
  message.edited = true;
  await message.save();

  return message;
};

export const deleteMessage = async (messageId: string, userId: string, mode: 'everyone' | 'sender') => {
  const message = await Message.findById(messageId);
  if (!message) throw new AppError('Message not found', 404);

  if (mode === 'everyone') {
    if (message.sender.toString() !== userId) {
      throw new AppError('You can only delete your own messages', 403);
    }

    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    if ((message as any).createdAt < oneHourAgo) {
      throw new AppError('Messages can only be deleted for everyone within 1 hour', 400);
    }

    message.deletedForEveryone = true;
    message.content = '';
  } else {
    if (message.sender.toString() !== userId) {
      throw new AppError('You can only delete your own messages', 403);
    }
    message.deletedForSender = true;
  }

  await message.save();
  return message;
};

export const getConversations = async (userId: string, page: number, limit: number) => {
  const skip = (page - 1) * limit;

  const [conversations, totalCount] = await Promise.all([
    Conversation.find({ participants: userId })
      .sort({ 'lastMessage.sentAt': -1, updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('participants', 'username displayName avatar isOnline lastSeen')
      .populate('lastMessage.sender', 'username displayName')
      .lean(),
    Conversation.countDocuments({ participants: userId }),
  ]);

  return { conversations, totalCount, page, limit };
};

export const createDMConversation = async (senderId: string, recipientId: string) => {
  if (senderId === recipientId) {
    throw new AppError('Cannot create conversation with yourself', 400);
  }

  const recipient = await User.findById(recipientId);
  if (!recipient) throw new AppError('User not found', 404);

  const senderObj = new mongoose.Types.ObjectId(senderId);
  const recipientObj = new mongoose.Types.ObjectId(recipientId);

  // Check if conversation already exists
  const existing = await Conversation.findOne({
    isGroup: false,
    participants: { $all: [senderObj, recipientObj], $size: 2 },
  }).populate('participants', 'username displayName avatar isOnline lastSeen');

  if (existing) return existing;

  // Check if blocked
  const sender = await User.findById(senderId);
  if (sender && sender.blockedUsers.some((b) => b.toString() === recipientId)) {
    throw new AppError('You cannot start a conversation with this user', 403);
  }

  const conversation = await Conversation.create({
    participants: [senderObj, recipientObj],
    isGroup: false,
    unreadCount: [
      { userId: senderObj, count: 0 },
      { userId: recipientObj, count: 0 },
    ],
  });

  return conversation.populate('participants', 'username displayName avatar isOnline lastSeen');
};

export const getMessages = async (conversationId: string, userId: string, page: number, limit: number, before?: string) => {
  const conversation = await Conversation.findById(conversationId);
  if (!conversation) throw new AppError('Conversation not found', 404);

  if (!conversation.participants.some((p) => p.toString() === userId)) {
    throw new AppError('You are not a participant in this conversation', 403);
  }

  const query: Record<string, unknown> = { conversation: conversationId };

  if (before) {
    const beforeMessage = await Message.findById(before);
    if (beforeMessage) {
      query.createdAt = { $lt: (beforeMessage as any).createdAt };
    }
  }

  const [messages, totalCount] = await Promise.all([
    Message.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('sender', 'username displayName avatar')
      .populate('readBy.userId', 'username displayName')
      .populate('replyTo')
      .lean(),
    Message.countDocuments({ conversation: conversationId }),
  ]);

  // Filter out deleted messages for this user
  const filteredMessages = messages.filter((m: any) => {
    if (m.deletedForEveryone) return false;
    if (m.deletedForSender && m.sender?._id?.toString() === userId) return false;
    return true;
  });

  return { messages: filteredMessages, totalCount, page, limit };
};

export const markAsRead = async (conversationId: string, userId: string) => {
  const conversation = await Conversation.findById(conversationId);
  if (!conversation) throw new AppError('Conversation not found', 404);

  if (!conversation.participants.some((p) => p.toString() === userId)) {
    throw new AppError('You are not a participant in this conversation', 403);
  }

  // Reset unread count for this user
  conversation.unreadCount = conversation.unreadCount.map((uc) => {
    if (uc.userId.toString() === userId) {
      return { userId: uc.userId, count: 0 };
    }
    return uc;
  });
  await conversation.save();

  // Add read receipt to all unread messages
  const result = await Message.updateMany(
    {
      conversation: conversationId,
      sender: { $ne: userId },
      'readBy.userId': { $ne: userId },
    },
    {
      $push: { readBy: { userId, readAt: new Date() } },
    }
  );

  return result;
};
