import { api } from '../lib/axios'
import type { ApiResponse } from '../types'

export interface Notification {
  _id: string
  recipient: string
  type: 'message' | 'group_invite' | 'friend_request' | 'call' | 'system'
  title: string
  body: string
  data: Record<string, unknown>
  isRead: boolean
  readAt: string | null
  createdAt: string
}

export const notificationService = {
  getAll: () =>
    api.get<ApiResponse<Notification[]>>('/notifications').then((r) => r.data),
}
