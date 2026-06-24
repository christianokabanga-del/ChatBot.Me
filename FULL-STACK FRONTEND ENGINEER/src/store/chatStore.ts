import { create } from 'zustand'
import type { Conversation, Message, TypingUser } from '../types/chat'

interface ChatState {
  conversations: Conversation[]
  activeConversationId: string | null
  messages: Record<string, Message[]>
  typingUsers: TypingUser[]
  setConversations: (conversations: Conversation[]) => void
  addConversation: (conversation: Conversation) => void
  updateConversation: (conversationId: string, updates: Partial<Conversation>) => void
  setActiveConversation: (id: string | null) => void
  setMessages: (conversationId: string, messages: Message[]) => void
  addMessage: (conversationId: string, message: Message) => void
  updateMessage: (conversationId: string, messageId: string, updates: Partial<Message>) => void
  removeMessage: (conversationId: string, messageId: string) => void
  addTypingUser: (user: TypingUser) => void
  removeTypingUser: (conversationId: string, userId: string) => void
  clearTyping: (conversationId: string) => void
}

export const useChatStore = create<ChatState>((set) => ({
  conversations: [],
  activeConversationId: null,
  messages: {},
  typingUsers: [],

  setConversations: (conversations) => set({ conversations }),

  addConversation: (conversation) =>
    set((state) => {
      const exists = state.conversations.find((c) => c._id === conversation._id)
      if (exists) return state
      return { conversations: [conversation, ...state.conversations] }
    }),

  updateConversation: (conversationId, updates) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c._id === conversationId ? { ...c, ...updates } : c
      ),
    })),

  setActiveConversation: (id) => set({ activeConversationId: id }),

  setMessages: (conversationId, messages) =>
    set((state) => ({
      messages: { ...state.messages, [conversationId]: messages },
    })),

  addMessage: (conversationId, message) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: [
          ...(state.messages[conversationId] || []),
          message,
        ],
      },
    })),

  updateMessage: (conversationId, messageId, updates) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: (state.messages[conversationId] || []).map((m) =>
          m._id === messageId ? { ...m, ...updates } : m
        ),
      },
    })),

  removeMessage: (conversationId, messageId) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [conversationId]: (state.messages[conversationId] || []).filter(
          (m) => m._id !== messageId
        ),
      },
    })),

  addTypingUser: (user) =>
    set((state) => {
      const exists = state.typingUsers.find(
        (u) => u.userId === user.userId && u.conversationId === user.conversationId
      )
      if (exists) return state
      return { typingUsers: [...state.typingUsers, user] }
    }),

  removeTypingUser: (conversationId, userId) =>
    set((state) => ({
      typingUsers: state.typingUsers.filter(
        (u) => !(u.conversationId === conversationId && u.userId === userId)
      ),
    })),

  clearTyping: (conversationId) =>
    set((state) => ({
      typingUsers: state.typingUsers.filter(
        (u) => u.conversationId !== conversationId
      ),
    })),
}))
