import { Socket } from 'socket.io';

export interface AuthenticatedSocket extends Socket {
  userId?: string;
}

export interface ServerToClientEvents {
  'message:new': (data: { message: unknown }) => void;
  'message:edited': (data: { messageId: string; content: string; editedAt: Date }) => void;
  'message:deleted': (data: { messageId: string; conversationId: string }) => void;
  'message:read': (data: { userId: string; conversationId: string; lastReadMessageId: string }) => void;
  'typing:start': (data: { conversationId: string; userId: string }) => void;
  'typing:stop': (data: { conversationId: string; userId: string }) => void;
  'user:online': (data: { userId: string }) => void;
  'user:offline': (data: { userId: string; lastSeen: Date }) => void;
  'presence:status': (data: { userId: string; isOnline: boolean; lastSeen: Date | null }) => void;
}

export interface ClientToServerEvents {
  'typing:start': (data: { conversationId: string }) => void;
  'typing:stop': (data: { conversationId: string }) => void;
  'presence:get': (data: { userIds: string[] }) => void;
}
