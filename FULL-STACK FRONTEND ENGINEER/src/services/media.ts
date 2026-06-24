import { api } from '../lib/axios'
import type { UploadResponse } from '../types/media'
import type { ApiResponse } from '../types'

export const mediaService = {
  upload: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api
      .post<ApiResponse<UploadResponse>>('/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data)
  },

  uploadAvatar: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api
      .post<ApiResponse<UploadResponse>>('/media/upload/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data)
  },

  uploadGroupAvatar: (groupId: string, file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api
      .post<ApiResponse<UploadResponse>>(`/media/upload/group-avatar/${groupId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data)
  },

  delete: (publicId: string) =>
    api.delete<ApiResponse<{ message: string }>>(`/media/${publicId}`).then((r) => r.data),
}
