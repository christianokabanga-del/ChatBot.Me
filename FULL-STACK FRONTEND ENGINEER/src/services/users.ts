import { api } from '../lib/axios'
import type { User, UpdateProfileInput, UpdateSettingsInput } from '../types/auth'
import type { ApiResponse, PaginationParams } from '../types'

export const userService = {
  getMe: () =>
    api.get<ApiResponse<User>>('/users/me').then((r) => r.data),

  updateProfile: (data: UpdateProfileInput) =>
    api.put<ApiResponse<User>>('/users/me', data).then((r) => r.data),

  updateSettings: (data: UpdateSettingsInput) =>
    api.patch<ApiResponse<User>>('/users/me/settings', data).then((r) => r.data),

  searchUsers: (params: { q: string } & PaginationParams) =>
    api.get<ApiResponse<User[]>>('/users/search', { params }).then((r) => r.data),

  getUserById: (userId: string) =>
    api.get<ApiResponse<User>>(`/users/${userId}`).then((r) => r.data),

  getBlockedUsers: (params?: PaginationParams) =>
    api.get<ApiResponse<User[]>>('/users/me/blocked', { params }).then((r) => r.data),

  blockUser: (userId: string) =>
    api.post<ApiResponse<{ message: string }>>(`/users/block/${userId}`).then((r) => r.data),

  unblockUser: (userId: string) =>
    api.delete<ApiResponse<{ message: string }>>(`/users/block/${userId}`).then((r) => r.data),

  deleteAccount: (password: string) =>
    api.delete<ApiResponse<void>>('/users/me', { data: { password } }).then((r) => r.data),
}
