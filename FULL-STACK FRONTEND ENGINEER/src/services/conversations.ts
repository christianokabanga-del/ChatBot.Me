import { api } from '../lib/axios'
import type { Conversation, CreateConversationInput } from '../types/chat'
import type { ApiResponse, PaginationParams } from '../types'

export const conversationService = {
  getAll: (params?: PaginationParams) =>
    api.get<ApiResponse<Conversation[]>>('/conversations', { params }).then((r) => r.data),

  createOrGetDM: (data: CreateConversationInput) =>
    api.post<ApiResponse<Conversation>>('/conversations/dm', data).then((r) => r.data),

  markAsRead: (conversationId: string) =>
    api.post<ApiResponse<{ message: string }>>(`/conversations/${conversationId}/read`).then((r) => r.data),
}
