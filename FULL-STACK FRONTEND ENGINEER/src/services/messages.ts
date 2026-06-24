import { api } from '../lib/axios'
import type { Message, SendMessageInput } from '../types/chat'
import type { ApiResponse } from '../types'

export const messageService = {
  getMessages: (
    conversationId: string,
    params?: { page?: number; limit?: number; before?: string }
  ) =>
    api
      .get<ApiResponse<Message[]>>(`/conversations/${conversationId}/messages`, { params })
      .then((r) => r.data),

  sendMessage: (conversationId: string, data: SendMessageInput) =>
    api
      .post<ApiResponse<Message>>(`/conversations/${conversationId}/messages`, data)
      .then((r) => r.data),

  editMessage: (conversationId: string, messageId: string, content: string) =>
    api
      .put<ApiResponse<Message>>(`/conversations/${conversationId}/messages/${messageId}`, {
        content,
      })
      .then((r) => r.data),

  deleteMessage: (
    conversationId: string,
    messageId: string,
    mode: 'sender' | 'everyone' = 'sender'
  ) =>
    api
      .delete<ApiResponse<{ message: string }>>(
        `/conversations/${conversationId}/messages/${messageId}`,
        { params: { mode } }
      )
      .then((r) => r.data),
}
