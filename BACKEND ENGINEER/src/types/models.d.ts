import { Request } from 'express';

import { Document } from 'mongoose';

export interface IUser extends Document {
  _id: string;
  username: string;
  email: string;
  password: string;
  displayName: string;
  avatar: string | null;
  bio: string;
  isVerified: boolean;
  isOnline: boolean;
  lastSeen: Date;
  status: 'online' | 'offline' | 'away' | 'busy';
  settings: {
    theme: 'light' | 'dark' | 'system';
    notifications: boolean;
    soundEnabled: boolean;
  };
  blockedUsers: string[];
  refreshToken: string | null;
  passwordResetToken: string | null;
  passwordResetExpires: Date | null;
  emailVerificationToken: string | null;
}

export interface IGroupMember {
  user: string;
  role: 'owner' | 'admin' | 'member';
  joinedAt: Date;
}

export interface IGroup {
  _id: string;
  name: string;
  description: string;
  avatar: string | null;
  owner: string;
  admins: string[];
  members: IGroupMember[];
  inviteLink: string | null;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMessageReadBy {
  userId: string;
  readAt: Date;
}

export interface IMessage {
  _id: string;
  conversation: string;
  sender: string;
  content: string;
  messageType: 'text' | 'image' | 'video' | 'audio' | 'file' | 'system';
  mediaUrl: string | null;
  mediaPublicId: string | null;
  edited: boolean;
  deletedForEveryone: boolean;
  deletedForSender: boolean;
  readBy: IMessageReadBy[];
  replyTo: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ILastMessage {
  content: string;
  sender: string;
  sentAt: Date;
}

export interface IUnreadCount {
  userId: string;
  count: number;
}

export interface IConversation {
  _id: string;
  participants: string[];
  isGroup: boolean;
  group: string | null;
  lastMessage: ILastMessage | null;
  unreadCount: IUnreadCount[];
  createdAt: Date;
  updatedAt: Date;
}

export interface INotification {
  _id: string;
  recipient: string;
  type: 'message' | 'group_invite' | 'friend_request' | 'call' | 'system';
  title: string;
  body: string;
  data: Record<string, unknown>;
  isRead: boolean;
  readAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthRequest extends Request {
  user?: IUser;
}

export interface PaginatedQuery {
  page?: string;
  limit?: string;
}
