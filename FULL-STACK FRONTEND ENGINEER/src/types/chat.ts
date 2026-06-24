export interface Conversation {
  _id: string
  participants: Participant[]
  isGroup: boolean
  group: string | null
  lastMessage: LastMessage | null
  unreadCount: UnreadCount[]
  createdAt: string
  updatedAt: string
}

export interface Participant {
  _id: string
  username: string
  displayName: string
  avatar: string | null
  isOnline: boolean
  lastSeen: string
  status: string
}

export interface LastMessage {
  content: string
  sender: string
  sentAt: string
}

export interface UnreadCount {
  userId: string
  count: number
}

export interface Message {
  _id: string
  conversation: string
  sender: Sender
  content: string
  messageType: 'text' | 'image' | 'video' | 'audio' | 'file' | 'system'
  mediaUrl: string | null
  mediaPublicId: string | null
  edited: boolean
  deletedForEveryone: boolean
  readBy: ReadReceipt[]
  replyTo: string | null
  createdAt: string
  updatedAt: string
}

export interface Sender {
  _id: string
  username: string
  displayName: string
  avatar: string | null
}

export interface ReadReceipt {
  userId: string
  readAt: string
}

export interface SendMessageInput {
  content?: string
  messageType?: 'text' | 'image' | 'video' | 'audio' | 'file' | 'system'
  mediaUrl?: string
  mediaPublicId?: string
  replyTo?: string
}

export interface CreateConversationInput {
  recipientId: string
}

export interface TypingUser {
  userId: string
  username: string
  conversationId: string
}
